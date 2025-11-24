# 🎬 Movie Explorer

A lightweight Next.js 16 app for discovering movies.
It highlights two featured titles (pre-rendered with ISR) and provides a fast client-side search powered by the [OMDb API](https://www.omdbapi.com/).

---

## Quick start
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
