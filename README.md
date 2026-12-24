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
- API Cloudflare menyokong Gemini AI, Meta AI, Groq, EcoRouter, OpenRouter, DeepSeek, dan OpenAI.
- Mod API Cloudflare membaca secret `GEMINI_API_KEY`, `META_API_KEY`, `GROQ_API_KEY`, `ECOROUTER_API_KEY`, `OPENROUTER_API_KEY`, `DEEPSEEK_API_KEY`, dan `OPENAI_API_KEY` dalam Cloudflare Worker.
- Mod API Cloudflare wajib ada secret `APP_ACCESS_TOKEN`. Kod yang sama diisi dalam Tetapan MyArtikel dan dihantar melalui header `X-MyArtikel-Access`. Bila `APP_ACCESS_TOKEN` ditetapkan, endpoint AI dan Idea dilindungi untuk semua mod.
- Jangan letak API key provider dalam `wrangler.toml`, GitHub, atau frontend. Tambah sebagai Cloudflare Secret jenis Secret, environment Production.
- Model dan API key disimpan berasingan ikut provider.

- v1.0.22: pilihan Enjin AI auto-save sebaik sahaja Mod AI/provider/model/kod akses ditukar. Status Agen Idea tunjuk mod dan provider yang sedang digunakan; fallback RSS sebut provider yang gagal.

- v1.0.22: nama model generik seperti `gemini` auto-tukar kepada model default provider (`gemini-2.5-flash`). Status Tetapan papar model yang akan digunakan.
- v1.0.23: Tetapan ada dropdown Model untuk Gemini, DeepSeek dan EcoRouter, dengan pilihan Model custom. Default kuat: Gemini `gemini-3.8-flash`, DeepSeek `deepseek-v4-pro`, EcoRouter `deepseek-v4-pro`. Model low dilabel jelas: Gemini Flash-Lite, DeepSeek `deepseek-flash`, EcoRouter `auto`. Model lama Gemini 2.5 dan DeepSeek legacy auto-migrate kepada model semasa.
- v1.0.24: EcoRouter lebih tahan gagal. Jika model pilihan out of stock, upstream gagal, parameter ditolak atau jawapan kosong, Worker cuba semula dengan body minimal atau model A EcoRouter lain sebelum `auto`. Error EcoRouter papar HTTP status dan detail asal supaya masalah API key, baki, kuota atau model boleh dikenal pasti.
- v1.0.25: Mod BYOK dibuang. Mod AI hanya AI asal dan API Cloudflare. Tetapan lama BYOK auto-tukar kepada API Cloudflare dengan provider dan model yang sama, dan API key lama dalam browser dipadam.
- v1.0.26: UI premium modern AI SaaS ikut gaya AyatLaku, cerah dan senang baca dalam telefon. Header/status bar sewarna, sokong iPhone notch dengan safe-area inset, font Inter. Default tema Unisex dengan pilihan Rose Milk, Lavender, Matcha Cream, Midnight Navy, Carbon Amber dan Espresso Gold. Home di kiri bottom nav. Kategori di Home minimize kepada tajuk sahaja, tap untuk buka carian dan kumpulan kategori.
