# Date invitation

A Christmas cabin theme over `src/assets/christmas-cabin.jpg`. The app shows `christmas-cabin-clean.webp`, a copy with the painted-in Santa and sleigh removed. Effects are positioned in picture pixels (`src/components/scene/`, `src/data/sceneLights.ts`), so a different picture needs new coordinates.

```bash
export PATH="$HOME/.local/opt/node-v24.24.0-linux-x64/bin:$PATH"   # if `node` isn't found
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
```

- Text and options: `src/data/dateOptions.ts`
- Photos: put yours in `src/assets/` and change the imports at the top of that file
- Music: the file in `public/audio/`, played by `src/audio/songPlayer.ts`. If it cannot load or play, a retry button appears under the music toggle. It starts on arrival, or on the first tap or key press if the browser blocks sound; muting lasts for the tab’s session
- Start over: the **↺ Start over** button (bottom left, only under `npm run dev`), or open `http://localhost:5173/?reset`
- A new tab always begins at the envelope; reloading keeps the current page; choices are kept either way

Choices are saved in the visitor's browser. **Confirm Our Date** also emails them to you.

## Email

`api/send-invite.ts` sends through Gmail. Copy `.env.example` to `.env.local` and fill it in to send from `npm run dev`. On Vercel, add the same variables to the project and redeploy.

The endpoint is public: anyone who finds the address can make it email you, though only you (or `TO_EMAIL`) receive anything.
