// FridayFind entry point: builds the filter controls, wires them to the URL hash,
// and renders. No network is used at runtime — the deals ship in deals.js.

import { DEALS, CATEGORIES, STORES, CHECKED_AT } from "./deals.js";
import { readState, writeState, render } from "./render.js";
import { checkedLabel } from "./verdict.js";

const searchInput = document.getElementById("search");
const categoryRow = document.getElementById("category-row");
const storeSelect = document.getElementById("store-filter");
const discountSelect = document.getElementById("discount-filter");
const sortSelect = document.getElementById("sort");
const statsBar = document.getElementById("stats-bar");
const totalDeals = document.getElementById("total-deals");

function buildControls() {
  const all = document.createElement("button");
  all.type = "button";
  all.dataset.cat = "All";
  all.textContent = "All";
  categoryRow.append(all);
  for (const cat of CATEGORIES) {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.cat = cat;
    b.textContent = cat;
    categoryRow.append(b);
  }
  for (const store of STORES) {
    const o = document.createElement("option");
    o.value = store;
    o.textContent = store;
    storeSelect.append(o);
  }
  totalDeals.textContent = String(DEALS.length);
  statsBar.querySelector(".checked-at").textContent =
    "All prices checked " + checkedLabel(CHECKED_AT);
}

function currentState() {
  return readState();
}

function updateFromControls() {
  const state = {
    q: searchInput.value,
    cat: categoryRow.querySelector("button.active")?.dataset.cat || "All",
    store: storeSelect.value,
    min: Number(discountSelect.value),
    sort: sortSelect.value,
  };
  writeState(state);
  render();
}

buildControls();

searchInput.addEventListener("input", updateFromControls);
storeSelect.addEventListener("change", updateFromControls);
discountSelect.addEventListener("change", updateFromControls);
sortSelect.addEventListener("change", updateFromControls);
categoryRow.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  categoryRow.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
  button.classList.add("active");
  updateFromControls();
});
window.addEventListener("hashchange", render);

render();
