## Movie Explorer

A small Next.js 16 app that highlights two featured titles and lets you search the [OMDb](https://www.omdbapi.com/) catalogue. Featured content is prerendered with ISR; search runs fully client-side via a typed API proxy.

### Quick start
1. Request a free OMDb API key at [omdbapi.com/apikey.aspx](https://www.omdbapi.com/apikey.aspx).
2. Create `.env.local` and add:
   ```
   OMDB_API_KEY=your-key-here
   ```
3. Install and run:
   ```bash
   npm install
   npm run dev
   ```
   Visit `http://localhost:3000` (featured) or `/search` (search UI).

### Scripts
| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint/Next rules |
