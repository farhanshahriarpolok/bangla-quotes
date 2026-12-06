# 🪶 Bangla Quote Generator

Generate beautiful Bangla quotes and export them as premium share cards for social media.

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-8.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Vercel](https://img.shields.io/badge/Vercel-Ready-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

### 🌐 Live Demo

👉 **[https://bangla-quotes.vercel.app](https://bangla-quotes.vercel.app)**

> 📸 Preview screenshots can be placed inside the [`screenshots/`](./screenshots) directory.

---

## ✨ Features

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
| **Image Export** | [`html-to-image`](https://github.com/bubkoo/html-to-image) |
| **Icons** | [`lucide-react`](https://lucide.dev/) |

---

## 🚀 Local Development

Clone the repository and start the development server locally:

```bash
git clone https://github.com/farhanshahriarpolok/bangla-quotes.git
cd bangla-quotes
npm install
npm run dev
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
├── public/                 # Static public assets
├── screenshots/            # Ready for app preview images
├── src/
│   ├── components/
│   │   ├── CustomizerPanel.tsx
│   │   ├── QuoteCard.tsx
│   │   ├── ThemeSelector.tsx
│   │   └── Toast.tsx
│   ├── data/
│   │   ├── quotes.ts
│   │   └── themes.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
└── vercel.json             # SPA rewrites configuration for Vercel
```

---

## ▲ Vercel Deployment

This project is configured for zero-config deployment on **Vercel**:

- `vercel.json` includes SPA fallback rewrites (`/(.*) -> /index.html`) so client-side routing works seamlessly on refresh and direct navigation.
- Connect the GitHub repository to Vercel (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`) and deploy.
