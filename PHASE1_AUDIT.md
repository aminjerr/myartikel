# MyArtikel Phase 1 Audit: Kod Penuh

Tarikh audit: 24 Disember 2026
Versi frontend: 1.0.26
Versi Worker dalam health response: 1.0.25
Cache PWA: myartikel-v26

## Fail yang diaudit

| Fail | Saiz | Baris | Peranan |
| --- | ---: | ---: | --- |
| index.html | 217,184 byte | 3,051 | Shell, CSS 53,164 aksara, body 31,192 aksara, script 131,869 aksara |
| worker.js | 68,153 byte | 1,211 | AI, provider, RSS Idea, rate limit, access token |
| WRITING_RULES.md | 22,268 byte | 455 | Writing Rules v2.1 |
| sw.js | 854 byte | 17 | PWA cache myartikel-v26 |
| manifest.webmanifest | 779 byte | 41 | PWA manifest |

## Struktur semasa

View semasa hanya lima: home, create, idea, library, settings.
Tiada view Overview berasingan, tiada view AI Tools, tiada sidebar desktop.
Desktop hanya lebarkan grid pada 768px. Main max-width 960px. Bottom navigation kekal corak utama.
Body ada 121 ID. Script ada 112 function. Worker ada 58 function.

## Kontrak frontend ke Worker

Endpoint asas: https://myartikel.mynjer.workers.dev

| Endpoint | Method | Kegunaan |
| --- | --- | --- |
| /health | GET | Semak Worker, provider, model, status secret dan access token |
| /ai | POST | Task generate, polish, factcheck, factcard |
| /ideas | POST | Action discover dan analyze |

Payload /ai: mode, provider, model, defaultProfile, task, message, context, history.
Header akses: X-MyArtikel-Access apabila kod akses diisi.
Context artikel tidak hantar sourceDraft.text penuh dan tidak hantar factCard.sourceText atau extractedSourceText. Peraturan ini mesti kekal.

## Storage yang tidak boleh ditukar tanpa migration

| Key | Kandungan |
| --- | --- |
| myartikel_drafts | Array draft |
| myartikel_settings | Tetapan AI, default, profil gaya, access token, providerModels |
| myartikel_learning | Kiraan kategori, gaya, platform, like, dislike |
| myartikel_autosave | version 1, savedAt, currentId, draft, pending, auditText |
| myartikel_ideas | Maksimum 20 idea |
| myartikel_theme | light atau dark |
| myartikel_theme_choice | unisex, rose, lavender, matcha, midnight, carbon, espresso |

Session storage lama myartikel_api_key dan myartikel_api_keys hanya dibuang. Ia bukan laluan BYOK aktif.

## Skema draft

id, title, topic, notes, category, tags, angle, style, platform, length, hook, audience, sources, claims, factCard, sourceDraft, article, status, createdAt, updatedAt.

Status draft: Draft, Perlu semak, Sedia post, Dah post.
Status dakwaan termasuk Disokong, Perlu semak, Bercanggah dan nilai lain dalam select semasa.

## Skema settings

aiMode, accessToken, defaultAiProfile, provider, model, providerModels, defaultCategory, defaultStyle, defaultPlatform, defaultLength, styleProfile, avoidPhrases.

Mod AI: default dan server. Nilai lama byok dimigrate kepada server.
Profil AI asal: jimat dan kualiti.
Provider: gemini, meta, groq, ecorouter, openrouter, deepseek, openai.

## Fungsi kritikal yang mesti kekal

- initChoices, syncChoices: kategori, gaya, default dan hint checklist
- collectDraft, loadDraft, newDraft, saveDraft: kitaran draft
- snapshot, isDraftDirty, autosaveNow, restoreAutosave: perlindungan draft
- renderHome, renderLibrary, draftCard, bindDraftButtons: dashboard dan library
- renderSources, renderClaims: sumber dan dakwaan
- normalizeFactCard, renderFactCard, createFactCard, manualFactCard: Kad Fakta
- buildPrompt, callAI, runTask: generate, polish, factcheck
- localGenerate, localPolish, localFactcheck: fallback tempatan
- quality, renderOutput, splitThreads: Quality Panel dan output Threads, Facebook, Fakta, Visual
- discoverIdeas, analyzeIdea, analyzeCustomIdea, writeArticleFromIdea: Idea Agent
- currentAiSelection, changeProvider, changeModel, autoSaveAiSettings, checkWorkerHealth: Enjin AI
- renderSettings, saveSettings: tetapan
- export, import, reset: data dan sandaran
- showToast, confirmDialog: feedback dan confirmation

## Penemuan UI dan UX

1. CSS ada lapisan lama dan lapisan baharu. Ada dua blok :root, 35 rujukan body.dark, 187 class, radius bercampur 12px hingga 30px dan pill 999px.
2. Tema berwarna dan dark mode bercampur. Tema midnight, carbon dan espresso sudah gelap, kemudian body.dark menambah lapisan lain.
3. Desktop belum workspace. Tiada sidebar, topbar desktop, contextual panel atau table library.
4. Home sudah ada statistik status dan draft terkini, tetapi hero dan kategori masih dominan.
5. Create ialah borang panjang dengan details. Fungsi lengkap, tetapi langkah kerja tidak kelihatan sebagai workflow.
6. Output ada tab Induk, Threads, Facebook, Fakta dan Visual. Ini aset kuat yang mesti kekal.
7. Library sudah ada search, filter kategori, filter status dan status pill. Ia belum ada sort, copy pantas, tukar status pantas atau table desktop.
8. Settings sudah guna details section. Ia belum pisahkan status sambungan, provider, model dan access token dengan cukup jelas.
9. Idea Agent sudah ada discover, custom analyze, kad idea, kupas dan tulis artikel. Ia perlukan hierarchy sumber, status dan tindakan yang lebih jelas.
10. Aksesibiliti asas sudah ada: aria-label, aria-current, aria-busy, reduced motion, dialog dan focus return. Ia mesti dikekalkan dan ditambah focus visible yang konsisten.

## Risiko rebuild

- Menukar ID akan rosakkan handler kerana script guna 281 rujukan dollar helper dan 48 querySelector.
- Menukar nama view akan rosakkan showView dan data-go.
- Menukar status string akan rosakkan filter, Quality Panel dan draft lama.
- Menukar storage key akan hilangkan draft pengguna.
- Menukar payload /ai atau /ideas akan rosakkan Worker contract.
- Menukar sw.js tanpa naik cache akan campur UI lama dan baharu.
- Membuang fallback tempatan akan jadikan app tidak berguna apabila kuota atau provider gagal.
- Membuang pending fields autosave akan hilangkan teks sumber, nota sumber dan dakwaan yang belum ditambah.

## Keputusan architecture

Kekal vanilla. Kekal satu folder flat untuk fasa rebuild pertama.
Sebab: index.html sekarang monolit tetapi kontraknya jelas. Cara paling selamat ialah rebuild shell dan CSS, tambah view tools, susun semula body dengan ID asal, dan kekalkan script logic asal dengan perubahan minimum pada showView, navigation dan render tambahan.
Selepas UI stabil, barulah pecah CSS dan JS kepada modul jika perlu. Pecah fail serentak dengan redesign penuh menambah risiko path, cache dan handler.

Struktur sasaran dalam index.html:
1. Design tokens
2. Base dan accessibility
3. App shell: sidebar desktop, topbar, bottom nav mobile
4. Components
5. Views: Overview, Tulis, Idea, Library, Tools, Settings
6. Responsive rules
7. Script asal dengan adapter navigation dan tools

## IA sasaran

| IA baharu | View asal | Tindakan |
| --- | --- | --- |
| Overview | home | Naik taraf dashboard |
| Tulis Artikel | create | Susun workflow, kekal ID |
| Idea Agent | idea | Kemas kad dan status |
| Content Library | library | Tambah sort dan tindakan pantas |
| AI Tools | baharu | Hab pintasan ke fungsi asal |
| Settings | settings | Susun kumpulan dan status |

## Phase 2 design system yang dicadangkan

Warna neutral: background #F7F8FA, surface #FFFFFF, text #101828, muted #667085, line #E4E7EC, accent indigo #4F46E5, accent soft #EEF2FF.
Dark: background #0B1220, surface #111827, soft #1F2937, text #F9FAFB, muted #A6B0C3, line #263244, accent #818CF8.
Radius: input 12px, button 12px, card 16px, modal 20px, pill 999px.
Spacing: 4, 8, 12, 16, 20, 24, 32, 40.
Typography Inter: page title 28 hingga 32, section 18, body 15 hingga 16, meta 12 hingga 13.
Breakpoint: mobile bawah 768, tablet 768 hingga 1023, desktop 1024 ke atas, wide 1440 ke atas.
Desktop: sidebar 248px, collapse 76px, workspace max-width 1180px, editor dan panel semakan dua kolum apabila ruang cukup.
Mobile: bottom nav lima item, Overview, Tulis, Idea, Library, Lagi. Lagi membuka sheet untuk Tools dan Settings, atau Tools diletak dalam Overview dan Settings kekal item kelima. Keputusan ini perlu dimuktamadkan sebelum shell dibina.

## Cadangan keputusan tema

Kekalkan pilihan tema lama sebagai accent theme, tetapi samakan neutral surface, line, radius dan komponen. Jangan biar setiap tema ubah struktur visual.
Dark mode jadi mod berasingan yang konsisten untuk semua tema cerah. Tema midnight, carbon dan espresso dipetakan sebagai tema gelap sedia ada.

## Ujian yang belum dibuat

Audit ini ialah audit kod statik. Belum ada ujian live untuk generate, polish, factcheck, factcard, ideas, import, export, PWA install atau provider sebenar.
Ujian selepas rebuild mesti guna checklist Phase 6 dalam master prompt.
