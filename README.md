# MyArtikel

MyArtikel ialah web app artikel untuk Threads dan Facebook dengan kategori, gaya penulisan, sumber manual, dakwaan, quality panel, library draft, AI Default, BYOK, dan mode tempatan jika enjin AI belum aktif atau gagal jawab.

Struktur ikut gaya AyatLaku: app utama duduk dalam satu `index.html`, alamat enjin AI embed dalam kod, dan pengguna hanya nampak pilihan AI Default atau BYOK.

## Struktur

```text
myartikel/
  index.html
  manifest.webmanifest
  sw.js
  icon.svg
  worker/
    worker.js
    wrangler.toml
    README.md
```

## Cara create repo

1. Buat repo GitHub baharu, contohnya `MyArtikel`.
2. Upload semua kandungan folder ini ke root repo.
3. Pergi ke **Settings > Pages**.
4. Pilih **Deploy from a branch**, branch `main`, folder `/root`.
5. Tunggu GitHub Pages siap.

## Cara deploy Worker

Ikut arahan dalam `worker/README.md`.

Selepas Worker siap, buka `index.html`, cari baris ini:

```js
const AI_ENDPOINT = "https://ai.example.com";
```

Tukar kepada URL Worker kau:

```js
const AI_ENDPOINT = "https://alamat-enjin-ai-kau";
```

Alamat ini tidak dipaparkan dalam UI. Pengguna hanya nampak **AI Default**, **BYOK**, atau **Mode tempatan** dalam Settings.

## Nota versi 1

- Sumber fakta dimasukkan secara manual melalui nota dan link.
- App belum browse web sendiri.
- Draft disimpan dalam browser pengguna.
- BYOK menyokong Gemini dan OpenAI.
- AI Default guna Workers AI Llama melalui binding `AI`.
- Jika enjin AI belum aktif atau gagal, app guna mode tempatan untuk susun draft asas dari nota pengguna.
