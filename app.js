// Melron field tools: shared troubleshooting engine.
// Each tool page defines window.KB (its knowledge) and then loads this file.
{
const KB = window.KB;
const TOOLS = [["index.html","Crushers"],["motors.html","Motors, starters & VFDs"]];
// Office job log (Google Sheet web app). Empty = office sync not set up yet.
const SYNC_URL = "https://script.google.com/macros/s/AKfycby115QKI5-WdnGqJSsTY9rfOm6WDqvSFU3qx3Z3DaTBkmH5vxqL7VCleXVKfkVZsY0s/exec";
const P = KB.id;                       // storage prefix, e.g. "ct" (crusher) or "mt" (motors)
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store = {get(k,d){try{const v=localStorage.getItem(P+"_"+k);return v?JSON.parse(v):d}catch(e){return d}},
               set(k,v){try{localStorage.setItem(P+"_"+k,JSON.stringify(v));return true}catch(e){return false}}};

// ---------- page skeleton ----------
const here = location.pathname.split("/").pop() || "index.html";
document.getElementById("app").innerHTML = `
<div id="tools"><div class="wrap">${TOOLS.map(([h,n])=>`<a href="${h}" ${h===here||(here===""&&h==="index.html")?'aria-current="page"':""}>${n}</a>`).join("")}</div></div>
<div id="modebar"><div class="wrap"><div class="sw" role="group" aria-label="Mode"><button id="mGuided" aria-pressed="true">Guided</button><button id="mFull" aria-pressed="false">Full form</button></div></div></div>
<div id="calbar"><div class="wrap" id="calbarIn"></div></div>
<div id="calview"><div class="wrap" id="calIn"></div></div>
<div id="guide"><div class="wrap" id="gbody"></div></div>
<nav><div class="wrap"><a href="#unit">Job</a><a href="#readings">Readings</a><a href="#seen">What you see</a><a href="#causes">Causes <b id="navCount"></b></a><a href="#log">Job log</a></div></nav>
<section id="unit"><div class="wrap"><div class="card">
  <h2>Job</h2>
  <div class="grid">
    <label class="f">Site<input id="site" placeholder="${esc(KB.sitePh)}"></label>
    <label class="f">Equipment<input id="unitId" placeholder="${esc(KB.unitPh)}"></label>
    <label class="f">Tech<input id="tech" placeholder="Your name"></label>
  </div>
  <p class="hint" style="margin-top:12px">${esc(KB.stateLabel)}</p>
  <div class="seg" id="state"></div>
</div></div></section>
<section id="readings"><div class="wrap"><div class="card">
  <h2>Readings</h2><p class="hint">${esc(KB.readingsHint)}</p><div id="rds"></div>
</div></div></section>
<section id="seen"><div class="wrap"><div class="card">
  <h2>What you see</h2><p class="hint">Ticked from your readings and answers automatically, plus anything else you notice.</p><div id="sym"></div>
</div></div></section>
<section id="causes"><div class="wrap"><div class="card">
  <h2>Likely causes</h2><p class="hint">Work the checks top down. <b>Found it</b> confirms a cause; <b>OK</b> pushes it down.</p><div id="cz"></div>
</div></div></section>
<section id="log"><div class="wrap"><div class="card">
  <h2>Job log</h2>
  <label class="f">Notes<textarea id="notes" rows="4" placeholder="What you did, what you found, parts used"></textarea></label>
  <div id="summary"></div>
  <div class="row"><button class="primary" id="copy">Copy job report</button><button id="save">Save job on this phone</button><button id="newJob">New job</button></div>
  <p class="note" id="msg"></p>
  <div class="sync" id="syncBox"></div>
  <div id="jobs"></div>
  <p style="margin-top:14px"><button id="calOpen2">Calibration: <span id="calName2"></span></button></p>
  <p class="note" style="margin-top:18px">${esc(KB.footnote)}</p>
</div></div></section>`;

// ---------- state ----------
const newId = () => Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const blank = () => ({id:newId(),site:"",unitId:"",tech:"",state:"",vals:{},trends:{},manual:{},checks:{},notes:"",
  g:{page:0,ans:{},skip:{},done:false},started:new Date().toLocaleString()});
let S = Object.assign(blank(), store.get("draft",{}));
if(!S.g || !S.g.ans) S.g = blank().g;
if(!S.id) S.id = newId();
let PROF = store.get("profiles", null), ACTIVE = store.get("active", "");
if(!PROF){ PROF = {}; const old = store.get("settings", null); if(old){ PROF["My "+KB.calNoun] = old; ACTIVE = "My "+KB.calNoun; } store.set("profiles",PROF); store.set("active",ACTIVE); }
if(ACTIVE && !PROF[ACTIVE]) ACTIVE = "";
let SET = Object.assign({}, KB.DEF_SET, ACTIVE ? PROF[ACTIVE] : {});
const num = k => { const v = S.vals[k]; return v===""||v==null||isNaN(+v) ? null : +v; };

// helpers handed to the knowledge base
const ans = id => S.g.ans[id];
function has(id, labels){ const a = ans(id); if(a==null) return false; return (Array.isArray(a)?a:[a]).some(x=>labels.includes(x)); }
const A = (l, sym=[], extra) => Object.assign({l, sym}, extra||{});
const H = { num, has, A, DK:A("Don't know",[],{dk:true}), get S(){return S}, get SET(){return SET}, get ACTIVE(){return ACTIVE},
  rng: () => ACTIVE ? `Normal on ${ACTIVE}:` : "Typical normal:", on: () => ACTIVE ? `On ${ACTIVE}:` : "Typical:" };
const {Q, PAGES, ORDER} = KB.guided(H);
const SYM = KB.SYM, CAUSES = KB.CAUSES, READS = KB.READS, TRENDS = KB.TRENDS || [];

function guidedSym(){
  const out = new Set();
  for(const [id,a] of Object.entries(S.g.ans)){
    const q = Q[id]; if(!q || (q.show && !q.show())) continue;
    for(const l of (Array.isArray(a)?a:[a])){ const o = q.o.find(x=>x.l===l); if(o) o.sym.forEach(k=>out.add(k)); }
  }
  return out;
}
const derived = () => KB.derived(H);
function present(){ const s = derived(); for(const [k,v] of Object.entries(S.manual)) if(v) s.add(k); for(const k of guidedSym()) s.add(k); return s; }
function rank(){
  const Pr = present(), out=[];
  for(const c of CAUSES){
    const tot = Object.values(c.s).reduce((a,b)=>a+b,0);
    const hit = Object.entries(c.s).reduce((a,[k,w])=>a+(Pr.has(k)?w:0),0);
    if(!hit) continue;
    const neg = Object.entries(c.a||{}).reduce((a,[k,w])=>a+(Pr.has(k)?w:0),0);
    let score = Math.max(0,(hit-neg)/tot);
    const ck = S.checks[c.k]||{}, res = Object.values(ck);
    const found = res.includes("bad"), oks = res.filter(r=>r==="ok").length;
    if(found) score = 1; else score *= Math.pow(0.55, oks);
    if(score<=0.02 && !oks) continue;
    out.push({c,score,found,ruled:!found && oks===c.c.length,P:Pr});
  }
  return out.sort((a,b)=>(b.found-a.found)||(b.score-a.score));
}

// ---------- full form ----------
function chip(k){
  const v = num(k); if(v==null) return "";
  const lim = KB.limits(SET)[k]; if(!lim) return "";
  if(v<lim[0]) return '<span class="chip lo">Low</span>';
  if(v>lim[1]) return '<span class="chip hi">High</span>';
  return '<span class="chip ok">Normal</span>';
}
function drawState(){ $("state").innerHTML = KB.states.map(([k,l])=>`<button data-st="${k}" aria-pressed="${S.state===k}">${l}</button>`).join(""); }
function drawReads(){
  $("rds").innerHTML = READS.map(r=>`<div class="rd" data-k="${r.k}">
    <div><span class="n">${esc(r.n)}</span><span class="u">${esc(r.u)}</span><span class="cp">${chip(r.k)}</span></div>
    <input id="v_${r.k}" type="number" inputmode="decimal" step="any" aria-label="${esc(r.n)} in ${esc(r.u)}" value="${esc(S.vals[r.k]??"")}">
    ${r.tr?`<select id="t_${r.k}" aria-label="${esc(r.n)} trend">${TRENDS.filter(([v])=>v!=="spike"||r.spike).map(([v,l])=>`<option value="${v}" ${S.trends[r.k]===v?"selected":""}>${l}</option>`).join("")}</select>`:"<span></span>"}
  </div>`).join("");
}
function refreshChips(){ document.querySelectorAll(".rd").forEach(d=>d.querySelector(".cp").innerHTML=chip(d.dataset.k)); }
function drawSym(){
  const D = derived(), G = guidedSym();
  $("sym").innerHTML = Object.entries(KB.GROUPS).map(([g,gl])=>{
    const items = Object.entries(SYM).filter(([,v])=>v[1]===g);
    return `<h3>${esc(gl)}</h3>` + items.map(([k,[l]])=>{
      const auto = D.has(k) || G.has(k);
      return `<label class="ck"><input type="checkbox" data-s="${k}" ${auto||S.manual[k]?"checked":""} ${auto?"disabled":""}><span>${esc(l)}${auto?`<small>From your ${D.has(k)?"readings":"answers"}</small>`:""}</span></label>`;
    }).join("");
  }).join("");
}
function drawCauses(){
  const R = rank();
  $("navCount").textContent = R.length ? R.length : "";
  if(!R.length){ $("cz").innerHTML = '<div class="empty">Enter readings or tick what you see, and the likely causes show here.</div>'; return; }
  $("cz").innerHTML = R.map((r,i)=>{
    const c=r.c, ck=S.checks[c.k]||{};
    const yes = Object.keys(c.s).filter(k=>r.P.has(k)), no = Object.keys(c.s).filter(k=>!r.P.has(k));
    return `<div class="cz ${r.found?"done":i===0?"top":""} ${r.ruled?"ruled":""}">
      <h3><span>${r.found?"Found: ":""}${esc(c.n)}</span><span class="pct">${Math.round(r.score*100)}%</span></h3>
      <div class="bar"><i style="width:${Math.round(r.score*100)}%"></i></div>
      <div class="ev">${yes.map(k=>`<span class="y">${esc(SYM[k][0])}</span>`).join("")}${no.map(k=>`<span title="would also fit">${esc(SYM[k][0])}?</span>`).join("")}</div>
      ${c.c.map((t,j)=>`<div class="chk ${ck[j]==="ok"?"okd":""}"><span class="t">${esc(t)}</span><span class="bt">
        <button class="ok" data-c="${c.k}" data-j="${j}" data-r="ok" aria-pressed="${ck[j]==="ok"}">OK</button>
        <button class="bad" data-c="${c.k}" data-j="${j}" data-r="bad" aria-pressed="${ck[j]==="bad"}">Found it</button></span></div>`).join("")}
    </div>`;
  }).join("");
}
function summary(){
  const R = rank(), Pr = present(), L=[];
  L.push(KB.report);
  L.push(`Site: ${S.site||"-"}   Equipment: ${S.unitId||"-"}   Tech: ${S.tech||"-"}`);
  L.push(`Started: ${S.started}${S.state?"   State: "+S.state:""}`);
  L.push(`Calibration: ${ACTIVE || "typical ranges (not calibrated)"}`);
  const rv = READS.filter(r=>num(r.k)!=null||S.trends[r.k]);
  if(rv.length){ L.push("","Readings:"); rv.forEach(r=>L.push(`  ${r.n}: ${num(r.k)??"-"} ${r.u}${S.trends[r.k]?" ("+TRENDS.find(t=>t[0]===S.trends[r.k])[1].toLowerCase()+")":""}`)); }
  if(Pr.size){ L.push("","Seen:"); [...Pr].forEach(k=>L.push("  - "+SYM[k][0])); }
  if(R.length){ L.push("","Likely causes:"); R.slice(0,4).forEach(r=>{
    L.push(`  ${Math.round(r.score*100)}%  ${r.found?"FOUND: ":""}${r.c.n}`);
    const ck=S.checks[r.c.k]||{}; r.c.c.forEach((t,j)=>{ if(ck[j]) L.push(`        [${ck[j]==="ok"?"OK":"FOUND"}] ${t}`); });
  }); }
  if(S.notes.trim()) L.push("","Notes:",S.notes.trim());
  return L.join("\n");
}
function drawSummary(){ $("summary").textContent = summary(); }
function drawJobs(){
  const J = store.get("jobs",[]);
  $("jobs").innerHTML = J.length ? "<h3>Saved on this phone</h3>" + J.map((j,i)=>`<div class="job"><span>${esc(j.site||"No site")} · ${esc(j.unitId||"?")} · ${esc(j.started)}</span><span class="row"><button data-open="${i}">Open</button><button data-del="${i}">Delete</button></span></div>`).join("") : "";
}
function persist(){ store.set("draft",S); }
function update(full){ if(full){ drawState(); drawReads(); } refreshChips(); drawSym(); drawCauses(); drawSummary(); persist(); }
function loadFields(){ ["site","unitId","tech","notes"].forEach(k=>$(k).value=S[k]||""); }
function copyReport(msgEl){
  navigator.clipboard.writeText(summary()).then(()=>msgEl.textContent="Copied. Paste it into a text or email.",()=>{
    const r=document.createRange(); r.selectNodeContents($("summary")); const sel=getSelection(); sel.removeAllRanges(); sel.addRange(r);
    msgEl.textContent="Copy is blocked here: use Full form › Job log and your phone's Copy.";
  });
}
function saveJob(){
  const J = store.get("jobs",[]); const i = J.findIndex(j=>j.started===S.started);
  if(i>=0) J[i]=S; else J.unshift(S);
  const ok = store.set("jobs",J.slice(0,30)); drawJobs();
  enqueue(); flush();
  if(!ok) return "This browser won't save locally. Copy the report instead.";
  return SYNC_URL ? (crew() ? "Saved. Sending to the office…" : "Saved on this phone. Add the crew code below to send jobs to the office.") : "Saved on this phone.";
}
function newJob(){ const keep={site:S.site,tech:S.tech,mode:S.mode}; S = Object.assign(blank(), keep); loadFields(); update(true); }

// ---------- office sync ----------
const gget = (k,d) => { try{ const v = localStorage.getItem("mft_"+k); return v ? JSON.parse(v) : d; }catch(e){ return d; } };
const gset = (k,v) => { try{ localStorage.setItem("mft_"+k, JSON.stringify(v)); }catch(e){} };
const crew = () => gget("crew","");
let syncState = {busy:false, err:""};
function payload(){
  const R = rank(), f = R.find(r=>r.found), top = f || R[0];
  const checks = [];
  for(const r of R) { const ck = S.checks[r.c.k]||{}; r.c.c.forEach((t,j)=>{ if(ck[j]) checks.push(`${ck[j]==="ok"?"OK":"FOUND"}: ${t}`); }); }
  return {id:S.id, tool:KB.tool, saved:new Date().toISOString(), site:S.site, equipment:S.unitId, tech:S.tech, state:S.state,
    found:!!f, cause: top ? top.c.n : "", score: top ? Math.round(top.score*100) : "", checks:checks.join("; "),
    notes:S.notes, calibration: ACTIVE || "typical", report: summary()};
}
function enqueue(){ if(!SYNC_URL) return; const q = gget("outbox",[]).filter(j=>j.id!==S.id); q.push(payload()); gset("outbox", q); drawSync(); }
async function flush(){
  const q = gget("outbox",[]);
  if(!SYNC_URL || !crew() || !q.length || syncState.busy){ drawSync(); return; }
  syncState.busy = true; drawSync();
  try{
    const r = await fetch(SYNC_URL, {method:"POST", body: JSON.stringify({code:crew(), jobs:q})});
    const d = await r.json();
    if(d.ok){ const done = new Set(d.saved||[]); gset("outbox", gget("outbox",[]).filter(j=>!done.has(j.id))); gset("last", new Date().toLocaleString()); syncState.err = ""; }
    else syncState.err = d.error==="wrong crew code" ? "The office didn't accept that crew code." : "The office sheet refused the job.";
  }catch(e){ syncState.err = navigator.onLine===false ? "" : "Couldn't reach the office sheet; will retry."; }
  syncState.busy = false; drawSync();
}
function drawSync(){
  const box = $("syncBox"); if(!box) return;
  if(!SYNC_URL){ box.innerHTML = ""; return; }
  const q = gget("outbox",[]).length, last = gget("last","");
  const status = syncState.busy ? "Sending to the office…"
    : syncState.err ? syncState.err
    : !crew() ? "Not connected to the office yet."
    : q ? `${q} job${q>1?"s":""} waiting for signal.`
    : last ? `All jobs sent to the office. Last sent ${last}.` : "Connected to the office.";
  box.innerHTML = `<h3>Office job log</h3><p class="note" id="syncStat">${esc(status)}</p>
    ${crew() ? `<button class="linkbtn" id="crewForget">Change crew code</button>`
      : `<div class="row"><input id="crewIn" placeholder="Crew code" autocomplete="off" style="flex:1"><button id="crewSave">Connect</button></div>`}`;
  const g = $("gSync"); if(g) g.textContent = status;
}
async function connect(code){
  if(!code) return;
  $("syncStat").textContent = "Checking the code…";
  try{
    const d = await (await fetch(SYNC_URL, {method:"POST", body: JSON.stringify({code, ping:true})})).json();
    if(d.ok){ gset("crew", code); syncState.err = ""; drawSync(); flush(); }
    else { $("syncStat").textContent = "That crew code didn't work. Check it with the office."; }
  }catch(e){ $("syncStat").textContent = "No connection right now. Try again with signal."; }
}
addEventListener("online", flush);
setInterval(()=>{ if(gget("outbox",[]).length) flush(); }, 60000);

// ---------- guided ----------
function plan(){
  const gos = [].concat(ans(KB.route)||[]).map(l=>Q[KB.route].o.find(o=>o.l===l)?.go).filter(Boolean);
  const pick = gos.includes("all") || !gos.length ? ORDER.all : [...new Set(gos.flatMap(g=>ORDER[g]))];
  return ["start", ...pick.filter(p=>p!=="start" && (!PAGES[p].show || PAGES[p].show()))];
}
function clearCut(){ const R = rank(); return R.length>0 && R[0].score>=0.75 && (R.length<2 || R[0].score-R[1].score>=0.3); }
function nextCheck(r){ const ck = S.checks[r.c.k]||{}, sk = S.g.skip[r.c.k]||[]; return r.c.c.findIndex((t,j)=>!ck[j] && !sk.includes(j)); }
function gauge(p){
  const a = Math.PI*(1-p), x = 70+54*Math.cos(a), y = 70-54*Math.sin(a), L = Math.PI*58;
  return `<svg class="gauge" viewBox="0 0 140 108" aria-label="${Math.round(p*100)} percent">
    <path d="M12 70a58 58 0 0 1 116 0" fill="none" stroke="var(--soft)" stroke-width="14"/>
    <path d="M12 70a58 58 0 0 1 116 0" fill="none" stroke="${p>=0.99?"var(--gold)":"var(--alarm)"}" stroke-width="14" stroke-dasharray="${(L*p).toFixed(1)} ${L.toFixed(1)}"/>
    <line x1="70" y1="70" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>
    <circle cx="70" cy="70" r="7" fill="var(--ink)"/>
    <text class="v" x="70" y="104" text-anchor="middle">${Math.round(p*100)}%</text></svg>`;
}
const gb = () => $("gbody");
function drawGuide(){
  if(S.g.done) return drawResult();
  const pages = plan(), pi = Math.min(S.g.page, pages.length-1), Pg = PAGES[pages[pi]];
  const qs = Pg.q.filter(id=>!Q[id].show || Q[id].show());
  gb().innerHTML = `<p class="gstep">${pi?`Step ${pi+1} of ${pages.length}`:"About a minute, tap answers only"}</p>
    <div class="gprog"><i style="width:${Math.round(100*(pi+0.5)/pages.length)}%"></i></div>
    <h2>${esc(Pg.t)}</h2>
    ${qs.map(id=>{ const q=Q[id], a=ans(id), sel=l=>Array.isArray(a)?a.includes(l):a===l;
      return `<div class="q"><p class="qt">${esc(q.t)}</p>${q.h?`<p class="qh">${esc(q.h)}</p>`:""}${q.hf?`<p class="qh range">${esc(q.hf())}</p>`:""}<div class="opts">${q.o.map(o=>
        `<button class="${o.dk?"dk":""}" data-q="${id}" data-l="${esc(o.l)}" aria-pressed="${sel(o.l)}">${esc(o.l)}</button>`).join("")}</div></div>`; }).join("")}
    <div class="gnav">${pi?'<button id="gBack">Back</button>':""}<button class="go" id="gNext">${pi===pages.length-1?"Show causes":"Next"}</button></div>
    <p style="margin-top:14px"><button class="linkbtn" id="gSkip">Skip to the causes</button></p>`;
}
function drawResult(){
  const R = rank();
  if(!R.length){
    gb().innerHTML = `<h2>Not enough to go on</h2><p class="hint">Nothing you picked points to a known cause yet. Answer more questions, or use the full form to enter readings.</p>
      <div class="gnav"><button id="gMore">Answer more questions</button><button class="go" data-mode="full">Full form</button></div>`;
    return;
  }
  const found = R.find(r=>r.found);
  if(found){
    gb().innerHTML = `<div class="verdict">${gauge(1)}<div><p class="gstep">Found it</p><h2>${esc(found.c.n)}</h2></div></div>
      <p class="hint">Fill in the job, write down what you did, then copy the report for the office.</p>
      <div class="grid" style="margin-bottom:10px">
        <label class="f">Site<input id="gSite" placeholder="${esc(KB.sitePh)}" value="${esc(S.site)}"></label>
        <label class="f">Equipment<input id="gUnit" placeholder="${esc(KB.unitPh)}" value="${esc(S.unitId)}"></label>
        <label class="f">Tech<input id="gTech" placeholder="Your name" value="${esc(S.tech)}"></label>
      </div>
      <label class="f">Notes<textarea id="gNotes" rows="4" placeholder="What you found, what you did, parts used">${esc(S.notes)}</textarea></label>
      <div class="gnav"><button class="go" id="gCopy">Copy job report</button><button id="gSave">Save job</button></div>
      <p class="note" id="gMsg"></p>${SYNC_URL?'<p class="note" id="gSync"></p>':""}
      <p><button class="linkbtn" id="gUndo">Not it after all</button> &nbsp; <button class="linkbtn" id="gNew">Start a new job</button></p>`;
    return;
  }
  const top = R.find(r=>nextCheck(r)>=0) || R[0], j = nextCheck(top);
  const yes = Object.keys(top.c.s).filter(k=>top.P.has(k));
  const more = S.g.page < plan().length-1;
  gb().innerHTML = `<div class="verdict">${gauge(top.score)}<div><p class="gstep">Most likely</p><h2>${esc(top.c.n)}</h2></div></div>
    <div class="ev">${yes.map(k=>`<span class="y">${esc(SYM[k][0])}</span>`).join("")}</div>
    ${j>=0?`<div class="tag"><p class="gstep">Check ${j+1} of ${top.c.c.length}</p><p class="ct">${esc(top.c.c[j])}</p>
      <div class="opts"><button data-gc="${top.c.k}" data-j="${j}" data-r="ok">Checked, it's fine</button><button class="bad" data-gc="${top.c.k}" data-j="${j}" data-r="bad">Found the fault</button><button class="dk" data-gs="${top.c.k}" data-j="${j}">Can't check now</button></div></div>`
      :`<p class="hint">You've been through every check for this one.</p>`}
    ${R.length>1?`<div class="others"><p class="gstep">Other possibilities</p>${R.filter(r=>r!==top).slice(0,4).map(r=>`<div class="o"><span>${esc(r.c.n)}</span><span>${Math.round(r.score*100)}%</span><i><b style="width:${Math.round(r.score*100)}%"></b></i></div>`).join("")}</div>`:""}
    <div class="gnav">${more?'<button id="gMore">Answer more questions</button>':'<button id="gRestart">Start over</button>'}<button data-mode="full">Full form</button></div>`;
}
function setMode(m){
  S.mode = m; document.body.classList.toggle("guided", m!=="full");
  $("mGuided").setAttribute("aria-pressed", m!=="full"); $("mFull").setAttribute("aria-pressed", m==="full");
  if(m==="full") update(true); else drawGuide();
  persist(); scrollTo(0,0);
}

// ---------- calibration ----------
let calDraft = null, calReturn = "guided";
function drawCalbar(){
  const names = Object.keys(PROF);
  $("calbar").className = ACTIVE ? "" : "un";
  $("calbarIn").innerHTML = ACTIVE
    ? `<span class="lab">Calibrated for</span><select id="profSel" aria-label="Profile">${names.map(n=>`<option ${n===ACTIVE?"selected":""}>${esc(n)}</option>`).join("")}<option value="">Typical ranges</option></select><button id="calOpen">Edit</button>`
    : `<span>Not calibrated: using typical ranges.</span><button id="calOpen">Calibrate (2 min)</button>${names.length?`<select id="profSel" aria-label="Profile"><option value="" selected>or pick a ${esc(KB.calNoun)}</option>${names.map(n=>`<option>${esc(n)}</option>`).join("")}</select>`:""}`;
  $("calName2").textContent = ACTIVE || "typical ranges (tap to calibrate)";
}
function useProfile(name){
  ACTIVE = name && PROF[name] ? name : "";
  SET = Object.assign({}, KB.DEF_SET, ACTIVE ? PROF[ACTIVE] : {});
  store.set("active", ACTIVE); drawCalbar(); update(); if(S.mode!=="full") drawGuide();
}
function openCal(){ calReturn = S.mode==="full"?"full":"guided"; calDraft = {name:ACTIVE||"", vals:Object.assign({},SET)}; document.body.classList.add("cal"); drawCal(); scrollTo(0,0); }
function closeCal(){ calDraft = null; document.body.classList.remove("cal"); setMode(calReturn); }
function drawCal(){
  const names = Object.keys(PROF);
  $("calIn").innerHTML = `<h2>${esc(KB.calTitle)}</h2><p class="hint">${esc(KB.calIntro)}</p>
    <label class="f">Name<input id="calNameIn" placeholder="${esc(KB.calNamePh)}" value="${esc(calDraft.name)}"></label>
    ${KB.CAL.map(([k,l,u,w])=>`<div class="cf"><div class="cl">${esc(l)}</div><div class="cw">${esc(w)}</div>
      <div class="ci"><input id="cal_${k}" type="number" inputmode="decimal" step="any" value="${calDraft.vals[k]}"><span>${esc(u)}</span></div></div>`).join("")}
    <div class="gnav"><button id="calCancel">Cancel</button><button class="go" id="calSave">Save calibration</button></div>
    <p class="note" id="calMsg"></p>
    ${names.length?`<h3>Saved</h3>${names.map(n=>`<div class="prof"><span>${esc(n)}${n===ACTIVE?" (in use)":""}</span><span class="row"><button data-puse="${esc(n)}">Use</button><button data-pdel="${esc(n)}">Delete</button></span></div>`).join("")}`:""}
    <p style="margin-top:12px"><button class="linkbtn" id="calTypical">Use typical ranges instead</button></p>`;
}

// ---------- events ----------
document.addEventListener("input", e=>{
  const id = e.target.id||"";
  if(["site","unitId","tech","notes"].includes(id)){ S[id]=e.target.value; drawSummary(); persist(); return; }
  if(id.startsWith("v_")){ S.vals[id.slice(2)] = e.target.value; update(); return; }
  if(id==="gNotes"){ S.notes = e.target.value; $("notes").value = S.notes; persist(); return; }
  const gmap = {gSite:"site", gUnit:"unitId", gTech:"tech"};
  if(gmap[id]){ S[gmap[id]] = e.target.value; $(gmap[id]).value = e.target.value; drawSummary(); persist(); return; }
  if(calDraft){ if(id==="calNameIn") calDraft.name = e.target.value; else if(id.startsWith("cal_")) calDraft.vals[id.slice(4)] = e.target.value; }
});
document.addEventListener("change", e=>{
  const id = e.target.id||"";
  if(id.startsWith("t_")){ S.trends[id.slice(2)] = e.target.value; update(); return; }
  if(id==="profSel"){ useProfile(e.target.value); return; }
  if(e.target.dataset.s){ S.manual[e.target.dataset.s] = e.target.checked; update(); }
});
document.addEventListener("click", e=>{
  const b = e.target.closest("button"); if(!b) return;
  const d = b.dataset, go = () => { persist(); drawGuide(); scrollTo(0,0); };
  if(b.id==="mGuided") return setMode("guided");
  if(b.id==="mFull" || d.mode==="full") return setMode("full");
  if(d.q){
    const q = Q[d.q], l = d.l, o = q.o.find(x=>x.l===l);
    if(q.multi){
      let a = [].concat(ans(d.q)||[]);
      if(o.none) a = a.includes(l)?[]:[l];
      else { a = a.filter(x=>!q.o.find(y=>y.l===x)?.none); a = a.includes(l)?a.filter(x=>x!==l):[...a,l]; }
      S.g.ans[d.q] = a;
    } else S.g.ans[d.q] = ans(d.q)===l ? undefined : l;
    if(o.state) S.state = ans(d.q) ? o.state : "";
    persist(); drawGuide(); return;
  }
  if(b.id==="gNext"){ const pages = plan(); if((S.g.page>0 && clearCut()) || S.g.page>=pages.length-1) S.g.done = true; else S.g.page++; return go(); }
  if(b.id==="gBack"){ S.g.page = Math.max(0,S.g.page-1); return go(); }
  if(b.id==="gSkip"){ S.g.done = true; return go(); }
  if(b.id==="gMore"){ S.g.done = false; S.g.page = Math.min(S.g.page+1, plan().length-1); return go(); }
  if(d.gc){ (S.checks[d.gc] ||= {})[d.j] = d.r; return go(); }
  if(d.gs){ (S.g.skip[d.gs] ||= []).push(+d.j); persist(); drawGuide(); return; }
  if(b.id==="gUndo"){ for(const ck of Object.values(S.checks)) for(const j in ck) if(ck[j]==="bad") delete ck[j]; persist(); drawGuide(); return; }
  if(b.id==="gCopy") return copyReport($("gMsg"));
  if(b.id==="gSave"){ $("gMsg").textContent = saveJob(); drawSync(); return; }
  if(b.id==="gNew" || b.id==="gRestart"){ newJob(); return go(); }
  if(d.st){ S.state = S.state===d.st ? "" : d.st; update(true); return; }
  if(d.c){ const ck = S.checks[d.c] ||= {}; if(ck[d.j]===d.r) delete ck[d.j]; else ck[d.j]=d.r; update(); return; }
  if(b.id==="copy") return copyReport($("msg"));
  if(b.id==="save"){ $("msg").textContent = saveJob(); return; }
  if(b.id==="newJob"){ newJob(); $("msg").textContent="New job started."; location.hash="#readings"; return; }
  if(d.open!=null){ S = Object.assign(blank(), store.get("jobs",[])[+d.open]); if(!S.g||!S.g.ans) S.g = blank().g; loadFields(); update(true); $("msg").textContent="Job opened."; return; }
  if(d.del!=null){ const J = store.get("jobs",[]); J.splice(+d.del,1); store.set("jobs",J); drawJobs(); return; }
  if(b.id==="crewSave") return connect(($("crewIn").value||"").trim());
  if(b.id==="crewForget"){ gset("crew",""); drawSync(); return; }
  if(b.id==="calOpen" || b.id==="calOpen2") return openCal();
  if(b.id==="calCancel") return closeCal();
  if(b.id==="calTypical"){ useProfile(""); return closeCal(); }
  if(b.id==="calSave"){
    const name = (calDraft.name||"").trim();
    if(!name){ $("calMsg").textContent = `Give it a name, like ${KB.calNamePh.replace(/^e\.g\. /,"")}.`; $("calNameIn").focus(); return; }
    const v = {}; for(const [k] of KB.CAL){ const n = parseFloat(calDraft.vals[k]); v[k] = isNaN(n) ? KB.DEF_SET[k] : n; }
    PROF[name] = v; store.set("profiles",PROF); useProfile(name); return closeCal();
  }
  if(d.puse!=null){ useProfile(d.puse); return closeCal(); }
  if(d.pdel!=null){ delete PROF[d.pdel]; store.set("profiles",PROF); if(ACTIVE===d.pdel) useProfile(""); else drawCalbar(); drawCal(); return; }
});

// ---------- boot ----------
loadFields(); drawJobs(); update(true); drawCalbar(); setMode(S.mode||"guided"); drawSync(); flush();
if("serviceWorker" in navigator && (location.protocol==="https:"||location.hostname==="localhost")){
  navigator.serviceWorker.register("sw.js").then(()=>{ const o=$("offline"); if(o){ o.textContent="Ready to work offline"; o.classList.add("ready"); } }).catch(()=>{});
}
window.__tool = {rank, present, get S(){return S}, plan};
}
