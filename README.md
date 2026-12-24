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
- AI Default profil Jimat kuota guna `@cf/meta/llama-3.1-8b-instruct-fp8-fast` untuk Idea, Kad Fakta, semak fakta, cantikkan dan artikel Pendek/Sederhana. Draft artikel Panjang guna `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, editor guna model ringan. Profil Kualiti 70B guna model 70B untuk semua task dan kuota 10,000 neurons sehari akan lebih cepat habis.
- Writing Rules v2.1 dimasukkan ke system prompt, editor prompt, prompt dinamik, dan Quality Panel.
- Quality Panel semak rentak ayat, rantaian ayat pendek, pembuka formal, senarai tiga item, variasi perenggan, tanda baca, kata berisiko, frasa filler, frasa berulang, format, dan marker `[PERLU SEMAK]`.
- Guardrail haiwan semak lokasi bernafas, lokasi bertelur, fungsi selaput dan kuku, serta sebab buaya kembali ke air.
- Kategori Kesihatan & Mitos ditambah dengan guardrail mekanisme, kekuatan bukti, suhu air, masa, dan risiko individu.
- Quality Panel asingkan tajuk daripada hook dan semak frasa filler kesihatan yang generik.
- 56 kategori dalam 8 kumpulan: Ilmu & Dunia, Malaysia & Masyarakat, Teknologi & Digital, Kenderaan & Pergerakan, Alam & Kesihatan, Duit, Kerja & Hidup, Keluarga & Diri, dan Hiburan & Kreatif.
- Setiap kategori ada checklist fakta dan risiko sendiri. Home ada carian kategori, manakala skrin Buat Artikel guna dropdown berkumpulan dan hint checklist.
- Versi 1.0.20: semua API key provider diurus sepenuhnya melalui **Cloudflare Worker Secrets** (`Settings → Variables and Secrets`), tiada lagi input atau simpanan API key dalam browser.
- Senarai nama Secret (isi mana yang nak guna sahaja):
  - `GEMINI_API_KEY` (pilihan model: `GEMINI_MODEL`)
  - `META_API_KEY` (pilihan model: `META_MODEL`)
  - `GROQ_API_KEY` (pilihan model: `GROQ_MODEL`)
  - `ECOROUTER_API_KEY` (pilihan model: `ECOROUTER_MODEL`)
  - `OPENROUTER_API_KEY` (pilihan model: `OPENROUTER_MODEL`)
  - `DEEPSEEK_API_KEY` (pilihan model: `DEEPSEEK_MODEL`)
  - `OPENAI_API_KEY` (pilihan model: `OPENAI_MODEL`)
- Endpoint `/health` hanya pulangkan senarai nama provider yang aktif (`configuredProviders`), tidak pernah dedahkan nilai secret.
- Kotak token bawah Hasil artikel dan butang Semak Worker AI dalam Tetapan memaparkan versi Worker serta status Secrets aktif. Metadata tidak dimasukkan ke dalam artikel atau hasil Copy.
