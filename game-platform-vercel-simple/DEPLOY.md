# Deploy GameVault to Vercel

This folder is the project root for Vercel.

Use these settings:

- Framework preset: Vite
- Install command: `npm install`
- Build command: `npm run build`
- Output directory: `dist`

If you deploy through GitHub:

1. Upload this folder's contents to a GitHub repository.
2. In Vercel, click Add New Project.
3. Import that GitHub repository.
4. Keep the settings above.
5. Deploy.

If a game route such as `/game/snake` is refreshed, `vercel.json` sends it back to `index.html` so the React router can load the page.
