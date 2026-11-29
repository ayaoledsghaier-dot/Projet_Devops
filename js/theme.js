// Theme sombre par defaut, avec un bouton pour passer en mode clair
function readTheme() {
  try { return localStorage.getItem("theme"); } catch (e) { return null; }
}

function applyTheme(isLight) {
  document.body.classList.toggle("light", isLight);
  const btn = document.getElementById("themeBtn");
  if (btn) btn.textContent = isLight ? "Mode sombre" : "Mode clair";
}

function toggleTheme() {
  const isLight = !document.body.classList.contains("light");
  try { localStorage.setItem("theme", isLight ? "light" : "dark"); } catch (e) {}
  applyTheme(isLight);
}

document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("themeBtn")) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "themeBtn";
    btn.onclick = toggleTheme;
    btn.style.cssText = "position:fixed;bottom:16px;right:16px;z-index:9000;cursor:pointer;" +
      "padding:8px 14px;border-radius:99px;border:1px solid var(--bd);" +
      "background:var(--bg);color:var(--tx);";
    document.body.appendChild(btn);
  }
  applyTheme(readTheme() === "light");
});