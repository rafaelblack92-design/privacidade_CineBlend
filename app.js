(function () {
  "use strict";

  const root = document.documentElement;
  const THEME_KEY = "cineblend-legal-theme";
  const EMAIL = "suportelinsrafa@gmail.com";

  const themeBtn = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = document.getElementById("themeLabel");

  const SUN_SVG = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
  const MOON_SVG = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  function readSavedTheme() {
    try {
      return window.localStorage.getItem(THEME_KEY);
    } catch (_) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch (_) {
      // Ignora em modo privado sem storage
    }
  }

  const savedTheme = readSavedTheme();
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  function isLightNow() {
    return root.getAttribute("data-theme") === "light";
  }

  function syncThemeButton() {
    if (!themeIcon || !themeLabel) return;
    const light = isLightNow();
    themeIcon.innerHTML = light ? MOON_SVG : SUN_SVG;
    themeLabel.textContent = light ? "Escuro" : "Claro";
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      const next = isLightNow() ? "dark" : "light";
      root.setAttribute("data-theme", next);
      saveTheme(next);
      syncThemeButton();
    });
    syncThemeButton();
  }

  /* Copiar e-mail e imprimir PDF */
  const toast = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("visible");
    }, 2500);
  }

  function fallbackCopy() {
    const area = document.createElement("textarea");
    area.value = EMAIL;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      showToast("E-mail copiado: " + EMAIL);
    } catch (_) {
      showToast("Suporte: " + EMAIL);
    }
    document.body.removeChild(area);
  }

  function copySupportEmail() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(EMAIL).then(function () {
        showToast("E-mail copiado: " + EMAIL);
      }).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  const copyTop = document.getElementById("copyEmailTop");
  const copyCard = document.getElementById("copyEmailCard");
  const printBtn = document.getElementById("printPageBtn");

  if (copyTop) copyTop.addEventListener("click", copySupportEmail);
  if (copyCard) copyCard.addEventListener("click", copySupportEmail);
  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }

  /* Progresso de leitura, Voltar ao topo e Scrollspy na sidebar + chips mobile */
  const progressBar = document.getElementById("readingProgress");
  const backToTop = document.getElementById("backToTop");
  const sections = Array.from(document.querySelectorAll("section.policy-section[id]"));
  const sideLinks = Array.from(document.querySelectorAll("#sidebarNav a"));
  const mobileLinks = Array.from(document.querySelectorAll("#mobileToc a"));
  const mobileTocScroll = document.getElementById("mobileToc");

  function setActiveSection(id) {
    sideLinks.forEach(function (link) {
      const match = link.getAttribute("href") === "#" + id;
      link.classList.toggle("active", match);
      if (match) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    mobileLinks.forEach(function (link) {
      const match = link.getAttribute("href") === "#" + id;
      link.classList.toggle("active", match);
      if (match && mobileTocScroll && mobileTocScroll.offsetParent !== null) {
        const targetLeft = link.offsetLeft - (mobileTocScroll.clientWidth - link.offsetWidth) / 2;
        mobileTocScroll.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
      }
    });
  }

  function updateOnScroll() {
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 0;

    if (progressBar) progressBar.style.width = pct.toFixed(1) + "%";
    if (backToTop) backToTop.classList.toggle("visible", scrollTop > 320);

    if (sections.length === 0) return;

    if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 16) {
      setActiveSection(sections[sections.length - 1].id);
      return;
    }

    const offset = 155;
    let currentId = sections[0].id;
    for (let i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= offset) {
        currentId = sections[i].id;
      }
    }
    setActiveSection(currentId);
  }

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  window.addEventListener("scroll", updateOnScroll, { passive: true });
  window.addEventListener("resize", updateOnScroll, { passive: true });
  updateOnScroll();
})();
