const $ = (s) => document.querySelector(s);
const queryInput = $("#query");
const budget = $("#budget");
const budgetValue = $("#budget-value");
const results = $("#results");
const sourceList = $("#source-list");
let lastSearch = "";

budget.addEventListener("input", () => budgetValue.value = budget.value + " €");
document.querySelectorAll(".tag").forEach(tag => tag.addEventListener("click", () => {
  queryInput.value = tag.dataset.query;
  queryInput.focus();
}));

function buildQuery() {
  const words = queryInput.value.trim();
  if (!words) {
    queryInput.focus();
    queryInput.placeholder = "Écris d'abord ce que tu recherches…";
    return null;
  }
  const size = $("#size").value;
  const kind = $("#kind").value;
  const max = budget.value;
  const extra = [kind, size ? "taille " + size : ""].filter(Boolean).join(" ");
  return { words: [words, extra].filter(Boolean).join(" "), max };
}

function addSource(name, detail, url) {
  const a = document.createElement("a");
  a.className = "source";
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  const info = document.createElement("span");
  const title = document.createElement("b");
  title.textContent = name;
  const sub = document.createElement("small");
  sub.textContent = detail;
  info.append(title, sub);
  const arrow = document.createElement("span");
  arrow.className = "arrow";
  arrow.textContent = "↗";
  a.append(info, arrow);
  sourceList.append(a);
}

function search() {
  const data = buildQuery();
  if (!data) return;
  lastSearch = data.words + " moins de " + data.max + " euros";
  const q = encodeURIComponent(data.words);
  const qBudget = encodeURIComponent(data.words + " under " + data.max + " EUR");
  sourceList.replaceChildren();
  addSource("1688", "Fournisseurs et articles", "https://s.1688.com/selloffer/offer_search.htm?keywords=" + q);
  addSource("Taobao", "Mode et vêtements", "https://s.taobao.com/search?q=" + q);
  addSource("Vinted", "Seconde main", "https://www.vinted.fr/catalog?search_text=" + q);
  addSource("eBay", "Annonces et vendeurs", "https://www.ebay.fr/sch/i.html?_nkw=" + q);
  addSource("Google Shopping", "Comparer plusieurs boutiques", "https://www.google.com/search?tbm=shop&q=" + qBudget);
  addSource("Recherche web", "Autres boutiques et sites", "https://www.google.com/search?q=" + qBudget);
  results.hidden = false;
  results.scrollIntoView({behavior:"smooth",block:"start"});
}
$("#search-btn").addEventListener("click", search);
queryInput.addEventListener("keydown", e => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) search();
});
$("#copy-query").addEventListener("click", async () => {
  if (!lastSearch) return;
  const btn = $("#copy-query");
  try {
    await navigator.clipboard.writeText(lastSearch);
    btn.textContent = "Copié ✓";
    setTimeout(() => btn.textContent = "Copier la recherche", 1600);
  } catch {
    btn.textContent = "Copie indisponible";
  }
});
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}
