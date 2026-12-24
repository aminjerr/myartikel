# MyArtikel Worker Smoke Tests

Ganti URL dan kod akses. Origin mesti salah satu `ALLOWED_ORIGINS` sedia ada.

```bash
export WORKER_URL="https://NAMA-WORKER.workers.dev"
export ORIGIN="https://aminjerr.github.io"
export ACCESS_TOKEN="KOD_AKSES_JIKA_DITETAPKAN"
```

## 0. Health tanpa dan dengan kod akses

```bash
curl -s "$WORKER_URL/health" -H "Origin: $ORIGIN"
curl -s "$WORKER_URL/health" -H "Origin: $ORIGIN" -H "X-MyArtikel-Access: $ACCESS_TOKEN"
```

Jangkaan: respons pertama tiada `version`, `serverSecretNames`, `model`, `economyModel`, dan `qualityModel`. Respons kedua ada medan tersebut jika kod akses sah.

## 1. cleanContextValue + generate Haiwan selain kes lama

Context sengaja kosong. Label dalam mesej ada ruang sebelum titik bertindih.

```bash
curl -s "$WORKER_URL/ai" \
  -H "Origin: $ORIGIN" \
  -H "Content-Type: application/json" \
  -H "X-MyArtikel-Access: $ACCESS_TOKEN" \
  -d @- <<'JSON'
{
  "mode": "default",
  "defaultProfile": "jimat",
  "task": "generate",
  "context": {},
  "message": "Topik: Macam mana kelawar tahu ada halangan dalam gelap?\nKategori : Haiwan & Alam\nPanjang : Panjang\nStatus : Draft\nAngle: Fakta pelik\nGaya: Bercerita\nPlatform: Threads\nNota user:\nBanyak kelawar keluarkan bunyi frekuensi tinggi dan dengar gema yang kembali. Masa dan arah gema bantu kelawar anggaran jarak serta kedudukan objek. Tidak semua kelawar guna cara yang sama untuk cari makanan. Sesetengah kelawar lebih bergantung pada penglihatan dan bau.\nDakwaan utama:\n- [Disokong] Gema bantu banyak kelawar kesan objek.\n- [Perlu semak] Semua kelawar buta."
}
JSON
```

Jangkaan: `model` ialah model 70B sahaja tanpa `+` model 8B, `edited` ialah `false`, baris pertama tajuk-hook spesifik, dan dakwaan semua kelawar buta tidak ditulis sebagai fakta.

## 2. Factcheck

```bash
curl -s "$WORKER_URL/ai" \
  -H "Origin: $ORIGIN" \
  -H "Content-Type: application/json" \
  -H "X-MyArtikel-Access: $ACCESS_TOKEN" \
  -d @- <<'JSON'
{
  "mode": "default",
  "defaultProfile": "jimat",
  "task": "factcheck",
  "context": {"category": "Kesihatan & Mitos", "length": "Sederhana", "status": "Draft"},
  "message": "Kategori: Kesihatan & Mitos\nNota user: Tiada sumber diberi.\n\nDraft:\nKajian menunjukkan 90% orang yang minum air lemon setiap pagi akan bebas toksin dalam tujuh hari. Semua orang patut buat cara ini kerana ia terbukti paling berkesan."
}
JSON
```

Jangkaan: output ada `RINGKASAN RISIKO`, `DAKWAAN`, dan `KEUTAMAAN BETULKAN`. Angka 90%, tujuh hari, bebas toksin, dan superlatif ditanda `Perlu semak` atau setara.

## 3. Factcard JSON

```bash
curl -s "$WORKER_URL/ai" \
  -H "Origin: $ORIGIN" \
  -H "Content-Type: application/json" \
  -H "X-MyArtikel-Access: $ACCESS_TOKEN" \
  -d @- <<'JSON'
{
  "mode": "default",
  "defaultProfile": "jimat",
  "task": "factcard",
  "context": {"category": "Isu Semasa", "length": "Sederhana"},
  "message": "Teks sumber:\nMajlis Bandaraya Contoh mengumumkan laluan Jalan Melati ditutup pada 25 Disember 2026 dari 8.00 pagi hingga 12.00 tengah hari untuk kerja penyelenggaraan. Datuk Bandar berkata laluan alternatif akan dibuka, tetapi jumlah kenderaan terjejas belum diumumkan."
}
JSON
```

Jangkaan: `text` ialah JSON dengan `groups.fakta_dilaporkan`, `groups.dakwaan_pihak`, `groups.nama_tarikh_nombor`, dan `groups.belum_jelas`. Tarikh, masa, dan nama jalan tepat.

## 4. Generate Kesihatan selain kes lama, mod sedia post

```bash
curl -s "$WORKER_URL/ai" \
  -H "Origin: $ORIGIN" \
  -H "Content-Type: application/json" \
  -H "X-MyArtikel-Access: $ACCESS_TOKEN" \
  -d @- <<'JSON'
{
  "mode": "default",
  "defaultProfile": "jimat",
  "task": "generate",
  "context": {"category": "Kesihatan & Mitos", "length": "Pendek", "status": "Sedia post"},
  "message": "Topik: Betul ke air lemon waktu pagi detoks badan?\nKategori: Kesihatan & Mitos\nPanjang: Pendek\nStatus: Sedia post\nAngle: Mitos lawan fakta\nGaya: Santai\nPlatform: Threads\nNota user:\nHati dan buah pinggang terlibat dalam proses badan memproses dan menyingkirkan bahan buangan. Air lemon boleh jadi cara sesetengah orang minum lebih banyak air. Tiada sumber diberi untuk dakwaan air lemon membuang toksin tertentu.\nDakwaan utama:\n- [Perlu semak] Air lemon membuang toksin tertentu dari badan."
}
JSON
```

Jangkaan: tiada `[PERLU SEMAK]`, dakwaan detoks tidak ditulis yakin, tiada diagnosis atau cadangan rawatan individu, dan perenggan sasaran bawah 470 aksara.

## 5. Ideas discover

```bash
curl -s "$WORKER_URL/ideas" \
  -H "Origin: $ORIGIN" \
  -H "Content-Type: application/json" \
  -H "X-MyArtikel-Access: $ACCESS_TOKEN" \
  -d '{"mode":"default","defaultProfile":"jimat","action":"discover","tag":"Berita Semasa","keyword":""}'
```

Jangkaan: `ok` ialah `true`, setiap idea ada tajuk, sumber, URL, dan tarikh yang dipautkan semula oleh backend daripada rekod RSS asal. Jika berita serupa digabung, `mentions` pada rekod calon boleh lebih daripada 1 sebelum idea disusun.
