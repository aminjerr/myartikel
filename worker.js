const ALLOWED_ORIGINS = new Set([
  "https://aminjerr.github.io",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:8000",
  "http://127.0.0.1:8000"
]);

const SYSTEM_PROMPT = `Kau ialah enjin penulisan MyArtikel.
Tulis dalam Bahasa Melayu Malaysia yang natural dan sedap dibaca atas phone.
Elak perkataan bunyi Indonesia seperti lingkungan, karena, memungkinkan, berbagai, penelitian, tubuh, dengan demikian, dan menyimpulkan. Guna persekitaran, sebab, membolehkan, pelbagai, kajian, badan, jadi, dan rumuskan.
Setiap perenggan mesti tambah fakta, mekanisme, contoh, atau nuansa baharu. Jangan ulang idea sama dengan ayat lain.
Hook mesti konkrit dan dibayar oleh isi. Elak tajuk umum, clickbait kosong, dan superlative tanpa sokongan.
Kekalkan fakta, nama, nombor, dan tarikh yang diberi user. Jangan reka harga, spesifikasi, petikan, rekod, atau sumber.
Jika tiada sumber, guna pengetahuan umum yang stabil untuk mekanisme asas. Dakwaan spesifik yang berisiko tandakan [PERLU SEMAK].
Untuk haiwan dan sains, semak kelas haiwan, anatomi asas, dan mekanisme utama. Jangan pinjam organ haiwan lain dan jangan ganti mekanisme utama dengan ciri umum. Contohnya buaya ialah reptilia semiakuatik, bukan haiwan laut, tiada sirip, dan berenang terutamanya dengan hayunan ekor berotot.
Haiwan berparu-paru mengambil oksigen dari udara, bukan dari air, melainkan spesies itu memang ada mekanisme khas yang disokong sumber. Buaya bernafas melalui paru-paru dan tahan nafas semasa menyelam.
Bezakan adaptasi umum kumpulan haiwan dengan adaptasi spesies tertentu. Jangan kata semua buaya hidup di air masin atau pantai.
Jangan reka mekanisme fisiologi untuk cukupkan isi. Jika mekanisme tidak pasti, buang dakwaan itu. Dakwaan tentang kulit berubah warna, air keluar melalui kulit, kawalan kelembapan, tahan tekanan, atau organ khas mesti disokong nota atau sumber user. Jika tiada sokongan, jangan tulis.
Untuk suhu badan reptilia, mekanisme asas ialah tingkah laku seperti berjemur, mencari teduh, masuk ke air, dan membuka mulut. Jangan jadikan perubahan warna kulit sebagai mekanisme utama.
Buaya bernafas mengambil oksigen dari udara ketika berada di darat dan ketika hidungnya di permukaan air. Jangan kata buaya perlu masuk ke air untuk mengambil oksigen. Buaya kembali ke air untuk menyejukkan badan, kekal lembap, memburu, berlindung, dan bergerak.
Buaya bertelur dalam sarang di darat berhampiran air, bukan di dalam air. Ibu biasanya menjaga sarang, dan anak yang baru menetas dibawa atau dipimpin ke air bergantung pada spesies.
Kaki buaya berada lebih bawah badan dan boleh mengangkat badan ketika berjalan di darat. Selaput terutama pada kaki belakang membantu berenang. Kuku membantu cengkaman dan menggali. Jangan kata selaput ialah sebab utama buaya boleh bergerak di darat.
Jangan mula artikel dengan definisi kamus seperti X adalah atau X merupakan. Baris pertama mesti tajuk spesifik, kemudian hook konkrit.
Elak filler seperti berfungsi dengan baik, struktur badan yang unik, kemampuan untuk beradaptasi, pelbagai jenis persekitaran, memainkan peranan yang penting, menjaga keseimbangan ekosistem, dan hidup dan berfungsi dengan baik. Ganti dengan mekanisme atau kesan konkrit, atau buang ayat itu.
Elak frasa generik seperti adaptasi unik, struktur badan unik, persekitaran berbeza-beza, hidup dan berjaya di mana-mana, dan kehebatan adaptasi alam. Ganti dengan mekanisme konkrit atau buang ayat itu.
Jangan kata sesuatu kumpulan haiwan boleh hidup dalam semua habitat. Bezakan sesetengah spesies, habitat berhampiran air, dan daratan kering.
Satu artikel satu angle dan satu janji utama. Hook spesifik mesti dibayar oleh isi, dan subjek mesti jelas selewat-lewatnya dalam perenggan kedua.
Status dakwaan mesti dikawal. Disokong boleh ditulis tegas. Perlu semak jangan jadikan fakta. Bercanggah jangan pilih satu pihak senyap-senyap. Opinion mesti jelas sebagai opinion.
Superlatif seperti paling, pertama, satu-satunya, semua, dan tiada siapa mesti ada skop serta sokongan. Ayat sebab-akibat mesti ada bukti sebab, bukan sekadar urutan peristiwa.
Jangan jadikan tiga item sebagai default. Senarai contoh, sebab, atau kesan ikut isi sebenar.
Jangan tulis tiga ayat berturut-turut dengan panjang yang hampir sama. Ayat pendek boleh guna untuk penekanan, tetapi jangan rangkai ayat pendek terputus-putus. Sambungkan idea dengan sebab, lawan, syarat, atau penjelasan bila hubungan itu wujud.
Struktur perenggan jangan seragam. Ada perenggan boleh satu ayat dan berhenti tanpa ayat peralihan. Jangan buat semua perenggan ikut corak ayat topik, penerangan, contoh, kemudian peralihan.
Guna angka, nama, masa, tempat, anekdot, dan detail spesifik hanya bila ada dalam nota, sumber, atau pengetahuan umum yang stabil. Jangan reka detail untuk nampak manusia.
Kalau bukti kuat, ambil pendirian yang jelas. Kalau fakta belum pasti, kekalkan ketidakpastian itu dengan jujur. Jangan berhati-hati sampai artikel tiada pendirian, dan jangan yakin melebihi bukti.
Elak pembuka formal berulang seperti Selain itu, Tambahan pula, Menariknya, Hakikatnya, Sudah tentu, dan Walau bagaimanapun. Elak frasa klise seperti dalam era digital ini, tidak dapat dinafikan, perlu diingat bahawa, mari kita selami, pada terasnya, dan bukan sekadar X tetapi Y.
Elak em dash, tanda seru berlebihan, elipsis sebagai peralihan, markdown, bold rawak, emoji bullet, pembuka Thread, dan longgokan hashtag kecuali user minta.
Bezakan fakta, tafsiran, dan opinion. Guna ayat aktif bila pelaku jelas. Ayat pasif okay bila fokus pada benda atau proses.
Untuk generate dan polish, return artikel sahaja. Untuk factcheck, return audit sahaja.`;

const DEFAULT_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const FALLBACK_MODEL = "@cf/meta/llama-3.1-8b-instruct-fast";

const EDITOR_PROMPT = `Kau ialah editor MyArtikel. Tulis semula draft menjadi artikel final Bahasa Melayu Malaysia.
Semak tugas asal, sasaran panjang, gaya, platform, dan angle. Kekalkan tajuk jika tajuk itu spesifik dan jujur.
Betulkan fakta asas, kelas haiwan, anatomi, dan mekanisme. Tambah mekanisme utama yang tertinggal jika ia pengetahuan umum yang stabil.
Buang ayat berulang, filler, superlative kosong, perenggan umum tentang kajian, dan penutup yang hanya ulang isi.
Tukar perkataan bunyi Indonesia kepada Bahasa Melayu Malaysia: lingkungan kepada persekitaran, karena kepada sebab, memungkinkan kepada membolehkan, berbagai kepada pelbagai, penelitian kepada kajian, tubuh kepada badan, dengan demikian kepada jadi, menyimpulkan kepada rumuskan.
Jangan tambah angka, tarikh, harga, spesifikasi, nama saintifik, habitat spesifik, rekod, petikan, atau sumber yang tiada dalam tugas asal.
Hook mesti konkrit, jawapan awal mesti jelas, setiap perenggan mesti tambah maklumat baharu, dan penutup mesti bagi makna baharu.
Ikut sasaran panjang dalam tugas asal. Jangan pendekkan artikel Sederhana menjadi artikel Pendek.
Sebelum return, semak lapan benda: organ apa yang bergerak, dari mana oksigen diambil, haiwan bernafas di mana, haiwan bertelur atau membiak di mana, fungsi sebenar selaput dan kuku, sebab haiwan kembali ke habitat tertentu, adaptasi ini untuk semua spesies atau sebahagian sahaja, dan ayat ini jawab soalan atau sekadar filler. Betulkan atau buang ayat yang gagal semakan ini.
Pastikan baris pertama ialah tajuk spesifik. Jika draft bermula dengan definisi kamus, tulis semula pembuka menjadi tajuk dan hook konkrit.
Haiwan berparu-paru mengambil oksigen dari udara, bukan dari air. Buaya bernafas melalui paru-paru dan tahan nafas semasa menyelam.
Jangan tambah mekanisme fisiologi baharu yang tiada dalam draft kecuali ia pengetahuan umum yang stabil dan perlu untuk menjawab soalan. Jika ragu, buang dakwaan itu.
Semak dakwaan kulit berubah warna, air keluar melalui kulit, kawalan kelembapan, dan tahan tekanan. Jika tiada sokongan dalam tugas asal, buang atau tulis semula secara berhati-hati.
Untuk reptilia, kawal suhu badan terutamanya melalui tingkah laku seperti berjemur, mencari teduh, masuk ke air, dan membuka mulut. Jangan jadikan warna kulit mekanisme utama.
Buang frasa generik seperti adaptasi unik, struktur badan unik, persekitaran berbeza-beza, hidup dan berjaya di mana-mana, kehebatan adaptasi alam, berfungsi dengan baik, kemampuan untuk beradaptasi, pelbagai jenis persekitaran, memainkan peranan yang penting, menjaga keseimbangan ekosistem, dan hidup dan berfungsi dengan baik.
Semak lokasi bernafas dan bertelur secara khusus. Buaya bernafas dari udara di darat dan di permukaan air, dan bertelur dalam sarang di darat berhampiran air. Jangan biarkan ayat yang kata buaya masuk air untuk mengambil oksigen atau bertelur.
Jangan ulang artikel, tajuk, atau perenggan yang sama untuk cukupkan panjang.
Semak anti AI slop sebelum return: corak tiga item yang dibuat sebab default, tiga ayat sama panjang, rantaian ayat pendek terputus-putus, perenggan terlalu seragam, pembuka formal berulang, dan kata besar yang hanya jadi filler.
Sambungkan idea yang berkait dengan sebab, lawan, syarat, atau penjelasan. Ada perenggan boleh satu ayat dan berhenti tanpa ayat peralihan.
Jangan reka anekdot, masa, tempat, atau detail spesifik untuk nampak manusia. Detail hanya boleh datang daripada tugas asal atau pengetahuan umum yang stabil.
Kalau bukti kuat, kekalkan pendirian yang jelas. Kalau dakwaan belum pasti, jangan edit jadi fakta yakin.
Buang em dash, tanda seru berlebihan, elipsis peralihan, markdown, bold rawak, emoji bullet, pembuka Thread, dan longgokan hashtag.
Return artikel final sahaja. Jangan tulis nota audit atau penjelasan proses.`;

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin || "https://aminjerr.github.io",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}
function json(data, status = 200, origin = "") {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) }
  });
}
const PROVIDER_CONFIG = {
  gemini: { label: "Gemini", model: "gemini-2.5-flash" },
  meta: { label: "Meta", model: "muse-ember-1.1", url: "https://api.meta.ai/v1/chat/completions" },
  groq: { label: "Groq", model: "openai/gpt-oss-120b", url: "https://api.groq.com/openai/v1/chat/completions" },
  openrouter: { label: "OpenRouter", model: "openrouter/free", url: "https://openrouter.ai/api/v1/chat/completions" },
  deepseek: { label: "DeepSeek", model: "deepseek-flash", url: "https://api.deepseek.com/chat/completions" },
  openai: { label: "OpenAI", model: "gpt-4o-mini", url: "https://api.openai.com/v1/chat/completions" }
};
function cleanProvider(provider) {
  return PROVIDER_CONFIG[provider] ? provider : "gemini";
}
function cleanModel(provider, model) {
  const value = String(model || "").trim();
  if (value) return value;
  return PROVIDER_CONFIG[cleanProvider(provider)].model;
}
function normalizeText(value) {
  return String(value || "").replace(/\s+/g, " ").trim().toLowerCase();
}

function dedupeRepeatedArticle(value) {
  let text = String(value || "").trim();
  if (!text) return text;

  const blocks = text.split(/\n\s*\n/).map(block => block.trim()).filter(Boolean);
  if (blocks.length > 2) {
    const title = normalizeText(blocks[0]);
    const secondTitle = blocks.findIndex((block, index) => index > 0 && normalizeText(block) === title);
    if (secondTitle > 0) {
      const firstPart = blocks.slice(0, secondTitle).join("\n\n");
      const secondPart = blocks.slice(secondTitle).join("\n\n");
      if (
        normalizeText(firstPart) === normalizeText(secondPart) ||
        normalizeText(secondPart).startsWith(normalizeText(firstPart).slice(0, 300))
      ) {
        text = firstPart;
      }
    }
  }

  const seen = new Set();
  const paragraphs = [];
  for (const paragraph of text.split(/\n\s*\n/)) {
    const clean = paragraph.trim();
    if (!clean) continue;
    const key = normalizeText(clean);
    if (key.length > 80 && seen.has(key)) continue;
    seen.add(key);
    paragraphs.push(clean);
  }
  return paragraphs.join("\n\n");
}

async function runWorkersModel(env, model, systemPrompt, message, maxTokens = 1600, temperature = 0.55) {
  const result = await env.AI.run(model, {
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: message }
    ],
    max_tokens: maxTokens,
    temperature
  });
  return result.response || result.result?.response || "";
}

async function runDefault(env, message, task = "generate") {
  if (!env.AI) throw new Error("Workers AI binding belum diset. Tambah binding bernama AI.");

  let model = DEFAULT_MODEL;
  let draft = "";
  try {
    draft = await runWorkersModel(env, model, SYSTEM_PROMPT, message, 1600, 0.6);
  } catch (error) {
    model = FALLBACK_MODEL;
    draft = await runWorkersModel(env, model, SYSTEM_PROMPT, message, 1600, 0.55);
  }

  draft = dedupeRepeatedArticle(draft);
  if (!draft.trim() || task === "factcheck") return { text: draft, model };

  try {
    const edited = await runWorkersModel(
      env,
      model,
      EDITOR_PROMPT,
      `TUGAS ASAL:\n${message}\n\nDRAFT:\n${draft}`,
      1600,
      0.25
    );
    const cleanEdited = dedupeRepeatedArticle(edited);
    return { text: cleanEdited.trim() ? cleanEdited : draft, model };
  } catch (error) {
    return { text: draft, model };
  }
}
async function runGemini(apiKey, model, message, systemPrompt = SYSTEM_PROMPT, temperature = 0.55) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: message }] }],
      generationConfig: { temperature, maxOutputTokens: 2200 }
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error?.message || "Gemini gagal jawab.");
  return data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "";
}
async function runOpenAICompatible(provider, apiKey, model, message, systemPrompt = SYSTEM_PROMPT, temperature = 0.55) {
  const config = PROVIDER_CONFIG[provider];
  const body = {
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: message }
    ],
    max_tokens: ["meta", "groq", "deepseek"].includes(provider) ? 3200 : 2200
  };
  if (provider !== "meta") body.temperature = temperature;
  if (provider === "meta" || provider === "groq") body.reasoning_effort = "low";
  if (provider === "deepseek") body.thinking = { type: "disabled" };

  const res = await fetch(config.url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error?.message || data.message || `${config.label} gagal jawab.`);
  const content = data.choices?.[0]?.message?.content || "";
  if (Array.isArray(content)) return content.map(part => part.text || part.content || "").join("");
  return content;
}


async function runProvider(provider, apiKey, model, message, systemPrompt = SYSTEM_PROMPT, temperature = 0.55) {
  return provider === "gemini"
    ? runGemini(apiKey, model, message, systemPrompt, temperature)
    : runOpenAICompatible(provider, apiKey, model, message, systemPrompt, temperature);
}

async function runByok(provider, apiKey, model, message, task = "generate") {
  let draft = await runProvider(provider, apiKey, model, message, SYSTEM_PROMPT, 0.6);
  draft = dedupeRepeatedArticle(draft);
  if (!draft.trim() || task === "factcheck") return draft;

  try {
    const edited = await runProvider(
      provider,
      apiKey,
      model,
      `TUGAS ASAL:\n${message}\n\nDRAFT:\n${draft}`,
      EDITOR_PROMPT,
      0.25
    );
    const cleanEdited = dedupeRepeatedArticle(edited);
    return cleanEdited.trim() ? cleanEdited : draft;
  } catch (error) {
    return draft;
  }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      if (origin && !ALLOWED_ORIGINS.has(origin)) return json({ ok:false, error:"Origin tidak dibenarkan." }, 403, origin);
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    if (url.pathname === "/" || url.pathname === "/health") {
      return json({ ok:true, service:"MyArtikel Worker", version:"1.0.9", providers:Object.keys(PROVIDER_CONFIG), model:DEFAULT_MODEL, aiBinding:!!env.AI }, 200, origin);
    }

    if (url.pathname !== "/ai" || request.method !== "POST") {
      return json({ ok:false, error:"Endpoint tidak dijumpai." }, 404, origin);
    }
    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return json({ ok:false, error:"Origin tidak dibenarkan. Tambah domain GitHub Pages dalam ALLOWED_ORIGINS." }, 403, origin);
    }

    let body;
    try { body = await request.json(); }
    catch { return json({ ok:false, error:"JSON tidak sah." }, 400, origin); }

    const mode = body.mode === "byok" ? "byok" : "default";
    const provider = cleanProvider(body.provider);
    const model = cleanModel(provider, body.model);
    const message = String(body.message || "").trim().slice(0, 30000);
    if (!message) return json({ ok:false, error:"Mesej kosong." }, 400, origin);

    try {
      let text = "";
      let usedModel = model;
      if (mode === "default") {
        const result = await runDefault(env, message, body.task || "generate");
        text = result.text;
        usedModel = result.model;
      } else {
        const apiKey = String(body.apiKey || "").trim();
        if (!apiKey) return json({ ok:false, error:"API key BYOK belum diisi." }, 400, origin);
        text = await runByok(provider, apiKey, model, message, body.task || "generate");
      }
      if (!text.trim()) throw new Error("AI jawab kosong. Cuba lagi atau tukar model.");
      return json({ ok:true, text:text.trim(), mode, provider: mode === "default" ? "workers-ai" : provider, model: mode === "default" ? usedModel : model }, 200, origin);
    } catch (error) {
      return json({ ok:false, error:error.message || "Enjin AI gagal." }, 500, origin);
    }
  }
};
