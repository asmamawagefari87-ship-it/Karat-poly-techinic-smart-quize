<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/71de2199-f9f4-4550-8cae-59365f0ee10f

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Netlify Deployment
- The app is a static Vite frontend and should publish from the `dist` folder.
- Use `npm run build` before deploying.
- Netlify should publish the `dist` folder as the site root.
- The app currently expects an API at `/api/generate-quiz`, and a Netlify Function is now provided at `netlify/functions/api.mjs`.
- Set `GEMINI_API_KEY` in Netlify environment variables to enable server-side quiz generation.
- Locally, `npm run dev` still uses `server.ts` for development.

