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
WRITING_RULES.md
```

- GitHub Pages deploy dari branch `main`, folder `/root`.
- Cloudflare Workers Builds deploy command: `npx wrangler deploy`.
- `wrangler.toml` mesti guna `[ai]`, bukan `[[ai]]`.
- AI Default guna Workers AI model `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, fallback `@cf/meta/llama-3.1-8b-instruct-fast`.
- Writing Rules v2 dimasukkan ke system prompt, editor prompt, prompt dinamik, dan Quality Panel.
- Quality Panel semak rentak ayat, rantaian ayat pendek, pembuka formal, senarai tiga item, variasi perenggan, tanda baca, kata berisiko, frasa filler, frasa berulang, format, dan marker `[PERLU SEMAK]`.
- Guardrail haiwan semak lokasi bernafas, lokasi bertelur, fungsi selaput dan kuku, serta sebab buaya kembali ke air.
- BYOK menyokong Gemini, Meta, Groq, OpenRouter, DeepSeek, dan OpenAI.
- Model dan API key disimpan berasingan ikut provider.
