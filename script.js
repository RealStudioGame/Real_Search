(() => {
  "use strict";
  const form = document.getElementById("searchForm");
  const input = document.getElementById("searchInput");
  const clearButton = document.getElementById("clearButton");
  const typeButtons = [...document.querySelectorAll(".type-button")];
  const historyPanel = document.getElementById("historyPanel");
  const historyList = document.getElementById("historyList");
  const emptyHistory = document.getElementById("emptyHistory");
  const STORAGE_KEY = "real_search_history_v1";
  let activeType = "web";

  const destinations = {
    web: q => `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`,
    images: q => `https://duckduckgo.com/?q=${encodeURIComponent(q)}&iax=images&ia=images`,
    videos: q => `https://duckduckgo.com/?q=${encodeURIComponent(q)}&iax=videos&ia=videos`,
    news: q => `https://duckduckgo.com/?q=${encodeURIComponent(q)}&iar=news&ia=news`
  };

  function readHistory() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(value) ? value.filter(x => typeof x === "string").slice(0, 12) : [];
    } catch { return []; }
  }

  function saveHistory(query) {
    const next = [query, ...readHistory().filter(item => item.toLowerCase() !== query.toLowerCase())].slice(0, 12);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
  }

  function renderHistory() {
    const items = readHistory();
    historyList.replaceChildren();
    emptyHistory.hidden = items.length > 0;
    for (const query of items) {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "history-item";
      const label = document.createElement("span");
      label.textContent = query;
      const hint = document.createElement("span");
      hint.textContent = "ИСКАТЬ ↗";
      row.append(label, hint);
      row.addEventListener("click", () => runSearch(query));
      historyList.append(row);
    }
  }

  function runSearch(rawQuery) {
    const query = String(rawQuery || "").trim();
    if (!query) { input.focus(); return; }
    saveHistory(query);
    window.location.href = destinations[activeType](query);
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    runSearch(input.value);
  });

  input.addEventListener("input", () => {
    clearButton.hidden = input.value.length === 0;
  });

  clearButton.addEventListener("click", () => {
    input.value = "";
    clearButton.hidden = true;
    input.focus();
  });

  typeButtons.forEach(button => {
    button.addEventListener("click", () => {
      activeType = button.dataset.type;
      typeButtons.forEach(item => {
        const selected = item === button;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      input.focus();
    });
    button.setAttribute("aria-pressed", String(button.classList.contains("active")));
  });

  document.querySelectorAll("[data-query]").forEach(button => {
    button.addEventListener("click", () => runSearch(button.dataset.query));
  });

  document.getElementById("historyToggle").addEventListener("click", () => {
    historyPanel.hidden = !historyPanel.hidden;
    if (!historyPanel.hidden) {
      renderHistory();
      historyPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });

  document.getElementById("clearHistory").addEventListener("click", () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    renderHistory();
  });

  document.getElementById("year").textContent = new Date().getFullYear();
  input.focus({ preventScroll: true });
})();
