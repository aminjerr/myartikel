# MyArtikel Worker

Worker ini sediakan endpoint `POST /ai` untuk MyArtikel.

Mod yang disokong:

- `default`: Workers AI Llama melalui binding `AI`
- `byok` + `gemini`: API key pengguna
- `byok` + `openai`: API key pengguna

## Deploy dengan Wrangler

```bash
cd worker
npx wrangler login
npx wrangler deploy
```

Selepas deploy, salin URL Worker dan isi dalam `../config.js` pada `AI_ENDPOINT`.

## Deploy melalui Cloudflare Dashboard

1. Buat Worker baharu.
2. Paste kandungan `worker.js`.
3. Tambah Workers AI binding bernama `AI`.
4. Deploy.
5. Isi URL Worker dalam `../config.js`.

## Domain dibenarkan

Edit `ALLOWED_ORIGINS` dalam `worker.js` jika username GitHub atau domain berubah.
