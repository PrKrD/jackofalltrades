const state = {
  patch: "live",
  includeExperimental: false,
  selectedIds: new Set(),
  supportStage: 3865
};

const els = Object.fromEntries([
  "dataPatch", "targetValue", "patchSelect", "experimentalField", "experimentalInput",
  "searchInput", "sortSelect", "itemList", "itemCount", "selectedItems",
  "selectedCount", "totalGold", "activeStats", "activeCount", "progressText",
  "progressHelp", "progressBar", "clearAll"
].map((id) => [id, document.getElementById(id)]));

const SUPPORT_ID = "support";
const gold = new Intl.NumberFormat();
const collator = new Intl.Collator();
let catalog;
let supportStages;

els.targetValue.textContent = TARGET_UNIQUE_STATS;

function loadPatch() {
  const isPbe = state.patch === "pbe";
  catalog = new Map(LIVE_ITEMS.map((item) => [item.id, item]));
  if (isPbe) {
    for (const id of PBE_REMOVED_IDS) catalog.delete(id);
    for (const item of PBE_ITEMS) {
      if (!item.experimental || state.includeExperimental) catalog.set(item.id, item);
    }
  }

  supportStages = new Map([
    [3865, { name: "World Atlas", stats: SUPPORT_QUEST.worldAtlas }],
    [3866, { name: "Runic Compass", stats: SUPPORT_QUEST.runicCompass }],
    [3867, {
      name: "Bounty of Worlds",
      stats: isPbe ? SUPPORT_QUEST.pbeBountyOfWorlds : SUPPORT_QUEST.bountyOfWorlds
    }],
    ...SUPPORT_QUEST.finalNames.map(([id, name]) => [id, { name, stats: SUPPORT_QUEST.finalStats }])
  ]);
  setSupportItem();

  state.selectedIds = new Set([...state.selectedIds].filter((id) => catalog.has(id)));
  els.experimentalField.hidden = !isPbe;
  els.dataPatch.textContent = isPbe
    ? "Patch 27.1 PBE preview · December 2026 snapshot. Stats may change before release."
    : "Patch 26.24 · Live Summoner’s Rift";
}

function setSupportItem() {
  catalog.set(SUPPORT_ID, {
    ...supportStages.get(state.supportStage),
    id: SUPPORT_ID,
    cost: SUPPORT_QUEST.cost,
    groups: state.supportStage === 3877 ? ["starter", "spellblade"] : ["starter"]
  });
}

function getBuild() {
  const items = [...state.selectedIds].map((id) => catalog.get(id));
  const stats = new Set(items.flatMap((item) => Object.keys(item.stats)));
  const total = items.reduce((sum, item) => sum + item.cost, 0);
  return { items, stats, total };
}

function getConflicts(item, selectedItems) {
  return selectedItems.filter((selected) => selected.id !== item.id &&
    item.groups?.some((group) => selected.groups?.includes(group)));
}

function formatCost(cost) {
  return gold.format(cost) + "g";
}

function normalizeSearch(value) {
  return value.toLowerCase().replace(/['’]/g, "");
}

function matchesSearch(item, query) {
  const stats = Object.entries(item.stats).flatMap(([key, value]) => [STAT_TYPES[key], key, value]);
  const names = item.id === SUPPORT_ID
    ? ["Support quest", ...[...supportStages.values()].map(({ name }) => name)]
    : [item.name];
  const text = normalizeSearch([...names, formatCost(item.cost), ...stats].join(" "));
  return query.every((term) => text.includes(term));
}

function getVisibleItems(build) {
  const query = normalizeSearch(els.searchInput.value.trim()).split(/\s+/).filter(Boolean);
  const items = [...catalog.values()]
    .filter((item) => matchesSearch(item, query))
    .map((item) => ({
      item,
      selected: state.selectedIds.has(item.id),
      newCount: Object.keys(item.stats).filter((key) => !build.stats.has(key)).length,
      conflicts: getConflicts(item, build.items)
    }));

  const sortMode = els.sortSelect.value;
  items.sort((left, right) => {
    const compareName = () => collator.compare(left.item.name, right.item.name);
    switch (sortMode) {
      case "most-new-stats": return right.newCount - left.newCount || compareName();
      case "lowest-cost": return left.item.cost - right.item.cost || compareName();
      case "highest-cost": return right.item.cost - left.item.cost || compareName();
      default: return compareName();
    }
  });
  return items;
}

function node(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderSupportPicker() {
  const label = node("label", "field support-stage");
  const select = node("select", "");
  select.dataset.focus = "support-stage";
  const upgrades = node("optgroup", "");
  upgrades.label = "Final upgrades · same stats";
  for (const [id, stage] of supportStages) {
    const option = node("option", "", stage.name);
    option.value = id;
    (id === 3865 || id === 3866 || id === 3867 ? select : upgrades).append(option);
  }
  select.append(upgrades);
  select.value = state.supportStage;
  select.addEventListener("change", () => {
    state.supportStage = Number(select.value);
    setSupportItem();
    if (state.selectedIds.has(SUPPORT_ID)) {
      for (const conflict of getConflicts(catalog.get(SUPPORT_ID), getBuild().items)) {
        state.selectedIds.delete(conflict.id);
      }
    }
    renderAll();
  });
  label.append(node("span", "", "Quest stage"), select);
  return label;
}

function renderItem({ item, selected, newCount, conflicts }) {
  const card = node("article", ["item-card", selected ? "selected" : (newCount ? "new-stats" : "muted-item")].join(" "));
  const header = node("div", "item-card-header");
  const title = node("div", "item-title-wrap");
  const titleRow = node("div", "item-title-row");
  titleRow.append(
    node("h3", "item-title", item.id === SUPPORT_ID ? "Support quest" : item.name),
    node("span", "cost-pill", formatCost(item.cost))
  );
  title.append(titleRow);
  const meta = node("div", "item-meta");
  const status = selected ? "Selected" : newCount + " new stat" + (newCount === 1 ? "" : "s");
  meta.append(node("span", "status-pill", status));
  if (conflicts.length) {
    meta.append(node("span", "status-pill special", "Replaces " + conflicts.map(({ name }) => name).join(", ")));
  }
  if (item.note) meta.append(node("span", "status-pill special", item.note));
  title.append(meta);

  const button = node("button", "item-action", selected ? "Remove" : "Add");
  button.type = "button";
  button.dataset.focus = "item-" + item.id;
  button.setAttribute("aria-label", button.textContent + " " + item.name);
  button.addEventListener("click", () => toggleItem(item, conflicts));
  card.addEventListener("click", (event) => {
    if (!event.target.closest("button, label, select")) toggleItem(item, conflicts);
  });
  header.append(title, button);
  card.append(header);
  if (item.id === SUPPORT_ID) card.append(renderSupportPicker());

  const statList = node("div", "item-stats");
  for (const [key, value] of Object.entries(item.stats)) {
    const chip = node("span", "stat-chip");
    chip.append(node("strong", "", STAT_TYPES[key]), node("span", "value", value));
    statList.append(chip);
  }
  card.append(statList);
  return card;
}

function renderItems(build) {
  const visible = getVisibleItems(build);
  els.itemCount.textContent = visible.length + (visible.length === 1 ? " item" : " items");
  els.itemList.replaceChildren(...(visible.length
    ? visible.map(renderItem)
    : [node("p", "empty-state", "No items match your search.")]));
}

function renderSelectedItems(items) {
  els.selectedCount.textContent = items.length + " selected";
  els.selectedItems.replaceChildren(...(items.length ? items.map((item) => {
    const row = node("div", "selected-item");
    const remove = node("button", "remove-item", "Remove");
    remove.type = "button";
    remove.dataset.focus = "remove-" + item.id;
    remove.setAttribute("aria-label", "Remove " + item.name);
    remove.addEventListener("click", () => toggleItem(item, []));
    row.append(node("span", "selected-name", item.name), node("span", "selected-cost", formatCost(item.cost)), remove);
    return row;
  }) : [node("p", "empty-state", "No items selected yet.")]));
}

function renderProgress(stats) {
  const count = stats.size;
  els.activeCount.textContent = count + " active";
  els.activeStats.replaceChildren(...(count
    ? Object.entries(STAT_TYPES).filter(([key]) => stats.has(key)).map(([, label]) => node("span", "chip", label))
    : [node("p", "empty-state", "Select items to activate unique stats.")]));
  const adaptive = count >= TARGET_UNIQUE_STATS ? 20 : count >= 5 ? 8 : 0;
  els.progressText.textContent = count + " / " + TARGET_UNIQUE_STATS;
  els.progressBar.style.width = Math.min(100, count / TARGET_UNIQUE_STATS * 100) + "%";
  els.progressHelp.textContent = count + " ability haste · " + adaptive + " adaptive force";
}

function renderAll() {
  const previousFocus = document.activeElement?.dataset?.focus;
  const build = getBuild();
  renderItems(build);
  renderSelectedItems(build.items);
  renderProgress(build.stats);
  els.totalGold.textContent = formatCost(build.total);
  if (previousFocus) {
    const fallback = previousFocus.replace(/^remove-/, "item-");
    const target = document.querySelector('[data-focus="' + previousFocus + '"]') ??
      document.querySelector('[data-focus="' + fallback + '"]') ?? els.searchInput;
    target.focus({ preventScroll: true });
  }
}

function toggleItem(item, conflicts) {
  if (state.selectedIds.has(item.id)) {
    state.selectedIds.delete(item.id);
  } else {
    for (const conflict of conflicts) state.selectedIds.delete(conflict.id);
    state.selectedIds.add(item.id);
  }
  renderAll();
}

function changePatch() {
  state.patch = els.patchSelect.value;
  state.includeExperimental = els.experimentalInput.checked;
  loadPatch();
  renderAll();
}

els.patchSelect.addEventListener("change", changePatch);
els.experimentalInput.addEventListener("change", changePatch);
els.searchInput.addEventListener("input", () => renderItems(getBuild()));
els.sortSelect.addEventListener("change", () => renderItems(getBuild()));
els.clearAll.addEventListener("click", () => {
  state.selectedIds.clear();
  state.supportStage = 3865;
  setSupportItem();
  renderAll();
});

loadPatch();
renderAll();
