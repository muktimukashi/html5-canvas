/* assets/app.js
   Core logic: load data.json, render materi, challenge editor, run, check, progress, theme.
*/

let data = null;
let current = parseInt(localStorage.getItem("gd-current")) || 0;
let progress = parseInt(localStorage.getItem("gd-progress")) || 1; // progress: how many materi unlocked (1-based)

const elems = {
  materiContainer: () => document.getElementById("materi-container"),
  title: () => document.getElementById("challenge-title"),
  desc: () => document.getElementById("challenge-desc"),
  code: () => document.getElementById("code"),
  output: () => document.getElementById("output"),
  message: () => document.getElementById("message"),
  runBtn: () => document.getElementById("runBtn"),
  checkBtn: () => document.getElementById("checkBtn"),
  nextBtn: () => document.getElementById("nextBtn"),
  resetBtn: () => document.getElementById("resetBtn"),
  themeToggle: () => document.getElementById("themeToggle"),
  goSolution: () => document.getElementById("goSolution")
};

async function loadData(){
  try{
    const res = await fetch("data/data.json");
    data = await res.json();
    if (!data) throw new Error("data.json kosong");
    // clamp
    if (current >= data.challenges.length) current = data.challenges.length - 1;
    if (progress < 1) progress = 1;
    renderMateriList();
    loadChallenge(current);
  } catch(err){
    console.error("Gagal load data:", err);
    elems.message().innerText = "Gagal memuat data. Cek console.";
  }
}

function renderMateriList(){
  const c = elems.materiContainer();
  c.innerHTML = "";
  data.materi.forEach((m, i) => {
    // show materi that is unlocked (i < progress)
    if (i < progress){
      const details = document.createElement("details");
      details.open = true;
      details.innerHTML = `<summary>${m.judul}</summary><div class="materi-content">${(Array.isArray(m.isi)?m.isi.join(""):m.isi)}<p><strong>Referensi:</strong> ${ (m.referensi||[]).map(r=>`<a href="${r.url}" target="_blank">${r.nama}</a>`).join(", ") }</p></div>`;
      c.appendChild(details);
    }
  });
}

function loadChallenge(idx){
  current = idx;
  localStorage.setItem("gd-current", current);
  const ch = data.challenges[current];
  elems.title().innerText = ch.title;
  elems.desc().innerText = ch.desc;
  // load saved code
  const saved = localStorage.getItem("gd-code-" + current);
  elems.code().value = saved || (ch.starter || "");
  elems.output().srcdoc = "";
  elems.message().innerText = "";
  elems.nextBtn().disabled = true;
}

function runCode(){
  const code = elems.code().value;
  elems.output().srcdoc = code;
  localStorage.setItem("gd-code-" + current, code);
  elems.message().innerText = "▶️ Kode dijalankan (iframe).";
}

function checkCode(){
  const ch = data.challenges[current];
  const code = elems.code().value;
  const msg = elems.message();
  msg.innerText = "⏳ Mengevaluasi...";
  // get id keywords from solution
  const ids = (ch.solution.match(/id=['"]([^'"]+)['"]/g) || []).map(s => s.replace(/id=|['"]/g,"").replace(/=/g,""));
  // check that all ids appear in user code
  const ok = ids.every(id => code.includes(`id="${id}"`) || code.includes(`id='${id}'`) || code.includes(`#${id}`) || code.includes(`getElementById('${id}')`) || code.includes(`getElementById("${id}")`));
  // fallback: check some keywords
  const fallback = ["addEventListener","localStorage","requestAnimationFrame","arc(","fillRect","getContext"];
  const hasKeyword = fallback.some(k => code.includes(k));
  if (ok || hasKeyword){
    msg.innerHTML = "✅ Benar! Materi berikutnya terbuka.";
    // unlock next materi and allow next challenge
    progress = Math.max(progress, current + 2); // progress = number of unlocked materi
    localStorage.setItem("gd-progress", progress);
    renderMateriList();
    elems.nextBtn().disabled = false;
  } else {
    msg.innerHTML = "❌ Belum benar — cek lagi kodenya. (Pastikan elemen / fungsi penting ada)";
  }
}

function nextChallenge(){
  if (elems.nextBtn().disabled) return alert("Selesaikan challenge ini dulu (cek jawaban).");
  if (current < data.challenges.length - 1){
    current++;
    loadChallenge(current);
  } else {
    alert("🎉 Semua challenge selesai!");
  }
}

function resetProgress(){
  if (!confirm("Reset semua progress dan kode?")) return;
  localStorage.removeItem("gd-progress");
  localStorage.removeItem("gd-current");
  // remove per-challenge saved codes
  Object.keys(localStorage).forEach(k => { if(k.startsWith("gd-code-")) localStorage.removeItem(k); });
  progress = 1; current = 0;
  renderMateriList();
  loadChallenge(0);
  alert("✅ Progress direset.");
}

/* theme toggle */
function initTheme(){
  const tgl = elems.themeToggle();
  const saved = localStorage.getItem("gd-theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  if (saved === "dark" || (!saved && prefersDark)) {
    document.body.classList.add("dark");
    tgl.textContent = "☀️";
  } else tgl.textContent = "🌙";
  tgl.addEventListener("click", ()=>{
    const isDark = document.body.classList.toggle("dark");
    tgl.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem("gd-theme", isDark ? "dark" : "light");
  });
}

/* go to solusi page */
function goToSol(){
  window.location.href = "solusi.html";
}

/* attach events */
function initEvents(){
  elems.runBtn().addEventListener("click", runCode);
  elems.checkBtn().addEventListener("click", checkCode);
  elems.nextBtn().addEventListener("click", nextChallenge);
  elems.resetBtn().addEventListener("click", resetProgress);
  elems.goSolution().addEventListener("click", goToSol);
}

/* init */
window.addEventListener("load", ()=>{
  initTheme();
  initEvents();
  loadData();
});
