# MyArtikel

Web app artikel untuk Threads dan Facebook.

## Struktur repo flat

```text
index.html
manifest.webmanifest
sw.js
icon.svg
icon-192.png
icon-512.png
apple-touch-icon.png
worker.js
wrangler.toml
README.md
WRITING_RULES.md
```

- GitHub Pages deploy dari branch `main`, folder `/root`.
- Cloudflare Workers Builds deploy command: `npx wrangler deploy`.
- `wrangler.toml` mesti guna `[ai]`, bukan `[[ai]]`.
- AI Default guna Workers AI model `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, fallback `@cf/meta/llama-3.1-8b-instruct-fast`.
- Writing Rules v2.1 dimasukkan ke system prompt, editor prompt, prompt dinamik, dan Quality Panel.
- Quality Panel semak rentak ayat, rantaian ayat pendek, pembuka formal, senarai tiga item, variasi perenggan, tanda baca, kata berisiko, frasa filler, frasa berulang, format, dan marker `[PERLU SEMAK]`.
- Guardrail haiwan semak lokasi bernafas, lokasi bertelur, fungsi selaput dan kuku, serta sebab buaya kembali ke air.
- Kategori Kesihatan & Mitos ditambah dengan guardrail mekanisme, kekuatan bukti, suhu air, masa, dan risiko individu.
- Quality Panel asingkan tajuk daripada hook dan semak frasa filler kesihatan yang generik.
- 56 kategori dalam 8 kumpulan: Ilmu & Dunia, Malaysia & Masyarakat, Teknologi & Digital, Kenderaan & Pergerakan, Alam & Kesihatan, Duit, Kerja & Hidup, Keluarga & Diri, dan Hiburan & Kreatif.
- Setiap kategori ada checklist fakta dan risiko sendiri. Home ada carian kategori, manakala skrin Buat Artikel guna dropdown berkumpulan dan hint checklist.
- BYOK menyokong Gemini, Meta, Groq, OpenRouter, DeepSeek, dan OpenAI.
- Model dan API key disimpan berasingan ikut provider.
