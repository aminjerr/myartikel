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
Bezakan fakta dan opinion. Variasikan panjang ayat. Guna ayat aktif dan kata kerja konkrit.`;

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
function cleanModel(provider, model) {
  const value = String(model || "").trim();
  if (value) return value;
  return provider === "openai" ? "gpt-4o-mini" : "gemini-2.5-flash";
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

  if (!draft.trim() || task === "factcheck") return { text: draft, model };

  try {
    const edited = await runWorkersModel(
      env,
      model,
      EDITOR_PROMPT,
      `TUGAS ASAL:\n${message}\n\nDRAFT:\n${draft}`,
      1600,
      0.35
    );
    return { text: edited.trim() ? edited : draft, model };
  } catch (error) {
    return { text: draft, model };
  }
}
async function runGemini(apiKey, model, message) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: message }] }],
      generationConfig: { temperature: 0.55, maxOutputTokens: 2200 }
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error?.message || "Gemini gagal jawab.");
  return data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "";
}
async function runOpenAI(apiKey, model, message) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: message }
      ],
      temperature: 0.55,
      max_tokens: 2200
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error?.message || "OpenAI gagal jawab.");
  return data.choices?.[0]?.message?.content || "";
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
      return json({ ok:true, service:"MyArtikel Worker", version:"1.0.3", model:DEFAULT_MODEL, aiBinding:!!env.AI }, 200, origin);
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
    const provider = body.provider === "openai" ? "openai" : "gemini";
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
        text = provider === "openai" ? await runOpenAI(apiKey, model, message) : await runGemini(apiKey, model, message);
      }
      if (!text.trim()) throw new Error("AI jawab kosong. Cuba lagi atau tukar model.");
      return json({ ok:true, text:text.trim(), mode, provider: mode === "default" ? "workers-ai" : provider, model: mode === "default" ? usedModel : model }, 200, origin);
    } catch (error) {
      return json({ ok:false, error:error.message || "Enjin AI gagal." }, 500, origin);
    }
  }
};
