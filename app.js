(function () {
  "use strict";

  const STORAGE_KEY = "gronskylt_hbg_v1";
  const SHORT_THRESHOLD_MS = 3 * 60 * 60 * 1000;

  const PIERS = [
    { id: "A", name: "Brygga A – Yttre", desc: "Större båtar · 3,6–4,4 m bredd · djup 2,6–3,2 m" },
    { id: "B", name: "Brygga B – Mellan", desc: "Mellanstora båtar · 3,0–3,6 m bredd · djup 2,0–2,6 m" },
    { id: "C", name: "Brygga C – Inre", desc: "Dagkryssare & mindre båtar · 2,5–3,1 m bredd · djup 1,5–2,1 m" }
  ];

  function createDemoBerths() {
    const now = Date.now();
    const h = (hrs) => new Date(now + hrs * 3600 * 1000).toISOString();
    return [
      { id: "A-01", pier: "A", side: "north", maxWidth: 4.2, maxLength: 12.5, depth: 3.1, power: true,  water: true,  status: "occupied", freeUntil: null, note: "", guest: null },
      { id: "A-02", pier: "A", side: "north", maxWidth: 4.0, maxLength: 12.0, depth: 3.0, power: true,  water: true,  status: "free",     freeUntil: h(29), note: "Vattenkran direkt vid Y-bommen.", guest: null },
      { id: "A-03", pier: "A", side: "north", maxWidth: 3.8, maxLength: 11.5, depth: 2.9, power: true,  water: true,  status: "occupied", freeUntil: null, note: "", guest: null },
      { id: "A-04", pier: "A", side: "north", maxWidth: 4.2, maxLength: 12.0, depth: 3.0, power: true,  water: true,  status: "free",     freeUntil: h(42), note: "El på stolpe 2, lägg gärna aktertampen i bojen.", guest: null },
      { id: "A-05", pier: "A", side: "north", maxWidth: 4.4, maxLength: 13.0, depth: 3.2, power: true,  water: true,  status: "free",     freeUntil: h(2.2), note: "Kort stopp ok, jag kommer tillbaka snart!", guest: null },

      { id: "A-06", pier: "A", side: "south", maxWidth: 3.8, maxLength: 11.0, depth: 2.8, power: true,  water: true,  status: "occupied", freeUntil: null, note: "", guest: null },
      { id: "A-07", pier: "A", side: "south", maxWidth: 3.6, maxLength: 10.5, depth: 2.7, power: true,  water: false, status: "free",     freeUntil: h(16), note: "Skyddat läge vid västlig vind.", guest: null },
      { id: "A-08", pier: "A", side: "south", maxWidth: 4.0, maxLength: 12.0, depth: 2.9, power: true,  water: true,  status: "occupied", freeUntil: null, note: "", guest: null },
      { id: "A-09", pier: "A", side: "south", maxWidth: 3.9, maxLength: 11.5, depth: 2.8, power: false, water: true,  status: "free",     freeUntil: h(74), note: "Ute på segling över helgen, välkommen!", guest: null },
      { id: "A-10", pier: "A", side: "south", maxWidth: 3.7, maxLength: 11.0, depth: 2.6, power: true,  water: true,  status: "occupied", freeUntil: null, note: "", guest: null },

      { id: "B-01", pier: "B", side: "north", maxWidth: 3.5, maxLength: 10.5, depth: 2.5, power: true,  water: true,  status: "free",     freeUntil: h(19), note: "Eluttag på stolpe 5.", guest: null },
      { id: "B-02", pier: "B", side: "north", maxWidth: 3.4, maxLength: 10.0, depth: 2.4, power: true,  water: true,  status: "occupied", freeUntil: null, note: "", guest: null },
      { id: "B-03", pier: "B", side: "north", maxWidth: 3.2, maxLength: 9.5,  depth: 2.3, power: true,  water: false, status: "free",     freeUntil: h(1.6), note: "Ute på kvällstur, tillbaka om en stund.", guest: null },
      { id: "B-04", pier: "B", side: "north", maxWidth: 3.6, maxLength: 10.5, depth: 2.6, power: true,  water: true,  status: "occupied", freeUntil: null, note: "", guest: null },
      { id: "B-05", pier: "B", side: "north", maxWidth: 3.3, maxLength: 9.5,  depth: 2.3, power: false, water: false, status: "free",     freeUntil: h(52), note: "", guest: null },

      { id: "B-06", pier: "B", side: "south", maxWidth: 3.1, maxLength: 9.0,  depth: 2.1, power: true,  water: false, status: "occupied", freeUntil: null, note: "", guest: null },
      { id: "B-07", pier: "B", side: "south", maxWidth: 3.4, maxLength: 10.0, depth: 2.4, power: true,  water: true,  status: "free",     freeUntil: h(120), note: "Borta hela veckan. El ingår i stolpe 7.", guest: null },
      { id: "B-08", pier: "B", side: "south", maxWidth: 3.0, maxLength: 8.5,  depth: 2.0, power: false, water: false, status: "occupied", freeUntil: null, note: "", guest: null },
      { id: "B-09", pier: "B", side: "south", maxWidth: 3.5, maxLength: 10.0, depth: 2.5, power: true,  water: true,  status: "occupied", freeUntil: null, note: "", guest: null },
      { id: "B-10", pier: "B", side: "south", maxWidth: 3.2, maxLength: 9.0,  depth: 2.2, power: true,  water: false, status: "free",     freeUntil: h(11), note: "Lätt att backa in.", guest: null },

      { id: "C-01", pier: "C", side: "north", maxWidth: 2.8, maxLength: 8.0,  depth: 1.9, power: true,  water: false, status: "occupied", freeUntil: null, note: "", guest: null },
      { id: "C-02", pier: "C", side: "north", maxWidth: 2.6, maxLength: 7.5,  depth: 1.7, power: false, water: false, status: "free",     freeUntil: h(26), note: "Nära hamnkaféet och duscharna.", guest: null },
      { id: "C-03", pier: "C", side: "north", maxWidth: 2.5, maxLength: 6.8,  depth: 1.5, power: false, water: false, status: "occupied", freeUntil: null, note: "", guest: null },
      { id: "C-04", pier: "C", side: "north", maxWidth: 3.0, maxLength: 8.5,  depth: 2.0, power: true,  water: true,  status: "free",     freeUntil: h(2.5), note: "Passar perfekt för lunchstopp!", guest: null },
      { id: "C-05", pier: "C", side: "north", maxWidth: 2.7, maxLength: 7.5,  depth: 1.8, power: true,  water: false, status: "occupied", freeUntil: null, note: "", guest: null },

      { id: "C-06", pier: "C", side: "south", maxWidth: 2.5, maxLength: 6.5,  depth: 1.5, power: false, water: false, status: "occupied", freeUntil: null, note: "", guest: null },
      { id: "C-07", pier: "C", side: "south", maxWidth: 2.9, maxLength: 8.0,  depth: 1.9, power: true,  water: false, status: "free",     freeUntil: h(34), note: "", guest: null },
      { id: "C-08", pier: "C", side: "south", maxWidth: 2.6, maxLength: 7.0,  depth: 1.6, power: false, water: false, status: "occupied", freeUntil: null, note: "", guest: null },
      { id: "C-09", pier: "C", side: "south", maxWidth: 3.1, maxLength: 8.5,  depth: 2.1, power: true,  water: true,  status: "free",     freeUntil: h(64), note: "Lugnt och vindstilla innerst i hamnen.", guest: null },
      { id: "C-10", pier: "C", side: "south", maxWidth: 2.7, maxLength: 7.2,  depth: 1.7, power: false, water: false, status: "occupied", freeUntil: null, note: "", guest: null }
    ];
  }

  function defaultState() {
    return {
      mode: "guest",
      subview: "map",
      listSort: "time",
      ownerBerthId: "A-04",
      filters: { width: 0, length: 0, depth: 0, onlyFree: false, powerOnly: false },
      berths: createDemoBerths()
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.berths) || parsed.berths.length !== 30) return defaultState();
      const def = defaultState();
      return Object.assign({}, def, parsed, { filters: Object.assign({}, def.filters, parsed.filters || {}) });
    } catch (e) {
      return defaultState();
    }
  }

  let state = loadState();
  let activeModalBerthId = null;
  let highlightedBerthId = null;
  let toastTimer = null;

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function getEffectiveStatus(berth) {
    const now = Date.now();
    if (berth.guest) return "guest";
    if (berth.status === "free" && berth.freeUntil) {
      const untilMs = new Date(berth.freeUntil).getTime();
      if (Number.isNaN(untilMs) || untilMs <= now) return "occupied";
      if (untilMs - now < SHORT_THRESHOLD_MS) return "short";
      return "free";
    }
    return "occupied";
  }

  function getBerthById(id) {
    return state.berths.find((b) => b.id === id) || state.berths[0];
  }

  function fmtNum(n) {
    return String(Number(n).toFixed(1)).replace(".", ",");
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function toLocalDatetimeInputValue(iso) {
    const d = iso ? new Date(iso) : new Date(Date.now() + 24 * 3600 * 1000);
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) + "T" + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  }

  function formatUntilShort(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    const now = new Date();
    const diffMs = d.getTime() - now.getTime();
    if (diffMs <= 0) return "Utgången";
    const sameDay = d.toDateString() === now.toDateString();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    const isTomorrow = d.toDateString() === tomorrow.toDateString();
    const hm = pad2(d.getHours()) + ":" + pad2(d.getMinutes());
    if (sameDay) return "t.o.m " + hm;
    if (isTomorrow) return "im " + hm;
    const days = ["sön", "mån", "tis", "ons", "tor", "fre", "lör"];
    if (diffMs < 6 * 24 * 3600 * 1000) return days[d.getDay()] + " " + hm;
    return d.getDate() + "/" + (d.getMonth() + 1);
  }

  function formatUntilFull(iso) {
    if (!iso) return "–";
    const d = new Date(iso);
    const now = new Date();
    const days = ["söndag", "måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag"];
    const months = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
    const hm = pad2(d.getHours()) + ":" + pad2(d.getMinutes());
    const sameDay = d.toDateString() === now.toDateString();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    const isTomorrow = d.toDateString() === tomorrow.toDateString();
    if (sameDay) return "idag kl " + hm;
    if (isTomorrow) return "imorgon kl " + hm;
    return days[d.getDay()] + " " + d.getDate() + " " + months[d.getMonth()] + " kl " + hm;
  }

  function formatCountdown(iso) {
    if (!iso) return "";
    const diffMs = new Date(iso).getTime() - Date.now();
    if (diffMs <= 0) return "tiden har gått ut";
    const totalMin = Math.round(diffMs / 60000);
    const days = Math.floor(totalMin / (60 * 24));
    const hrs = Math.floor((totalMin % (60 * 24)) / 60);
    const mins = totalMin % 60;
    if (days >= 1) return days + " dygn " + hrs + " tim kvar";
    if (hrs >= 1) return hrs + " tim " + mins + " min kvar";
    return mins + " min kvar";
  }

  function escapeHtml(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function checkBoatFit(berth) {
    const f = state.filters;
    const issues = [];
    if (f.width > 0 && berth.maxWidth < f.width) issues.push("max bredd " + fmtNum(berth.maxWidth) + " m");
    if (f.length > 0 && berth.maxLength < f.length) issues.push("max längd " + fmtNum(berth.maxLength) + " m");
    if (f.depth > 0 && berth.depth < f.depth) issues.push("djup " + fmtNum(berth.depth) + " m");
    return { fits: issues.length === 0, issues: issues };
  }

  function passesFilters(berth) {
    const st = getEffectiveStatus(berth);
    if (!checkBoatFit(berth).fits) return false;
    if (state.filters.onlyFree && st !== "free" && st !== "short") return false;
    if (state.filters.powerOnly && !berth.power) return false;
    return true;
  }

  function hasAnyFilterActive() {
    const f = state.filters;
    return f.width > 0 || f.length > 0 || f.depth > 0 || f.onlyFree || f.powerOnly;
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
  }

  function statusLabel(st) {
    if (st === "free") return "Ledig";
    if (st === "short") return "Korttid (<3h)";
    if (st === "guest") return "Gäst incheckad";
    return "Upptagen";
  }

  function renderSummary() {
    let free = 0, short = 0, occupied = 0, guest = 0;
    for (const b of state.berths) {
      const st = getEffectiveStatus(b);
      if (st === "free") free++;
      else if (st === "short") short++;
      else if (st === "guest") guest++;
      else occupied++;
    }
    let html = '<span class="sum-item green"><i class="dot green"></i>' + free + " lediga nu</span>"
      + '<span class="sum-item amber"><i class="dot amber"></i>' + short + " korttid (&lt;3h)</span>"
      + '<span class="sum-item red"><i class="dot red"></i>' + occupied + " upptagna</span>";
    if (guest > 0) html += '<span class="sum-item blue"><i class="dot blue"></i>' + guest + " gäst</span>";
    document.getElementById("summaryStrip").innerHTML = html;
  }

  function renderFilterControls() {
    const f = state.filters;
    document.getElementById("filterWidth").value = String(f.width);
    document.getElementById("filterLength").value = String(f.length);
    document.getElementById("filterDepth").value = String(f.depth);
    document.getElementById("widthVal").textContent = f.width > 0 ? fmtNum(f.width) + " m" : "–";
    document.getElementById("lengthVal").textContent = f.length > 0 ? fmtNum(f.length) + " m" : "–";
    document.getElementById("depthVal").textContent = f.depth > 0 ? fmtNum(f.depth) + " m" : "–";
    document.getElementById("toggleOnlyFree").setAttribute("aria-pressed", String(f.onlyFree));
    document.getElementById("togglePower").setAttribute("aria-pressed", String(f.powerOnly));
    document.getElementById("filterActiveBadge").hidden = !hasAnyFilterActive();
    document.querySelectorAll("[data-boat-preset]").forEach((btn) => {
      const p = btn.getAttribute("data-boat-preset");
      let active = false;
      if (p === "none" && f.width === 0 && f.length === 0 && f.depth === 0) active = true;
      if (p === "day" && f.width === 2.6 && f.length === 7 && f.depth === 1.5) active = true;
      if (p === "sail" && f.width === 3.3 && f.length === 10 && f.depth === 2.1) active = true;
      if (p === "big" && f.width === 4.0 && f.length === 12 && f.depth === 2.7) active = true;
      btn.classList.toggle("active", active);
    });
  }

  function renderPierMap() {
    const container = document.getElementById("pierMapContainer");
    const filterActive = hasAnyFilterActive();
    container.innerHTML = PIERS.map((pier) => {
      const pierBerths = state.berths.filter((b) => b.pier === pier.id);
      const north = pierBerths.filter((b) => b.side === "north");
      const south = pierBerths.filter((b) => b.side === "south");
      const freeCount = pierBerths.filter((b) => { const s = getEffectiveStatus(b); return s === "free" || s === "short"; }).length;
      const renderTile = (b) => {
        const st = getEffectiveStatus(b);
        const dimmed = filterActive && !passesFilters(b);
        const highlighted = highlightedBerthId === b.id;
        let timeText = "Upptagen";
        if (st === "free" || st === "short") timeText = formatUntilShort(b.freeUntil);
        else if (st === "guest") timeText = (b.guest && b.guest.boatName) ? b.guest.boatName : "Gäst";
        return '<button type="button" class="berth-tile status-' + st + (dimmed ? " dimmed" : "") + (highlighted ? " highlighted" : "") + '" data-berth-id="' + b.id + '" aria-label="Plats ' + b.id + ", " + statusLabel(st) + '">'
          + '<span class="berth-top"><span class="berth-id">' + b.id + "</span>" + (b.power ? '<span class="berth-power" title="El vid platsen">⚡</span>' : "") + "</span>"
          + '<span class="berth-time">' + escapeHtml(timeText) + "</span>"
          + '<span class="berth-dim-mini">' + fmtNum(b.maxWidth) + "m · " + fmtNum(b.depth) + "d</span>"
          + "</button>";
      };
      return '<article class="pier-block" id="pier-' + pier.id + '">'
        + '<div class="pier-header"><h2 class="pier-name">' + pier.name + '</h2><span class="pier-meta">' + freeCount + " lediga · " + pier.id + "-01–10</span></div>"
        + '<div class="berth-row north">' + north.map(renderTile).join("") + "</div>"
        + '<div class="pier-walkway"><span>Brygga ' + pier.id + "</span><span>Y-bommar</span></div>"
        + '<div class="berth-row south">' + south.map(renderTile).join("") + "</div>"
        + "</article>";
    }).join("");
  }

  function renderBerthList() {
    const container = document.getElementById("berthListContainer");
    const available = state.berths.filter((b) => {
      const st = getEffectiveStatus(b);
      return (st === "free" || st === "short") && passesFilters(b);
    });
    if (state.listSort === "width") {
      available.sort((a, b) => b.maxWidth - a.maxWidth || (new Date(b.freeUntil) - new Date(a.freeUntil)));
    } else {
      available.sort((a, b) => new Date(b.freeUntil).getTime() - new Date(a.freeUntil).getTime());
    }
    document.getElementById("listCountLabel").textContent = available.length + " lediga platser matchar";
    if (available.length === 0) {
      container.innerHTML = '<div class="empty-state">Inga lediga platser matchar dina nuvarande båtmått/filter. Prova att sänka bredd, längd eller djupgående.</div>';
      return;
    }
    container.innerHTML = available.map((b) => {
      const st = getEffectiveStatus(b);
      const pier = PIERS.find((p) => p.id === b.pier);
      return '<button type="button" class="list-card status-' + st + '" data-berth-id="' + b.id + '">'
        + '<div class="list-card-left">'
        + '<div class="list-card-title"><span class="dot ' + (st === "short" ? "amber" : "green") + '"></span><span>' + b.id + '</span><span class="muted" style="font-size:12px;">' + (pier ? pier.name : "") + "</span></div>"
        + '<div class="list-card-specs">Max ' + fmtNum(b.maxWidth) + "×" + fmtNum(b.maxLength) + " m · Djup " + fmtNum(b.depth) + " m" + (b.power ? " · ⚡ El" : "") + (b.water ? " · 💧 Vatten" : "") + "</div>"
        + (b.note ? '<div class="list-card-note">“' + escapeHtml(b.note) + "”</div>" : "")
        + "</div>"
        + '<div class="list-card-right"><div class="list-until">' + formatUntilShort(b.freeUntil) + '</div><div class="list-countdown">' + formatCountdown(b.freeUntil) + "</div></div>"
        + "</button>";
    }).join("");
  }

  function renderOwnerView() {
    const select = document.getElementById("ownerBerthSelect");
    select.innerHTML = state.berths.map((b) => {
      const st = getEffectiveStatus(b);
      const icon = st === "free" ? "🟢" : st === "short" ? "🟡" : st === "guest" ? "🔵" : "🔴";
      return '<option value="' + b.id + '"' + (b.id === state.ownerBerthId ? " selected" : "") + ">" + icon + " " + b.id + " (Brygga " + b.pier + " · " + fmtNum(b.maxWidth) + "×" + fmtNum(b.maxLength) + "m)</option>";
    }).join("");

    const berth = getBerthById(state.ownerBerthId);
    const st = getEffectiveStatus(berth);
    const isGreen = st === "free" || st === "short";

    document.getElementById("ownerBerthSpecs").innerHTML =
      '<span class="spec-chip">Max bredd ' + fmtNum(berth.maxWidth) + " m</span>"
      + '<span class="spec-chip">Max längd ' + fmtNum(berth.maxLength) + " m</span>"
      + '<span class="spec-chip">Djup ' + fmtNum(berth.depth) + " m</span>"
      + '<span class="spec-chip">' + (berth.power ? "⚡ El finns" : "Ingen el") + "</span>"
      + '<span class="spec-chip">' + (berth.water ? "💧 Vatten" : "Inget vatten") + "</span>";

    const sign = document.getElementById("flipSignBtn");
    sign.classList.toggle("is-green", isGreen);
    sign.classList.toggle("is-red", !isGreen);
    document.getElementById("flipSignStatus").textContent = isGreen ? "LEDIG FÖR GÄSTER" : (st === "guest" ? "GÄST INCHECKAD" : "UPPTAGEN / HEMMA");
    document.getElementById("flipSignSub").textContent = isGreen
      ? "Ledig t.o.m. " + formatUntilFull(berth.freeUntil)
      : (st === "guest" ? (berth.guest.boatName || "Gästbåt") + " · avgår " + formatUntilFull(berth.guest.departAt) : "Tryck på skylten för att öppna för gäster");

    const guestNotice = document.getElementById("ownerGuestNotice");
    if (st === "guest") {
      guestNotice.hidden = false;
      guestNotice.innerHTML = "🔵 <strong>En gäst ligger på din plats just nu</strong> (" + escapeHtml(berth.guest.boatName || "Gästbåt") + ", planerad avgång " + formatUntilFull(berth.guest.departAt) + "). Vänder du skylten röd tas gästmarkeringen bort.";
    } else {
      guestNotice.hidden = true;
    }

    document.getElementById("ownerCustomUntil").value = toLocalDatetimeInputValue(berth.freeUntil);
    const noteInput = document.getElementById("ownerNoteInput");
    if (document.activeElement !== noteInput) noteInput.value = berth.note || "";

    document.getElementById("ownerGuestPreview").innerHTML =
      '<div><div style="font-weight:800;font-size:15px;">' + berth.id + ' <span class="status-pill ' + st + '" style="margin-left:6px;">' + statusLabel(st) + "</span></div>"
      + '<div style="font-size:12px;color:#94a3b8;margin-top:3px;">' + (isGreen ? "Ledig t.o.m. " + formatUntilFull(berth.freeUntil) + " (" + formatCountdown(berth.freeUntil) + ")" : (st === "guest" ? "Markerad som upptagen av gäst" : "Visas som röd / upptagen på kartan")) + "</div>"
      + (berth.note ? '<div style="font-size:12px;color:#cbd5e1;margin-top:3px;font-style:italic;">“' + escapeHtml(berth.note) + "”</div>" : "")
      + "</div>";
  }

  function renderModal() {
    const backdrop = document.getElementById("berthModalBackdrop");
    if (!activeModalBerthId) { backdrop.hidden = true; return; }
    const berth = getBerthById(activeModalBerthId);
    const st = getEffectiveStatus(berth);
    const pier = PIERS.find((p) => p.id === berth.pier);
    const fit = checkBoatFit(berth);
    const hasDims = state.filters.width > 0 || state.filters.length > 0 || state.filters.depth > 0;

    document.getElementById("modalBerthTitle").textContent = berth.id;
    document.getElementById("modalPierName").textContent = pier ? pier.name : "Brygga " + berth.pier;
    const badge = document.getElementById("modalStatusBadge");
    badge.className = "status-pill " + st;
    badge.textContent = statusLabel(st);

    let timeBanner = "";
    if (st === "free" || st === "short") {
      timeBanner = '<div class="modal-time-banner"><div class="modal-time-main">🟢 Ledig t.o.m. ' + formatUntilFull(berth.freeUntil) + '</div><div class="modal-time-sub">' + formatCountdown(berth.freeUntil) + "</div></div>";
    } else if (st === "guest") {
      timeBanner = '<div class="modal-time-banner"><div class="modal-time-main">🔵 Gäst incheckad: ' + escapeHtml(berth.guest.boatName || "Gästbåt") + '</div><div class="modal-time-sub">Planerad avgång ' + formatUntilFull(berth.guest.departAt) + " (platsen ledig t.o.m. " + formatUntilFull(berth.freeUntil) + ")</div></div>";
    } else {
      timeBanner = '<div class="modal-time-banner"><div class="modal-time-main">🔴 Platsen är upptagen just nu</div><div class="modal-time-sub">Platsägaren har skyltat rött (ej tillåten för gästförtöjning).</div></div>';
    }

    let fitHtml = "";
    if (hasDims) {
      fitHtml = fit.fits
        ? '<div class="fit-banner ok">✓ Passar dina angivna båtmått</div>'
        : '<div class="fit-banner warn">⚠ För liten/grund för din båt (' + fit.issues.join(", ") + ")</div>";
    }

    let actionHtml = "";
    if (st === "free" || st === "short") {
      actionHtml = '<form id="guestCheckinForm" class="checkin-form">'
        + '<div class="checkin-title">Checka in som gäst här</div>'
        + '<input type="text" id="guestBoatName" class="text-input" maxlength="40" placeholder="Båtnamn (valfritt, t.ex. S/Y Vind)" />'
        + '<label class="custom-time-row" style="margin:0;"><span>Planerad avgång</span><input type="datetime-local" id="guestDepartAt" class="datetime-input" value="' + toLocalDatetimeInputValue(berth.freeUntil) + '" /></label>'
        + '<button type="submit" class="btn-primary">Checka in som gäst här</button></form>';
    } else if (st === "guest") {
      actionHtml = '<button type="button" id="guestCheckoutBtn" class="btn-secondary-danger">Checka ut (lämna plats)</button>';
    }

    document.getElementById("modalBody").innerHTML = timeBanner + fitHtml
      + '<div class="specs-grid">'
      + '<div class="spec-box"><div class="spec-box-label">Max bredd</div><div class="spec-box-val">' + fmtNum(berth.maxWidth) + " m</div></div>"
      + '<div class="spec-box"><div class="spec-box-label">Max längd</div><div class="spec-box-val">' + fmtNum(berth.maxLength) + " m</div></div>"
      + '<div class="spec-box"><div class="spec-box-label">Djup</div><div class="spec-box-val">' + fmtNum(berth.depth) + " m</div></div>"
      + '<div class="spec-box"><div class="spec-box-label">Service</div><div class="spec-box-val">' + (berth.power ? "⚡ El" : "Ingen el") + (berth.water ? " · 💧 Vatten" : "") + "</div></div>"
      + "</div>"
      + (berth.note ? '<div class="owner-note-box"><div class="owner-note-label">Meddelande från platsägaren</div><div>' + escapeHtml(berth.note) + "</div></div>" : "")
      + actionHtml;

    backdrop.hidden = false;

    const form = document.getElementById("guestCheckinForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const boatName = document.getElementById("guestBoatName").value.trim() || "Gästbåt";
        const departVal = document.getElementById("guestDepartAt").value;
        const departIso = departVal ? new Date(departVal).toISOString() : berth.freeUntil;
        berth.guest = { boatName: boatName, departAt: departIso, checkedInAt: new Date().toISOString() };
        saveState();
        renderAll();
        renderModal();
        showToast("Incheckad på " + berth.id + " som " + boatName);
      });
    }

    const outBtn = document.getElementById("guestCheckoutBtn");
    if (outBtn) {
      outBtn.addEventListener("click", () => {
        berth.guest = null;
        saveState();
        renderAll();
        renderModal();
        showToast("Utcheckad från " + berth.id + " – platsen är grön igen");
      });
    }
  }

  function renderModeAndSubviews() {
    const isGuest = state.mode === "guest";
    document.getElementById("guestView").hidden = !isGuest;
    document.getElementById("ownerView").hidden = isGuest;
    document.getElementById("tabGuest").classList.toggle("active", isGuest);
    document.getElementById("tabGuest").setAttribute("aria-selected", String(isGuest));
    document.getElementById("tabOwner").classList.toggle("active", !isGuest);
    document.getElementById("tabOwner").setAttribute("aria-selected", String(!isGuest));

    const isMap = state.subview === "map";
    document.getElementById("mapSubview").hidden = !isMap;
    document.getElementById("listSubview").hidden = isMap;
    document.getElementById("btnViewMap").classList.toggle("active", isMap);
    document.getElementById("btnViewList").classList.toggle("active", !isMap);
    document.querySelectorAll(".sort-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-sort") === state.listSort);
    });
  }

  function renderAll() {
    renderModeAndSubviews();
    renderSummary();
    renderFilterControls();
    renderPierMap();
    renderBerthList();
    renderOwnerView();
  }

  function computePresetIso(preset) {
    const now = new Date();
    const d = new Date(now);
    if (preset === "today18") {
      d.setHours(18, 0, 0, 0);
      if (d.getTime() <= now.getTime() + 30 * 60 * 1000) d.setDate(d.getDate() + 1);
      return d.toISOString();
    }
    if (preset === "overnight") {
      d.setDate(d.getDate() + 1);
      d.setHours(12, 0, 0, 0);
      return d.toISOString();
    }
    if (preset === "weekend") {
      const day = d.getDay();
      const daysUntilSun = day === 0 ? (d.getHours() < 16 ? 0 : 7) : 7 - day;
      d.setDate(d.getDate() + daysUntilSun);
      d.setHours(18, 0, 0, 0);
      return d.toISOString();
    }
    if (preset === "3days") return new Date(now.getTime() + 72 * 3600 * 1000).toISOString();
    if (preset === "1week") return new Date(now.getTime() + 7 * 24 * 3600 * 1000).toISOString();
    return new Date(now.getTime() + 24 * 3600 * 1000).toISOString();
  }

  document.querySelectorAll(".mode-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.mode = tab.getAttribute("data-mode");
      saveState();
      renderAll();
    });
  });

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    state = defaultState();
    activeModalBerthId = null;
    highlightedBerthId = null;
    saveState();
    renderAll();
    renderModal();
    showToast("Demodata återställd");
  });

  document.getElementById("filterWidth").addEventListener("input", (e) => { state.filters.width = parseFloat(e.target.value) || 0; saveState(); renderAll(); });
  document.getElementById("filterLength").addEventListener("input", (e) => { state.filters.length = parseFloat(e.target.value) || 0; saveState(); renderAll(); });
  document.getElementById("filterDepth").addEventListener("input", (e) => { state.filters.depth = parseFloat(e.target.value) || 0; saveState(); renderAll(); });

  document.querySelectorAll("[data-boat-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.getAttribute("data-boat-preset");
      if (p === "none") { state.filters.width = 0; state.filters.length = 0; state.filters.depth = 0; }
      else if (p === "day") { state.filters.width = 2.6; state.filters.length = 7; state.filters.depth = 1.5; }
      else if (p === "sail") { state.filters.width = 3.3; state.filters.length = 10; state.filters.depth = 2.1; }
      else if (p === "big") { state.filters.width = 4.0; state.filters.length = 12; state.filters.depth = 2.7; }
      saveState();
      renderAll();
    });
  });

  document.getElementById("toggleOnlyFree").addEventListener("click", () => { state.filters.onlyFree = !state.filters.onlyFree; saveState(); renderAll(); });
  document.getElementById("togglePower").addEventListener("click", () => { state.filters.powerOnly = !state.filters.powerOnly; saveState(); renderAll(); });

  document.querySelectorAll(".view-switch-btn").forEach((btn) => {
    btn.addEventListener("click", () => { state.subview = btn.getAttribute("data-subview"); saveState(); renderAll(); });
  });
  document.querySelectorAll(".sort-pill").forEach((btn) => {
    btn.addEventListener("click", () => { state.listSort = btn.getAttribute("data-sort"); saveState(); renderAll(); });
  });

  function handleBerthClick(e) {
    const btn = e.target.closest("[data-berth-id]");
    if (!btn) return;
    activeModalBerthId = btn.getAttribute("data-berth-id");
    renderModal();
  }
  document.getElementById("pierMapContainer").addEventListener("click", handleBerthClick);
  document.getElementById("berthListContainer").addEventListener("click", handleBerthClick);

  document.getElementById("closeModalBtn").addEventListener("click", () => { activeModalBerthId = null; renderModal(); });
  document.getElementById("berthModalBackdrop").addEventListener("click", (e) => { if (e.target.id === "berthModalBackdrop") { activeModalBerthId = null; renderModal(); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && activeModalBerthId) { activeModalBerthId = null; renderModal(); } });

  document.getElementById("ownerBerthSelect").addEventListener("change", (e) => { state.ownerBerthId = e.target.value; saveState(); renderOwnerView(); });

  document.getElementById("flipSignBtn").addEventListener("click", () => {
    const berth = getBerthById(state.ownerBerthId);
    const st = getEffectiveStatus(berth);
    if (st === "free" || st === "short") {
      berth.status = "occupied";
      berth.freeUntil = null;
      berth.guest = null;
      showToast(berth.id + " vänd till RÖD (Upptagen)");
    } else {
      berth.status = "free";
      berth.guest = null;
      berth.freeUntil = computePresetIso("overnight");
      showToast(berth.id + " vänd till GRÖN (Ledig)");
    }
    saveState();
    renderAll();
  });

  document.querySelectorAll(".dur-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const berth = getBerthById(state.ownerBerthId);
      berth.status = "free";
      berth.guest = null;
      berth.freeUntil = computePresetIso(btn.getAttribute("data-preset"));
      saveState();
      renderAll();
      showToast(berth.id + " satt ledig t.o.m. " + formatUntilFull(berth.freeUntil));
    });
  });

  document.getElementById("ownerCustomUntil").addEventListener("change", (e) => {
    const val = e.target.value;
    if (!val) return;
    const parsed = new Date(val);
    if (Number.isNaN(parsed.getTime())) return;
    const berth = getBerthById(state.ownerBerthId);
    berth.status = "free";
    berth.guest = null;
    berth.freeUntil = parsed.toISOString();
    saveState();
    renderAll();
    showToast(berth.id + " uppdaterad till " + formatUntilFull(berth.freeUntil));
  });

  document.getElementById("ownerNoteInput").addEventListener("input", (e) => {
    const berth = getBerthById(state.ownerBerthId);
    berth.note = e.target.value;
    saveState();
    renderOwnerView();
    renderBerthList();
  });

  document.getElementById("jumpToMapBtn").addEventListener("click", () => {
    const berth = getBerthById(state.ownerBerthId);
    state.mode = "guest";
    state.subview = "map";
    highlightedBerthId = berth.id;
    saveState();
    renderAll();
    const pierEl = document.getElementById("pier-" + berth.pier);
    if (pierEl) pierEl.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => { highlightedBerthId = null; renderPierMap(); }, 3000);
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  renderAll();
})();
