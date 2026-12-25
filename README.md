# Workforce AI Website

A responsive React + Vite marketing website with linked pages for the Workforce AI platform.

## Requirements
- Node.js 18+ (Node 20 LTS recommended)
- npm

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:5173

## Production build
```bash
npm run build
npm run preview
```

## Pages
The site uses hash-based routes, so page navigation works without a routing dependency:

- Home: `#/`
- Solutions overview: `#/solutions`
- AI Receptionist detail: `#/solutions/ai-receptionist`
- Features: `#/features`
- Use Cases: `#/use-cases`
- Pricing: `#/pricing`
- Resources: `#/resources`
- About Us: `#/about`
- Contact Us: `#/contact`
- Sign In: `#/sign-in`
- Register: `#/register`
- FAQ: `#/faq`

## Customization
- Update page content and shared data in `src/App.jsx`.
- Change colors, spacing, and responsive breakpoints in `src/styles.css`.

This is a frontend implementation. Account, contact, and subscription forms are not connected to a backend service.
