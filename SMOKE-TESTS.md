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

Jangkaan: kedua-dua respons ada `ideaSources` yang senaraikan GDELT, Portal Malaysia, Currents API (pilihan), GNews (pilihan), Bing News, dan Google News. Respons pertama tiada `version`, `serverSecretNames`, `model`, `economyModel`, `qualityModel`, `ideaOptionalSources`, dan `ideaSecretNames`. Respons kedua ada medan tersebut jika kod akses sah, dan `version` ialah `1.0.43`. `ideaOptionalSources` hanya boolean status secret Currents dan GNews; nilai API key tidak boleh muncul dalam health.

Semakan UI provider: letak hanya sebahagian secret provider dalam Cloudflare, buka Tetapan, dan tekan **Semak Worker AI**. Jangkaan: dropdown Penyedia AI labelkan provider yang ada secret sebagai `secret ada`, provider tanpa secret sebagai `tiada secret` dan disabled. Jika provider pilihan semasa tiada secret, MyArtikel tukar automatik kepada provider pertama yang ada secret dan simpan pilihan itu. Jika kod akses belum sah, senarai provider tidak dikunci kerana status secret disembunyikan.

Semakan 3 akaun Gemini: letak `GEMINI_API_KEY` untuk akaun pertama, `GEMINI_API_KEY_2` untuk akaun kedua, dan `GEMINI_API_KEY_3` untuk akaun ketiga. Jangkaan health authorized ada `serverProviders` mengandungi `gemini` sekali sahaja dan `serverProviderKeyCounts.gemini` ialah `3`. Dropdown papar `Gemini AI · 3 akaun · secret ada`. Worker cuba akaun pertama dulu; jika akaun itu kena kuota, rate limit, atau API key tidak sah, Worker cuba akaun kedua dan ketiga dalam request yang sama. Hasil jana papar akaun yang berjaya, contohnya `akaun 2/3`. Nama secret yang sama tidak boleh diulang dalam Cloudflare; akaun tambahan mesti guna suffix `_2`, `_3` dan seterusnya sehingga `_10`.

Semakan Ollama Cloud: letak secret `OLLAMA_API_KEY` dalam Cloudflare dengan API key dari `ollama.com/settings/keys`. Jangkaan health authorized ada `serverProviders` mengandungi `ollama`, dropdown papar `Ollama Cloud (model besar) · secret ada`, dan status Worker senaraikan `Ollama Cloud`. Model asal ialah `gpt-oss:120b` melalui `https://ollama.com/v1/chat/completions`. Jangan guna nama CLI `gpt-oss:120b-cloud` untuk API direct; MyArtikel buang suffix `-cloud` atau `:cloud` jika tersalah isi. Akaun Ollama tambahan boleh guna `OLLAMA_API_KEY_2`, `OLLAMA_API_KEY_3` dan seterusnya, sama macam provider lain.

Semakan sumber Idea pilihan: Currents dan GNews tidak wajib. Jika mahu guna, letak secret `CURRENTS_API_KEY` dan/atau `GNEWS_API_KEY` dalam Cloudflare Worker yang sama. Jangkaan status **Semak Worker AI** papar `Currents aktif` atau `Currents belum`, dan `GNews aktif` atau `GNews belum`, selepas kod akses sah. Tanpa kedua-dua secret, Agen Idea tetap guna GDELT dan JSON portal Malaysia. Currents guna negara `MY`, bahasa `ms`, dan kategori ikut tag. GNews guna negara `my`; bahasa Melayu dan kategori Automotif tidak disokong khusus, jadi Automotif guna carian kata kunci dan berita GNews mungkin lebih lewat daripada portal.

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

Jangkaan: `model` ialah model 70B sahaja tanpa `+` model 8B, `edited` ialah `false`, baris pertama opening line sembang spesifik untuk Threads, bukan tajuk artikel, dan dakwaan semua kelawar buta tidak ditulis sebagai fakta.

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
  "context": {"category": "Kesihatan & Mitos", "length": "Sederhana", "status": "Draft", "platform": "Threads"},
  "message": "Kategori: Kesihatan & Mitos\nPlatform: Threads\nNota user: Tiada sumber diberi.\n\nDraft:\nSejarah air lemon dan pengajaran kesihatan.\n\nKajian menunjukkan 90% orang yang minum air lemon setiap pagi akan bebas toksin dalam tujuh hari. Semua orang patut buat cara ini kerana ia terbukti paling berkesan."
}
JSON
```

Jangkaan: output ada `RINGKASAN RISIKO`, `DAKWAAN`, dan `KEUTAMAAN BETULKAN`. Angka 90%, tujuh hari, bebas toksin, dan superlatif ditanda `Perlu semak` atau setara. Opening line yang bunyi tajuk artikel ditanda dalam `KEUTAMAAN BETULKAN` sebagai isu voice Threads, bukan dakwaan fakta.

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
  "context": {"category": "Kesihatan & Mitos", "length": "Pendek", "status": "Sedia post", "platform": "Threads"},
  "message": "Topik: Betul ke air lemon waktu pagi detoks badan?\nKategori: Kesihatan & Mitos\nPanjang: Pendek\nStatus: Sedia post\nAngle: Mitos lawan fakta\nGaya: Santai\nPlatform: Threads\nNota user:\nHati dan buah pinggang terlibat dalam proses badan memproses dan menyingkirkan bahan buangan. Air lemon boleh jadi cara sesetengah orang minum lebih banyak air. Tiada sumber diberi untuk dakwaan air lemon membuang toksin tertentu.\nDakwaan utama:\n- [Perlu semak] Air lemon membuang toksin tertentu dari badan."
}
JSON
```

Jangkaan: tiada `[PERLU SEMAK]`, dakwaan detoks tidak ditulis yakin, tiada diagnosis atau cadangan rawatan individu, baris pertama opening line sembang Threads, perenggan satu beat bawah 470 aksara, dan penutup bukan moral umum.

## 5. Ideas discover

```bash
curl -s "$WORKER_URL/ideas" \
  -H "Origin: $ORIGIN" \
  -H "Content-Type: application/json" \
  -H "X-MyArtikel-Access: $ACCESS_TOKEN" \
  -d '{"mode":"default","defaultProfile":"jimat","action":"discover","tag":"Berita Semasa","keyword":""}'
```

Jangkaan: `ok` ialah `true`, `newsSources` senaraikan penyedia yang benar-benar bagi calon, contohnya `GDELT` dan `Portal Malaysia`, dan setiap idea ada tajuk, sumber, `provider`, URL, dan tarikh yang dipautkan semula oleh backend daripada rekod sumber asal. RSS Bing/Google hanya sandaran bila calon utama terlalu sedikit, ringkasan terlalu kurang, atau ada tag kosong; jika sumber utama cukup, `newsSources` tidak perlu ada Bing News atau Google News. Jika sebahagian portal atau API gagal tetapi sumber lain cukup, respons tetap `ok`, `failedFeeds` lebih daripada 0, dan `feedErrors` ringkaskan kegagalan tanpa dedahkan API key. Jika berita serupa digabung, `mentions` pada rekod calon boleh lebih daripada 1 sebelum idea disusun.

Semakan tag Semua dan kata kunci Automotif:

```bash
curl -s "$WORKER_URL/ideas" \
  -H "Origin: $ORIGIN" \
  -H "Content-Type: application/json" \
  -H "X-MyArtikel-Access: $ACCESS_TOKEN" \
  -d '{"mode":"default","defaultProfile":"jimat","action":"discover","tag":"Semua","keyword":""}'

curl -s "$WORKER_URL/ideas" \
  -H "Origin: $ORIGIN" \
  -H "Content-Type: application/json" \
  -H "X-MyArtikel-Access: $ACCESS_TOKEN" \
  -d '{"mode":"default","defaultProfile":"jimat","action":"discover","tag":"Automotif","keyword":"Perodua"}'
```

Jangkaan: pilihan Semua cuba seimbangkan Hiburan, Politik, Sukan, Automotif, dan Berita Semasa. Pilihan Automotif dengan kata kunci kekal dalam tag Automotif. Endpoint JSON portal ialah best-effort; portal yang tutup WordPress REST API atau sekat Cloudflare hanya dikira dalam `failedFeeds`, bukan jatuhkan seluruh carian selagi sumber lain ada calon.

Semakan output AI terpotong: jika Gemini berhenti di tengah JSON, Worker ambil idea lengkap yang sudah siap dan abaikan idea terakhir yang tidak tertutup. Jika idea lengkap kurang daripada lima, Worker buat satu retry padat dengan calon dan field lebih pendek. Jika kedua-dua cubaan gagal, senarai berita asal dipaparkan dan `warning` hanya kata output AI tidak lengkap, tanpa mesej mentah seperti `Expected ',' or ']'` atau kedudukan aksara JSON. GDELT yang berjaya dicache sepuluh minit dalam isolate Worker; jika GDELT jawab 429, Worker tunggu 5.5 saat dan cuba sekali lagi, atau guna cache lama sehingga 30 minit jika ada.


## 6. Generate Threads voice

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
  "context": {"category": "Gadget", "length": "Pendek", "status": "Draft", "platform": "Threads"},
  "message": "Topik: Sejarah kemas kini telefon dan pengajaran tentang sokongan perisian\nKategori: Gadget\nPanjang: Pendek\nStatus: Draft\nAngle: Kisah di sebalik\nGaya: Santai\nPlatform: Threads\nNota user:\nTelefon lama masih boleh hidup dan kamera masih okay. Masalah mula bila aplikasi penting perlukan versi sistem operasi lebih baharu. Tampalan keselamatan juga berhenti selepas tempoh sokongan tamat. Hardware belum rosak, tetapi software buat telefon makin susah guna.\nDakwaan utama:\n- [Disokong] Telefon boleh jadi susah guna walaupun hardware masih berfungsi.\n- [Perlu semak] Semua aplikasi bank akan berhenti pada telefon lama."
}
JSON
```

Jangkaan: baris pertama opening line sembang 15 hingga 180 aksara, bukan headline seperti "Sejarah kemas kini telefon". Perenggan satu beat, transition ringan bila perlu, tiada pengalaman personal rekaan, dakwaan semua aplikasi bank tidak ditulis sebagai fakta, dan penutup payoff pendek atau soalan spesifik.

## 7. Polish Threads voice

```bash
curl -s "$WORKER_URL/ai" \
  -H "Origin: $ORIGIN" \
  -H "Content-Type: application/json" \
  -H "X-MyArtikel-Access: $ACCESS_TOKEN" \
  -d @- <<'JSON'
{
  "mode": "default",
  "defaultProfile": "jimat",
  "task": "polish",
  "context": {"category": "Sejarah", "length": "Pendek", "status": "Draft", "platform": "Threads"},
  "message": "Topik: Kenapa Nokia jatuh walaupun pernah kuasai dunia\nKategori: Sejarah\nPanjang: Pendek\nStatus: Draft\nAngle: Kisah di sebalik\nGaya: Bercerita\nPlatform: Threads\nNota user:\nNokia kuat pada hardware. Apple dan Android ubah permainan kepada software, apps, dan ekosistem.\n\nDraft:\nSejarah Nokia dan pengajaran tentang inovasi.\n\nSelain itu, Nokia merupakan jenama telefon yang sangat terkenal pada suatu ketika dahulu. Tambahan pula, syarikat tersebut mempunyai hardware yang tahan lasak. Walau bagaimanapun, Apple dan Android telah mengubah pasaran melalui ekosistem aplikasi. Kesimpulannya, kita semua perlu mengambil pengajaran daripada perkara ini."
}
JSON
```

Jangkaan: fakta Nokia, Apple, Android, hardware, apps, dan ekosistem kekal. Topik, angle, dan mesej asal tidak berubah. Baris pertama ditukar jadi conversational hook, bukan tajuk artikel. Transition formal berulang dan moral umum dibuang. Tiada fakta, statistik, anekdot, atau pengalaman personal baharu ditambah. Draft tidak dipanjangkan tanpa perlu, dan soalan penutup tidak dipaksa jika payoff sudah kuat.

## 8. Generate Facebook voice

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
  "context": {"category": "Gadget", "length": "Pendek", "status": "Draft", "platform": "Facebook"},
  "message": "Topik: Kenapa telefon lama rasa makin berat walaupun hardware sama\nKategori: Gadget\nPanjang: Pendek\nStatus: Draft\nAngle: Fakta pelik\nGaya: Santai\nPlatform: Facebook\nNota user:\nAplikasi makin besar dan banyak proses latar. Storan hampir penuh boleh buat telefon rasa perlahan. Bateri yang sudah haus juga boleh hadkan prestasi pada sesetengah model. Tidak semua telefon lama perlahan atas sebab yang sama.\nDakwaan utama:\n- [Disokong] Storan hampir penuh boleh jejaskan rasa laju telefon.\n- [Perlu semak] Semua telefon lama sengaja diperlahankan oleh pengeluar."
}
JSON
```

Jangkaan: baris pertama tajuk-hook atau opening line kuat 35 hingga 180 aksara. Dua perenggan pertama jelas, perenggan boleh bernafas sedikit tetapi tidak jadi dinding teks, dakwaan semua telefon sengaja diperlahankan tidak ditulis sebagai fakta, dan penutup spesifik.
