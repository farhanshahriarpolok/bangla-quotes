# 🪶 Bangla Quote Generator

Generate beautiful Bangla quotes and export them as premium share cards for social media.

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-8.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Vercel](https://img.shields.io/badge/Vercel-Ready-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

### 🌐 Live Demo

👉 **[https://bangla-quotes-six.vercel.app](https://bangla-quotes-six.vercel.app)**

> 📸 Preview screenshots can be placed inside the [`screenshots/`](./screenshots) directory.

---

## ✨ Features

### v2 AI Poetic Transformer
- **Personalized Bangla Quotes from Your Feelings** — Write raw thoughts in **Bangla or Banglish** and transform them into poetic, share-ready Bangla quotes powered by Gemini.
- **10 Emotion Chips** — Optionally pick from 10 Bangla emotion chips to guide the tone and mood of your generated quote.
- **Auto-Matched Themes** — Automatically pairs each generated quote with a matching card theme while letting you switch freely at any time.
- **Offline Fallback to 24 Classic Bangla Quotes** — Gracefully falls back to a curated collection of 24 classic Bangla quotes whenever the network or AI service is unavailable.
- **Local Quote History (Last 10 Quotes)** — Automatically saves your 10 most recent generated quotes in `localStorage` so you can revisit and re-export them anytime.
- **Defensive Skip for Extreme Inputs** — Safely detects extreme or crisis inputs and shows a calm inline support message instead of generating a quote.

### Share Card & Export Studio
- **6 Premium Aesthetic Themes** — Switch effortlessly between **Dark Glass**, **Sunset**, **Midnight**, **Vintage**, **Neon**, and **Ocean**, crafted with glassmorphism surfaces and rich curated gradients.
- **Custom Bangla Typography** — Choose from 3 Bangla Google Fonts (**Hind Siliguri**, **Tiro Bangla**, and **Anek Bangla**) paired with 3 responsive font sizes (**Small**, **Medium**, and **Large**).
- **High-Resolution Image Export** — Export crisp `2x` PNG share cards directly from the browser in **`1:1` Post** and **`9:16` Story** aspect ratios.
- **One-Click Copy & Feedback** — Copy quote text and author attribution straight to your clipboard with sleek glassmorphism toast notifications.
- **Responsive & Smooth Animations** — Built with fluid `fade-in-up` transitions and a mobile-friendly layout that looks sharp across desktop and handheld screens.

---

## 🛠️ Tech Stack

| Category | Technology |
| :--- | :--- |
| **Build Tool** | [Vite](https://vite.dev/) |
| **Framework** | [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) |
| **AI & Serverless API** | [Google Gemini (`@google/genai`)](https://aistudio.google.com/) + [Vercel Functions](https://vercel.com/docs/functions) |
| **Image Export** | [`html-to-image`](https://github.com/bubkoo/html-to-image) |
| **Icons** | [`lucide-react`](https://lucide.dev/) |

---

## 🚀 Local Development

1. Clone the repository and install dependencies:

```bash
git clone https://github.com/farhanshahriarpolok/bangla-quotes.git
cd bangla-quotes
npm install
```

2. Create a `.env.local` file in the project root with your `GEMINI_API_KEY` from [aistudio.google.com](https://aistudio.google.com):

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

3. Start the local development server:

```bash
npm run dev
```

`npm run dev` runs Vite, which serves both the frontend UI and the `/api` serverless endpoints locally via the custom Vite dev plugin (`vite-plugins/vercel-dev-api.ts`).

If you have the Vercel CLI working locally, you can also run:

```bash
npm run dev:vercel
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```

---

## 📁 Project Structure

```text
bangla-quotes/
├── api/                    # Vercel serverless API (/api/generate-quote) & Gemini helpers
├── public/                 # Static public assets
├── screenshots/            # Ready for app preview images
├── src/
│   ├── components/
│   │   ├── CustomizerPanel.tsx
│   │   ├── ErrorBanner.tsx
│   │   ├── FeelingInput.tsx
│   │   ├── LoadingCard.tsx
│   │   ├── QuoteCard.tsx
│   │   ├── ThemeSelector.tsx
│   │   └── Toast.tsx
│   ├── data/
│   │   ├── emotions.ts
│   │   ├── quotes.ts
│   │   └── themes.ts
│   ├── lib/
│   │   ├── api.ts
│   │   └── fallbackQuotes.ts
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── types.ts
├── vite-plugins/           # Local Vite dev middleware for /api routes
├── index.html
├── package.json
└── vercel.json             # SPA rewrites configuration for Vercel
```

---

## ▲ Deployment

This project is configured for zero-config deployment on **Vercel**:

- **Set Environment Variables**: Add `GEMINI_API_KEY` in **Vercel Dashboard → Project → Settings → Environment Variables** before deploying.
- **Keep Secrets Local**: Do **NOT** commit `.env.local` to Git.
- `vercel.json` includes SPA fallback rewrites (`/(.*) -> /index.html`) so client-side routing works seamlessly on refresh and direct navigation.
- Connect the GitHub repository to Vercel (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`) and deploy.

---

## 🗺️ Roadmap / TODO

| Status | Task |
| :--- | :--- |
| ⏳ Planned | Add screenshots to `screenshots/` directory |
| ⏳ Planned | Expand test coverage (components, API handlers) |
| ⏳ Planned | Add LICENSE badge to README |
| ✅ Active | CI/CD pipeline active |
