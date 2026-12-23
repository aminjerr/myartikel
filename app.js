const CATEGORIES = {
  "Sejarah":"Timeline, tokoh, punca, kesan, fakta lawan mitos",
  "Automotif":"Varian, spesifikasi, harga, kos milik",
  "Gadget":"Spesifikasi, harga Malaysia, siapa patut beli",
  "Teknologi":"Cara berfungsi, kesan, had dan risiko",
  "Bisnes":"Angka, contoh, peluang, risiko",
  "Isu Semasa":"Tarikh, pihak terlibat, dakwaan lawan fakta"
};
const STYLES = {
  "Santai":"Macam sembang, ringan, senang hadam",
  "Tegas":"Pendirian jelas, ayat padat, kurang bunga",
  "Matang":"Editorial, tenang, ada nuansa",
  "Bercerita":"Scene, detail konkrit, reveal perlahan"
};
const BANNED = ["dalam era digital ini","tidak dapat dinafikan","perlu diingat bahawa","kesimpulannya","secara keseluruhannya","membuka lembaran baharu","game changer","revolusi industri"];
const $ = id => document.getElementById(id);
const esc = s => String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,7);
let selectedCategory = "Sejarah";
let selectedStyle = "Bercerita";
let currentId = null;
let sources = [];
let claims = [];
let auditText = "";
let drafts = JSON.parse(localStorage.getItem("myartikel_drafts") || "[]");
let settings = JSON.parse(localStorage.getItem("myartikel_settings") || "{}");
let learning = JSON.parse(localStorage.getItem("myartikel_learning") || '{"category":{},"style":{},"platform":{},"like":0,"dislike":0}');

const sample = {
  id:"contoh", title:"Contoh: Kenapa Nokia jatuh?", topic:"Kenapa Nokia jatuh walaupun pernah kuasai dunia", notes:"Nokia kuat pada hardware. Apple dan Android ubah permainan kepada software, apps, dan ekosistem.",
  category:"Sejarah", tags:"Nokia, teknologi, nostalgia", angle:"Kisah di sebalik", style:"Bercerita", platform:"Kedua-dua", length:"Sederhana", hook:"Menarik", audience:"Pembaca umum",
  sources:[{title:"Contoh sumber",url:"",note:"Ganti dengan sumber sebenar sebelum post."}],
  claims:[{text:"Nokia pernah jadi jenama telefon dominan.",status:"Perlu semak"},{text:"Ekosistem apps jadi faktor penting era smartphone.",status:"Opinion"}],
  article:"Dulu, bunyi ringtone Nokia saja orang dah tahu telefon siapa yang berbunyi.\n\nNokia bukan jenama kecil. Dia pernah jadi simbol telefon tahan lasak, bateri lama, dan keypad yang sedap tekan. Masalahnya, dunia berubah lebih laju daripada Nokia sangka.\n\nApple dan Android tidak hanya jual telefon. Mereka jual ekosistem. Apps, internet, kamera, dan pengalaman guna jadi medan perang baharu.\n\nNokia masih pandai buat hardware. Tetapi pengguna mula tanya soalan lain: apps apa ada, update macam mana, dan telefon ini boleh buat apa selain call dan SMS?\n\nDi situlah Nokia mula tertinggal. Bukan sebab orang tiba-tiba benci Nokia. Orang cuma berpindah ke dunia baharu, dan Nokia lambat sampai.",
  status:"Perlu semak", createdAt:Date.now(), updatedAt:Date.now()
};

function saveAll(){
  localStorage.setItem("myartikel_drafts", JSON.stringify(drafts));
  localStorage.setItem("myartikel_settings", JSON.stringify(settings));
  localStorage.setItem("myartikel_learning", JSON.stringify(learning));
}
function showView(name){
  document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active", v.id==="view-"+name));
  document.querySelectorAll(".bottom-nav button").forEach(b=>b.classList.toggle("active", b.dataset.go===name));
  if(name==="home") renderHome();
  if(name==="library") renderLibrary();
  if(name==="settings") renderSettings();
  window.scrollTo({top:0,behavior:"smooth"});
}
function initChoices(){
  $("homeCategories").innerHTML = Object.entries(CATEGORIES).map(([name,desc])=>`<button class="category-card" data-category="${name}"><b>${name}</b><span>${desc}</span></button>`).join("");
  $("categoryChips").innerHTML = Object.keys(CATEGORIES).map(name=>`<button class="chip" data-category="${name}">${name}</button>`).join("");
  $("styleGrid").innerHTML = Object.entries(STYLES).map(([name,desc])=>`<button class="style-card" data-style="${name}"><b>${name}</b><span>${desc}</span></button>`).join("");
  $("filterCategory").innerHTML = '<option value="">Semua</option>' + Object.keys(CATEGORIES).map(name=>`<option>${name}</option>`).join("");
  $("defaultCategory").innerHTML = Object.keys(CATEGORIES).map(name=>`<option>${name}</option>`).join("");
  $("defaultStyle").innerHTML = Object.keys(STYLES).map(name=>`<option>${name}</option>`).join("");
  document.querySelectorAll("[data-category]").forEach(b=>b.onclick=()=>{selectedCategory=b.dataset.category;syncChoices();if(b.closest("#homeCategories"))showView("create");});
  document.querySelectorAll("[data-style]").forEach(b=>b.onclick=()=>{selectedStyle=b.dataset.style;syncChoices();});
  syncChoices();
}
function syncChoices(){
  document.querySelectorAll("#categoryChips .chip").forEach(b=>b.classList.toggle("active",b.dataset.category===selectedCategory));
  document.querySelectorAll(".style-card").forEach(b=>b.classList.toggle("active",b.dataset.style===selectedStyle));
}
function collectDraft(){
  return {
    id: currentId || uid(),
    title: $("topic").value.trim() || "Artikel tanpa tajuk",
    topic: $("topic").value.trim(),
    notes: $("notes").value.trim(),
    category: selectedCategory,
    tags: $("tags").value.trim(),
    angle: $("angle").value,
    style: selectedStyle,
    platform: $("platform").value,
    length: $("length").value,
    hook: $("hook").value,
    audience: $("audience").value.trim(),
    sources: [...sources],
    claims: [...claims],
    article: $("article").value.trim(),
    status: $("draftStatus").value,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}
function loadDraft(d){
  currentId = d.id === "contoh" ? null : d.id;
  $("topic").value=d.topic||d.title||""; $("notes").value=d.notes||""; $("tags").value=d.tags||"";
  $("angle").value=d.angle||"Fakta pelik"; $("audience").value=d.audience||""; $("platform").value=d.platform||"Threads";
  $("length").value=d.length||"Sederhana"; $("hook").value=d.hook||"Menarik"; $("article").value=d.article||"";
  $("draftStatus").value=d.status||"Draft"; selectedCategory=d.category||"Sejarah"; selectedStyle=d.style||"Bercerita";
  sources=[...(d.sources||[])]; claims=[...(d.claims||[])]; auditText="";
  syncChoices(); renderSources(); renderClaims(); renderOutput(); showView("create");
  setStatus(d.id==="contoh" ? "Ini contoh untuk preview. Ganti sumber dan fakta sebelum post." : "Draft dibuka.");
}
function newDraft(){
  currentId=null; sources=[]; claims=[]; auditText="";
  ["topic","notes","tags","audience","article"].forEach(id=>$(id).value="");
  selectedCategory=settings.defaultCategory||"Sejarah"; selectedStyle=settings.defaultStyle||"Bercerita";
  $("platform").value=settings.defaultPlatform||"Threads"; $("length").value=settings.defaultLength||"Sederhana";
  $("draftStatus").value="Draft"; syncChoices(); renderSources(); renderClaims(); renderOutput(); setStatus("");
}
function renderHome(){
  const counts = ["Draft","Perlu semak","Sedia post","Dah post"].map(s=>drafts.filter(d=>d.status===s).length);
  $("stats").innerHTML = ["Draft","Perlu semak","Sedia post","Dah post"].map((s,i)=>`<div class="stat"><b>${counts[i]}</b><span>${s}</span></div>`).join("");
  const recent = drafts.slice().sort((a,b)=>b.updatedAt-a.updatedAt).slice(0,5);
  $("recentDrafts").innerHTML = recent.length ? recent.map(draftCard).join("") : `<div class="item"><h3>Belum ada draft</h3><p class="meta">Buat artikel pertama atau tengok contoh.</p></div>`;
  bindDraftButtons($("recentDrafts"));
}
function draftCard(d){
  return `<article class="item"><h3>${esc(d.title)}</h3><div class="meta">${esc(d.category)} · ${esc(d.style)} · ${esc(d.platform)} · ${esc(d.status)}</div><p>${esc((d.article||d.notes||"").slice(0,150))}</p><div>${(d.tags||"").split(",").filter(Boolean).map(t=>`<span class="pill">${esc(t.trim())}</span>`).join("")}</div><div class="actions"><button class="small" data-open="${d.id}">Buka</button><button class="small" data-delete="${d.id}">Padam</button></div></article>`;
}
function bindDraftButtons(root){
  root.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{const d=drafts.find(x=>x.id===b.dataset.open)||sample;loadDraft(d);});
  root.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{drafts=drafts.filter(x=>x.id!==b.dataset.delete);saveAll();renderHome();renderLibrary();});
}
function renderLibrary(){
  const q=$("searchDraft").value.toLowerCase(), cat=$("filterCategory").value, status=$("filterStatus").value;
  let list=drafts.filter(d=>(!cat||d.category===cat)&&(!status||d.status===status)&&(!q||(d.title+" "+d.tags).toLowerCase().includes(q)));
  $("libraryList").innerHTML = (list.length?list.map(draftCard).join(""):"") + (!drafts.length?draftCard(sample):"") + (drafts.length&&!list.length?'<div class="item">Tiada draft ikut filter ini.</div>':"");
  bindDraftButtons($("libraryList"));
}
function renderSources(){
  $("sourceList").innerHTML = sources.length ? sources.map((s,i)=>`<div class="item"><h3>${esc(s.title||"Sumber")}</h3>${s.url?`<p class="meta">${esc(s.url)}</p>`:""}<p>${esc(s.note)}</p><button class="small" data-source-del="${i}">Padam</button></div>`).join("") : '<p class="muted">Belum ada sumber.</p>';
  document.querySelectorAll("[data-source-del]").forEach(b=>b.onclick=()=>{sources.splice(+b.dataset.sourceDel,1);renderSources();renderOutput();});
}
function renderClaims(){
  $("claimList").innerHTML = claims.length ? claims.map((c,i)=>`<div class="item"><span class="pill">${esc(c.status)}</span><p>${esc(c.text)}</p><button class="small" data-claim-del="${i}">Padam</button></div>`).join("") : '<p class="muted">Belum ada dakwaan utama.</p>';
  document.querySelectorAll("[data-claim-del]").forEach(b=>b.onclick=()=>{claims.splice(+b.dataset.claimDel,1);renderClaims();renderOutput();});
}
function splitThreads(text){
  const paras=text.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
  const posts=[];
  paras.forEach(p=>{
    if(p.length<=470){posts.push(p);return;}
    const sentences=p.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[p]; let cur="";
    sentences.forEach(s=>{if((cur+" "+s).trim().length>470&&cur){posts.push(cur.trim());cur=s;}else cur+=" "+s;});
    if(cur.trim())posts.push(cur.trim());
  });
  return posts;
}
function quality(){
  const text=$("article").value.trim();
  const words=text?text.split(/\s+/).length:0;
  const paras=text.split(/\n\s*\n/).filter(Boolean);
  const longParas=paras.filter(p=>p.length>460).length;
  const sentences=text.match(/[^.!?]+[.!?]+/g)||[];
  const longSentences=sentences.filter(s=>s.trim().split(/\s+/).length>34).length;
  const avoid=[...BANNED,...(settings.avoidPhrases||"").split("\n").map(x=>x.trim().toLowerCase()).filter(Boolean)];
  const found=avoid.filter(x=>text.toLowerCase().includes(x));
  const need=claims.filter(c=>c.status==="Perlu semak").length;
  const conflict=claims.filter(c=>c.status==="Bercanggah").length;
  const hook=(paras[0]||"").length;
  let status="Sedia post", cls="ok";
  if(!text){status="Belum sedia";cls="bad";}
  else if(conflict||need||(!sources.length&&claims.length)){status="Perlu semak";cls="warn";}
  else if(longParas>1||found.length>1){status="Perlu semak";cls="warn";}
  return {words,longParas,longSentences,found,need,conflict,hook,status,cls};
}
function renderOutput(){
  const text=$("article").value.trim();
  const q=quality();
  $("wordCount").textContent=q.words+" perkataan";
  const posts=splitThreads(text);
  $("tab-threads").innerHTML = posts.length ? `<div class="row-between"><b>${posts.length} post</b><button class="small" id="copyThreads">Copy semua</button></div>`+posts.map((p,i)=>`<div class="item"><div class="meta">${i+1}/${posts.length} · ${p.length} aksara</div><p>${esc(p).replace(/\n/g,"<br>")}</p><button class="small" data-copy-text="${esc(p)}">Copy</button></div>`).join("") : '<p class="muted">Belum ada artikel.</p>';
  $("tab-facebook").innerHTML = text ? `<div class="row-between"><b>Versi Facebook</b><button class="small" data-copy-text="${esc(text)}">Copy</button></div><div class="item"><p>${esc(text).replace(/\n/g,"<br>")}</p></div>` : '<p class="muted">Belum ada artikel.</p>';
  $("tab-facts").innerHTML = `<h3>Sumber</h3>${sources.length?sources.map(s=>`<div class="item"><b>${esc(s.title||"Sumber")}</b><p class="meta">${esc(s.url)}</p><p>${esc(s.note)}</p></div>`).join(""):'<p class="muted">Belum ada sumber.</p>'}<h3>Dakwaan</h3>${claims.length?claims.map(c=>`<div class="item"><span class="pill">${esc(c.status)}</span><p>${esc(c.text)}</p></div>`).join(""):'<p class="muted">Belum ada dakwaan.</p>'}${auditText?`<h3>Audit AI</h3><div class="item"><p>${esc(auditText).replace(/\n/g,"<br>")}</p></div>`:""}`;
  const topic=$("topic").value.trim()||"topik artikel";
  const visualMap={"Sejarah":"Foto arkib atau visual timeline yang jelas tahunnya.","Automotif":"Foto kereta sudut tiga suku, interior, dan detail varian.","Gadget":"Foto produk atas meja, skrin hidup, dan perbandingan saiz.","Teknologi":"Diagram mudah atau foto orang guna teknologi itu.","Bisnes":"Graf angka utama atau foto premis dan produk.","Isu Semasa":"Foto lokasi atau dokumen rasmi yang berkaitan."};
  $("tab-visual").innerHTML=`<div class="item"><h3>Cadangan gambar</h3><p>${visualMap[selectedCategory]}</p></div><div class="item"><h3>Teks overlay</h3><p>${esc(topic)}</p><button class="small" data-copy-text="${esc(topic)}">Copy</button></div><div class="item"><h3>Prompt gambar</h3><p>Editorial photo about ${esc(topic)}, Malaysian context, natural light, clean composition, space for headline text, no watermark.</p></div>`;
  $("qualityPanel").innerHTML=`<div class="quality-head"><div><h2>Quality Panel</h2><p>Semakan dari draft, sumber, dan dakwaan semasa.</p></div><div class="quality-status ${q.cls}">${q.status}</div></div><div class="checklist">
    ${checkRow("Sumber",sources.length+" sumber",sources.length>0)}
    ${checkRow("Dakwaan perlu semak",q.need+" dakwaan",q.need===0)}
    ${checkRow("Dakwaan bercanggah",q.conflict+" dakwaan",q.conflict===0)}
    ${checkRow("Hook pembuka",q.hook+" aksara",q.hook>=35&&q.hook<=260)}
    ${checkRow("Perenggan terlalu panjang",q.longParas+" perenggan",q.longParas===0)}
    ${checkRow("Ayat terlalu panjang",q.longSentences+" ayat",q.longSentences<=2)}
    ${checkRow("Frasa klise",q.found.length?q.found.join(", "):"Tiada",q.found.length===0)}
    ${checkRow("Platform",$("platform").value+" · "+posts.length+" post Threads",true)}
  </div>`;
  document.querySelectorAll("[data-copy-text]").forEach(b=>b.onclick=()=>copyText(b.dataset.copyText));
  const ct=$("copyThreads"); if(ct)ct.onclick=()=>copyText(posts.map((p,i)=>`${i+1}/${posts.length}\n${p}`).join("\n\n"));
}
function checkRow(label,value,ok){return `<div class="check-item"><span><b>${label}</b><br><span class="muted">${esc(value)}</span></span><span class="${ok?"ok":"warn"}">${ok?"Lulus":"Semak"}</span></div>`;}
async function copyText(text){try{await navigator.clipboard.writeText(text);setStatus("Dah copy.");}catch{setStatus("Copy gagal. Highlight teks dan copy manual.");}}
function setStatus(msg){$("statusMsg").textContent=msg;}
function bumpLearning(){
  learning.category[selectedCategory]=(learning.category[selectedCategory]||0)+1;
  learning.style[selectedStyle]=(learning.style[selectedStyle]||0)+1;
  const platform=$("platform").value; learning.platform[platform]=(learning.platform[platform]||0)+1;
  saveAll();
}
function buildPrompt(task){
  const d=collectDraft();
  const categoryRules=CATEGORIES[d.category];
  const styleRules=STYLES[d.style];
  const base=`Topik: ${d.topic}\nKategori: ${d.category}\nChecklist kategori: ${categoryRules}\nTag: ${d.tags}\nAngle: ${d.angle}\nGaya: ${d.style} (${styleRules})\nPlatform: ${d.platform}\nPanjang: ${d.length}\nHook: ${d.hook}\nAudiens: ${d.audiens}\nNota user:\n${d.notes}\n\nSumber manual:\n${d.sources.map((s,i)=>`${i+1}. ${s.title} ${s.url}\n${s.note}`).join("\n")||"Tiada sumber diberi."}\n\nDakwaan utama:\n${d.claims.map(c=>`- [${c.status}] ${c.text}`).join("\n")||"Tiada."}\n\nProfil gaya user:\n${settings.styleProfile||"Tiada."}\nFrasa perlu elak:\n${settings.avoidPhrases||"Tiada."}`;
  if(task==="factcheck")return `Audit fakta draft ini. Keluarkan dakwaan, status Disokong, Perlu semak, Bercanggah, atau Opinion, dan sebab. Jangan reka sumber baharu.\n\n${base}\n\nDraft:\n${d.article}`;
  if(task==="polish")return `Cantikkan gaya draft ini ikut gaya ${d.style}. Kekalkan semua nama, nombor, tarikh, dan fakta. Variasikan panjang ayat, guna ayat aktif, buang filler dan frasa klise. Return artikel sahaja.\n\n${base}\n\nDraft:\n${d.article}`;
  return `Tulis artikel Bahasa Melayu Malaysia yang sedap dibaca untuk ${d.platform}. Hook mesti dibayar oleh isi. Guna fakta hanya dari nota dan sumber diberi. Jika fakta penting tiada sokongan, jangan reka; tulis secara berhati-hati atau tandakan [PERLU SEMAK]. Bezakan fakta dan opinion. Elak clickbait tak disokong dan frasa AI generik. Return artikel induk sahaja, perenggan pendek, sesuai baca atas phone.\n\n${base}`;
}
async function callAI(task){
  const endpoint=(window.MYARTIKEL_CONFIG||{}).AI_ENDPOINT||"";
  if(!endpoint||endpoint.includes("ai.example.com"))throw new Error("Enjin AI belum aktif buat masa ni. Kau masih boleh guna contoh, edit draft, dan quality panel.");
  const mode=settings.aiMode||"default";
  const apiKey=settings.rememberKey?settings.apiKey:sessionStorage.getItem("myartikel_api_key");
  const res=await fetch(endpoint.replace(/\/$/,"")+"/ai",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode,provider:settings.provider||"gemini",model:settings.model||"",apiKey:mode==="byok"?apiKey:"",task,message:buildPrompt(task),context:collectDraft(),history:[]})});
  const data=await res.json().catch(()=>({}));
  if(!res.ok||!data.ok)throw new Error(data.error||"Enjin AI gagal jawab. Cuba lagi.");
  return data.text||"";
}
async function runTask(task){
  const btn={generate:$("generateBtn"),factcheck:$("factBtn"),polish:$("polishBtn")}[task];
  btn.disabled=true; setStatus("AI tengah buat kerja...");
  try{
    const text=await callAI(task);
    if(task==="factcheck"){auditText=text;document.querySelector('[data-tab="facts"]').click();}
    else{$("article").value=text.trim();auditText="";}
    bumpLearning(); renderOutput(); setStatus("Siap. Semak quality panel sebelum post.");
  }catch(e){setStatus(e.message);}
  btn.disabled=false;
}
function saveDraft(){
  const d=collectDraft();
  const existing=drafts.findIndex(x=>x.id===d.id);
  if(existing>=0){d.createdAt=drafts[existing].createdAt;drafts[existing]=d;}else drafts.unshift(d);
  currentId=d.id; saveAll(); renderHome(); renderLibrary(); setStatus("Draft disimpan.");
}
function renderSettings(){
  $("aiMode").value=settings.aiMode||"default"; $("provider").value=settings.provider||"gemini";
  $("model").value=settings.model||""; $("rememberKey").checked=!!settings.rememberKey;
  $("apiKey").value=settings.rememberKey?(settings.apiKey||""):(sessionStorage.getItem("myartikel_api_key")||"");
  $("defaultCategory").value=settings.defaultCategory||"Sejarah"; $("defaultStyle").value=settings.defaultStyle||"Bercerita";
  $("defaultPlatform").value=settings.defaultPlatform||"Threads"; $("defaultLength").value=settings.defaultLength||"Sederhana";
  $("styleProfile").value=settings.styleProfile||""; $("avoidPhrases").value=settings.avoidPhrases||"";
  syncByok();
  const topStyle=Object.entries(learning.style).sort((a,b)=>b[1]-a[1])[0];
  const topCat=Object.entries(learning.category).sort((a,b)=>b[1]-a[1])[0];
  $("learningBox").textContent=(topStyle&&topStyle[1]>=3)?`Cadangan default: kategori ${topCat[0]}, gaya ${topStyle[0]}. Pilihan ini paling kerap kau guna.`:"Learning akan cadang default selepas pilihan sama berulang 3 kali.";
}
function syncByok(){
  const byok=$("aiMode").value==="byok";
  $("byokFields").classList.toggle("hidden",!byok);
  $("aiStatus").textContent=byok?`BYOK ${$("provider").value==="gemini"?"Gemini":"OpenAI"} dipilih. API key kau digunakan untuk request kau.`:"AI Default dipilih.";
  if(!$("model").value)$("model").placeholder=$("provider").value==="gemini"?"gemini-2.5-flash":"gpt-4o-mini";
}
function saveSettings(){
  settings={aiMode:$("aiMode").value,provider:$("provider").value,model:$("model").value.trim(),rememberKey:$("rememberKey").checked,apiKey:$("rememberKey").checked?$("apiKey").value.trim():"",defaultCategory:$("defaultCategory").value,defaultStyle:$("defaultStyle").value,defaultPlatform:$("defaultPlatform").value,defaultLength:$("defaultLength").value,styleProfile:$("styleProfile").value.trim(),avoidPhrases:$("avoidPhrases").value.trim()};
  if(!settings.rememberKey)sessionStorage.setItem("myartikel_api_key",$("apiKey").value.trim());
  saveAll(); renderSettings(); renderOutput(); alert("Settings disimpan.");
}
function bind(){
  document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>showView(b.dataset.go));
  $("themeBtn").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("myartikel_theme",document.body.classList.contains("dark")?"dark":"light");};
  if(localStorage.getItem("myartikel_theme")==="dark")document.body.classList.add("dark");
  $("sampleBtn").onclick=()=>loadDraft(sample);
  $("newBtn").onclick=newDraft;
  $("addSourceBtn").onclick=()=>{sources.push({title:$("sourceTitle").value.trim(),url:$("sourceUrl").value.trim(),note:$("sourceNote").value.trim()});["sourceTitle","sourceUrl","sourceNote"].forEach(id=>$(id).value="");renderSources();renderOutput();};
  $("addClaimBtn").onclick=()=>{const text=$("claimText").value.trim();if(!text)return;claims.push({text,status:$("claimStatus").value});$("claimText").value="";renderClaims();renderOutput();};
  $("generateBtn").onclick=()=>runTask("generate");
  $("factBtn").onclick=()=>runTask("factcheck");
  $("polishBtn").onclick=()=>runTask("polish");
  $("saveBtn").onclick=saveDraft;
  $("likeBtn").onclick=()=>{learning.like++;saveAll();setStatus("Output ditanda suka.");};
  $("dislikeBtn").onclick=()=>{learning.dislike++;saveAll();setStatus("Output ditanda tak suka.");};
  ["topic","article","platform","draftStatus"].forEach(id=>$(id).addEventListener("input",renderOutput));
  document.querySelectorAll("#outputTabs button").forEach(b=>b.onclick=()=>{document.querySelectorAll("#outputTabs button").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".tab-panel").forEach(p=>p.classList.toggle("active",p.id==="tab-"+b.dataset.tab));renderOutput();});
  document.querySelector('[data-copy="article"]').onclick=()=>copyText($("article").value);
  ["searchDraft","filterCategory","filterStatus"].forEach(id=>$(id).addEventListener("input",renderLibrary));
  $("aiMode").onchange=syncByok; $("provider").onchange=syncByok;
  $("saveSettingsBtn").onclick=saveSettings;
  $("exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify(drafts,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="myartikel-drafts.json";a.click();};
  $("importFile").onchange=async e=>{const file=e.target.files[0];if(!file)return;const data=JSON.parse(await file.text());if(Array.isArray(data)){drafts=data;saveAll();renderHome();renderLibrary();alert("Draft diimport.");}};
  $("resetBtn").onclick=()=>{if(confirm("Padam semua draft dan settings dalam browser ini?")){localStorage.removeItem("myartikel_drafts");localStorage.removeItem("myartikel_settings");localStorage.removeItem("myartikel_learning");location.reload();}};
}
initChoices(); bind(); newDraft(); renderHome(); renderLibrary(); renderSettings();
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
