import fs from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'
import { loadEnv, type Plugin, type ResolvedConfig } from 'vite'

const MAX_BODY_BYTES = 10 * 1024
const METHODS_WITH_BODY = new Set(['POST', 'PUT', 'PATCH'])

interface ShimmedRequest extends IncomingMessage {
  body?: unknown
  query: Record<string, string | string[]>
  cookies: Record<string, string>
}

interface ShimmedResponse extends ServerResponse {
  status: (code: number) => ShimmedResponse
  json: (data: unknown) => ShimmedResponse
  send: (data: unknown) => ShimmedResponse
}

type VercelHandler = (
  req: ShimmedRequest,
  res: ShimmedResponse,
) => void | Promise<void>

class PayloadTooLargeError extends Error {
  constructor() {
    super('Payload exceeds 10 KB limit')
    this.name = 'PayloadTooLargeError'
  }
}

function parseQuery(
  searchParams: URLSearchParams,
): Record<string, string | string[]> {
  const query: Record<string, string | string[]> = {}
  for (const [key, value] of searchParams.entries()) {
    const existing = query[key]
    if (existing === undefined) {
      query[key] = value
    } else if (Array.isArray(existing)) {
      existing.push(value)
    } else {
      query[key] = [existing, value]
    }
  }
  return query
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {}
  if (!cookieHeader) return cookies

  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=')
    if (eqIndex <= 0) continue
    const key = part.slice(0, eqIndex).trim()
    const rawVal = part.slice(eqIndex + 1).trim()
    if (!key) continue
    try {
      cookies[key] = decodeURIComponent(rawVal)
    } catch {
      cookies[key] = rawVal
    }
  }
  return cookies
}

function readRawBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let totalBytes = 0
    let rejected = false

    req.on('data', (chunk: Buffer | string) => {
      if (rejected) return
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
      totalBytes += buf.length
      if (totalBytes > MAX_BODY_BYTES) {
        rejected = true
        reject(new PayloadTooLargeError())
        return
      }
      chunks.push(buf)
    })

    req.on('end', () => {
      if (rejected) return
      resolve(Buffer.concat(chunks))
    })

    req.on('error', (err) => {
      if (rejected) return
      rejected = true
      reject(err)
    })
  })
}

function resolveApiFilePath(root: string, pathname: string): string | null {
  let decodedPathname: string
  try {
    decodedPathname = decodeURIComponent(pathname)
  } catch {
    return null
  }

  const trimmed = decodedPathname.replace(/^\/+/, '').replace(/\/+$/, '')
  if (!trimmed) return null

  const segments = trimmed.split(/[\\/]+/)
  for (const segment of segments) {
    if (
      !segment ||
      segment === '.' ||
      segment === '..' ||
      segment.startsWith('_')
    ) {
      return null
    }
  }

  const apiRoot = path.resolve(root, 'api')
  const candidate = path.resolve(apiRoot, `${segments.join(path.sep)}.ts`)
  const rel = path.relative(apiRoot, candidate)
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    return null
  }

  if (!fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) {
    return null
  }

  return candidate
}

function attachResponseShims(res: ServerResponse): ShimmedResponse {
  const shimmed = res as ShimmedResponse

  shimmed.status = (code: number): ShimmedResponse => {
    shimmed.statusCode = code
    return shimmed
  }

  shimmed.json = (data: unknown): ShimmedResponse => {
    if (!shimmed.getHeader('Content-Type')) {
      shimmed.setHeader('Content-Type', 'application/json; charset=utf-8')
    }
    shimmed.end(JSON.stringify(data))
    return shimmed
  }

  shimmed.send = (data: unknown): ShimmedResponse => {
    if (data === undefined || data === null) {
      shimmed.end()
      return shimmed
    }
    if (Buffer.isBuffer(data)) {
      if (!shimmed.getHeader('Content-Type')) {
        shimmed.setHeader('Content-Type', 'application/octet-stream')
      }
      shimmed.end(data)
      return shimmed
    }
    if (typeof data === 'string') {
      if (!shimmed.getHeader('Content-Type')) {
        shimmed.setHeader('Content-Type', 'text/plain; charset=utf-8')
      }
      shimmed.end(data)
      return shimmed
    }
    return shimmed.json(data)
  }

  return shimmed
}

export function vercelDevApi(): Plugin {
  let root = process.cwd()

  return {
    name: 'vercel-dev-api',
    apply: 'serve',
    configResolved(config: ResolvedConfig) {
      root = config.root
      const env = loadEnv(config.mode, config.root, '')
      for (const [key, value] of Object.entries(env)) {
        if (process.env[key] === undefined) {
          process.env[key] = value
        }
      }
    },
    configureServer(server) {
      server.middlewares.use('/api', async (req, res, next) => {
        const parsedUrl = new URL(req.url ?? '/', 'http://localhost')
        const filePath = resolveApiFilePath(root, parsedUrl.pathname)
        if (!filePath) {
          next()
          return
        }

        const shimmedRes = attachResponseShims(res)

        try {
          const mod = await server.ssrLoadModule(filePath)
          const handler: unknown = mod.default
          if (typeof handler !== 'function') {
            next()
            return
          }

          const shimmedReq = req as ShimmedRequest
          shimmedReq.query = parseQuery(parsedUrl.searchParams)
          shimmedReq.cookies = parseCookies(req.headers.cookie)

          const method = (req.method ?? 'GET').toUpperCase()
          if (METHODS_WITH_BODY.has(method)) {
            const rawBuffer = await readRawBody(req)
            const rawText = rawBuffer.toString('utf8')
            const contentType = req.headers['content-type'] ?? ''
            if (rawText.length === 0) {
              shimmedReq.body = undefined
            } else if (contentType.toLowerCase().includes('application/json')) {
              try {
                shimmedReq.body = JSON.parse(rawText)
              } catch {
                shimmedReq.body = rawText
              }
            } else {
              shimmedReq.body = rawText
            }
          }

          await (handler as VercelHandler)(shimmedReq, shimmedRes)
        } catch (err) {
          if (err instanceof PayloadTooLargeError) {
            if (!shimmedRes.headersSent) {
              shimmedRes.status(413).json({ error: 'PAYLOAD_TOO_LARGE' })
            }
            return
          }
          if (!shimmedRes.headersSent) {
            shimmedRes.status(500).json({
              error: 'DEV_API_ERROR',
              message: err instanceof Error ? err.message : 'Unknown error',
            })
          }
        }
      })
    },
  }
}
