// js/theme.js - Marche sur TOUTES les pages, sans toucher à layout()

function toggleTheme() {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem("theme", isDark ? "dark" : "light");
  updateThemeBtn(isDark);
}

function updateThemeBtn(isDark) {
  const btn = document.getElementById("themeBtn");
  if (!btn) return;
  btn.innerHTML = isDark ? "☀️ Mode Clair" : "🌙 Mode Sombre";
  btn.style.background = isDark ? "#333" : "#fff";
  btn.style.color = isDark ? "#fff" : "#111";
}

// Quand la page se charge, on crée le bouton automatiquement
document.addEventListener("DOMContentLoaded", () => {
  // 1. On applique le mode que l'utilisateur avait choisi avant
  const saved = localStorage.getItem("theme");
  const isDark = saved === "dark";
  if (isDark) document.body.classList.add("dark");

  // 2. Si le bouton n'existe pas déjà, on le crée tout seul en haut à droite
  if (!document.getElementById("themeBtn")) {
    const btn = document.createElement("button");
    btn.id = "themeBtn";
    btn.onclick = toggleTheme;
    btn.style.cssText = "position:fixed; top:12px; right:16px; z-index:9999; cursor:pointer; border:1px solid #ddd; border-radius:99px; padding:6px 12px;";
    document.body.appendChild(btn);
  }
  updateThemeBtn(isDark);
});