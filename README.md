# MyArtikel

Web app artikel untuk Threads dan Facebook.

## Struktur repo flat

```text
index.html
manifest.webmanifest
sw.js
icon.svg
worker.js
wrangler.toml
README.md
```

- GitHub Pages deploy dari branch `main`, folder `/root`.
- Cloudflare Workers Builds deploy command: `npx wrangler deploy`.
- `wrangler.toml` mesti guna `[ai]`, bukan `[[ai]]`.
- AI Default guna Workers AI model `@cf/meta/llama-3.1-8b-instruct-fast`.
- BYOK menyokong Gemini, Meta, Groq, OpenRouter, DeepSeek, dan OpenAI.
- Model dan API key disimpan berasingan ikut provider.
