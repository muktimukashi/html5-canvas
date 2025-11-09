/* assets/solusi.js
   Menampilkan solusi challenge yang sesuai dengan index di localStorage
*/
function escapeHTML(str){
  return String(str).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}

async function loadSolution(){
  try{
    const res = await fetch("data/data.json");
    const data = await res.json();
    const current = parseInt(localStorage.getItem("gd-current")) || 0;
    const c = data.challenges[current];
    const container = document.getElementById("solution-container");
    if (!c) {
      container.innerHTML = "<p>Tidak ada solusi ditemukan.</p>";
      return;
    }
    container.innerHTML = `<h2>${c.title}</h2>
      <p>${c.desc}</p>
      <pre><code>${escapeHTML(c.solution)}</code></pre>
      <button class="back-btn" id="backBtnLocal">⬅️ Kembali ke Course</button>`;
    document.getElementById("backBtnLocal").addEventListener("click", ()=> location.href = "index.html");
  } catch(e) {
    console.error(e);
    document.getElementById("solution-container").innerText = "Gagal memuat solusi.";
  }
}

/* theme + back button on page header */
function initThemeSol(){
  const tgl = document.getElementById("themeToggle");
  const saved = localStorage.getItem("gd-theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  if (saved === "dark" || (!saved && prefersDark)) {
    document.body.classList.add("dark");
    if (tgl) tgl.textContent = "☀️";
  } else if (tgl) tgl.textContent = "🌙";
  if (tgl) tgl.addEventListener("click", ()=>{
    const isDark = document.body.classList.toggle("dark");
    tgl.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem("gd-theme", isDark ? "dark" : "light");
  });
}

/* attach header back button */
window.addEventListener("load", ()=>{
  initThemeSol();
  loadSolution();
  const back = document.getElementById("backBtn");
  if (back) back.addEventListener("click", ()=> location.href = "index.html");
});
