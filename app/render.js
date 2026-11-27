// Rendering for FridayFind: filters, sorting, deal cards and the same-product
// comparison. All state lives in the URL hash, so a filtered view is a real address
// you can share, reload, and screenshot.

import { DEALS, CATEGORIES, STORES } from "./deals.js";
import { discountPct, savings, dealScore, verdictFor, money, checkedLabel } from "./verdict.js";

const grid = document.getElementById("deal-grid");
const countLine = document.getElementById("count-line");
const compareBox = document.getElementById("compare-box");
const searchInput = document.getElementById("search");
const categoryRow = document.getElementById("category-row");
const storeSelect = document.getElementById("store-filter");
const discountSelect = document.getElementById("discount-filter");
const sortSelect = document.getElementById("sort");

export function readState() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  const params = new URLSearchParams(hash);
  return {
    q: params.get("q") || "",
    cat: params.get("cat") || "All",
    store: params.get("store") || "All",
    min: Number(params.get("min") || 0),
    sort: params.get("sort") || "score",
  };
}

export function writeState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat !== "All") params.set("cat", state.cat);
  if (state.store !== "All") params.set("store", state.store);
  if (state.min) params.set("min", String(state.min));
  if (state.sort !== "score") params.set("sort", state.sort);
  const next = "#/" + params.toString();
  if (window.location.hash !== next) history.replaceState(null, "", next);
}

export function filterDeals(state) {
  const q = state.q.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.cat !== "All" && d.category !== state.cat) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (discountPct(d) < state.min) return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  if (state.sort === "price-asc") list = list.slice().sort((a, b) => a.price - b.price);
  else if (state.sort === "price-desc") list = list.slice().sort((a, b) => b.price - a.price);
  else if (state.sort === "pct") list = list.slice().sort((a, b) => discountPct(b) - discountPct(a) || savings(b) - savings(a));
  else list = list.slice().sort((a, b) => dealScore(b) - dealScore(a));
  return list;
}

function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function cardHtml(deal) {
  const pct = discountPct(deal);
  const v = verdictFor(deal);
  const save = savings(deal);
  return `
  <article class="card" data-id="${esc(deal.id)}">
    <div class="card-top">
      <span class="store">${esc(deal.store)}</span>
      <span class="cat">${esc(deal.category)}</span>
      <span class="badge">-${pct}%</span>
    </div>
    <h3>${esc(deal.title)}</h3>
    <p class="prices"><span class="now">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="save">save ${money(save)}</span></p>
    <p class="verdict verdict-${v.tone}"><strong>${esc(v.label)}</strong> — ${esc(v.why)}</p>
    ${deal.note ? `<p class="note">${esc(deal.note)}</p>` : ""}
    <p class="checked">Checked ${checkedLabel(deal.checked)}<br>Source: ${esc(deal.source)}</p>
    <a class="buy" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} &rarr;</a>
  </article>`;
}

function compareHtml() {
  const group = DEALS.filter((d) => d.compare === "airpods-pro-3").sort((a, b) => a.price - b.price);
  if (group.length < 2) return "";
  const rows = group.map((d) => `
    <tr><td>${esc(d.store)}</td><td>${money(d.price)}</td><td>${money(d.was)}</td>
    <td>-${discountPct(d)}%</td><td><a href="${esc(d.url)}" target="_blank" rel="noopener">Open at ${esc(d.store)} &rarr;</a></td></tr>`).join("");
  const best = group[0];
  return `
  <h2>Same product, compared across stores</h2>
  <p>AirPods Pro 3 is on sale at more than one store, so here it is side by side.
  Right now <strong>${esc(best.store)} wins by ${money(group[group.length - 1].price - best.price)}</strong>
  — the same earbuds, the same usual price of ${money(best.was)}.</p>
  <table class="compare-table">
    <thead><tr><th>Store</th><th>Sale price</th><th>Usual price</th><th>Off</th><th>Link</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

export function render() {
  const state = readState();

  searchInput.value = state.q;
  storeSelect.value = state.store;
  discountSelect.value = String(state.min);
  sortSelect.value = state.sort;
  categoryRow.querySelectorAll("button").forEach((b) => {
    b.classList.toggle("active", b.dataset.cat === state.cat);
    b.setAttribute("aria-pressed", b.dataset.cat === state.cat ? "true" : "false");
  });

  const list = filterDeals(state);
  const totalSave = list.reduce((s, d) => s + savings(d), 0);
  countLine.textContent = list.length === DEALS.length
    ? `${DEALS.length} deals · ${STORES.length} stores · ${CATEGORIES.length} categories · ${money(totalSave)} total savings if you bought them all`
    : `${list.length} of ${DEALS.length} deals match · ${money(totalSave)} combined savings`;
  grid.innerHTML = list.length
    ? list.map(cardHtml).join("")
    : `<p class="empty">No deals match those filters. Try clearing the search or lowering the discount.</p>`;
  compareBox.innerHTML = state.cat === "All" && !state.q ? compareHtml() : "";
  compareBox.hidden = !compareBox.innerHTML;
}
