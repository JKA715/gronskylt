(function () {
  "use strict";

  const STORAGE_KEY = "gronskylt_hbg_v2";
  const SHORT_THRESHOLD_MS = 3 * 60 * 60 * 1000;

  // Real OpenStreetMap coordinates for Norra Hamnen Marina, Helsingborg (HYC)
  const HARBOR_CENTER = [56.04845, 12.68575];
  const HARBOR_ZOOM = 16.5;

  const PIERS = [
    {
      id: "N", name: "Brygga N – Norra kajen", shortDesc: ">4,0 m bredd · djup 4,5–5,5 m",
      root: [56.050379, 12.684899], tip: [56.049629, 12.685715],
      line: [[56.050379, 12.684899], [56.049954, 12.685202], [56.050008, 12.685435], [56.049629, 12.685715]],
      labelPos: [56.05002, 12.68532], orientation: "ns"
    },
    {
      id: "A", name: "Brygga A – Norra flytbryggan", shortDesc: "Norra 4,3 m · Södra 4,0 m · djup 4,5–5,0 m",
      root: [56.048581, 12.684977], tip: [56.048823, 12.686283],
      line: [[56.048581, 12.684977], [56.048823, 12.686283]],
      head: [[56.048923, 12.686216], [56.048725, 12.686348]],
      labelPos: [56.048581, 12.684977], orientation: "ew"
    },
    {
      id: "B", name: "Brygga B", shortDesc: "3,5 m breda platser · djup 4,2–4,8 m",
      root: [56.048155, 12.685229], tip: [56.048395, 12.686532],
      line: [[56.048155, 12.685229], [56.048395, 12.686532]],
      head: [[56.048492, 12.686478], [56.048298, 12.686590]],
      labelPos: [56.048155, 12.685229], orientation: "ew"
    },
    {
      id: "C", name: "Brygga C", shortDesc: "3,5 m breda platser · djup 4,0–4,6 m",
      root: [56.047746, 12.685475], tip: [56.047990, 12.686775],
      line: [[56.047746, 12.685475], [56.047990, 12.686775]],
      labelPos: [56.047746, 12.685475], orientation: "ew"
    },
    {
      id: "D", name: "Brygga D", shortDesc: "3,0 m breda platser · djup 4,0–4,5 m",
      root: [56.047378, 12.685696], tip: [56.047624, 12.687001],
      line: [[56.047378, 12.685696], [56.047624, 12.687001]],
      head: [[56.047690, 12.686961], [56.047542, 12.687047]],
      labelPos: [56.047378, 12.685696], orientation: "ew"
    },
    {
      id: "E", name: "Brygga E", shortDesc: "3,0 m breda platser · djup 3,8–4,2 m",
      root: [56.047011, 12.685916], tip: [56.047252, 12.687215],
      line: [[56.047011, 12.685916], [56.047252, 12.687215]],
      head: [[56.047332, 12.687169], [56.047174, 12.687259]],
      labelPos: [56.047011, 12.685916], orientation: "ew"
    },
    {
      id: "F", name: "Brygga F – Södra flytbryggan", shortDesc: "2,5 m breda platser · djup 3,5–4,0 m",
      root: [56.046684, 12.686110], tip: [56.046924, 12.687408],
      line: [[56.046684, 12.686110], [56.046924, 12.687408]],
      head: [[56.046990, 12.687372], [56.046859, 12.687445]],
      labelPos: [56.046684, 12.686110], orientation: "ew"
    }
  ];

  const LANDMARKS = [
    { pos: [56.04875, 12.68395], text: "⚓ Inlopp" },
    { pos: [56.04788, 12.68465], text: "🏠 HYC" },
    { pos: [56.04935, 12.68420], text: "⛽ Sjömack" },
    { pos: [56.04860, 12.68730], text: "Östra kajen" }
  ];

  // Compute real GPS coordinates for a berth along a pier
  function berthCoords(pier, side, index, totalPerSide) {
    const t = (index + 0.6) / (totalPerSide + 0.25);
    const lat = pier.root[0] + (pier.tip[0] - pier.root[0]) * t;
    const lon = pier.root[1] + (pier.tip[1] - pier.root[1]) * t;
    if (pier.orientation === "ew") {
      // Perpendicular to pier (~18 deg ENE): north side is NNW, south side is SSE
      const sign = side === "north" ? 1 : -1;
      return [lat + sign * 0.000088, lon - sign * 0.000042];
    } else {
      // Pier N runs SSE: west side is WSW, east side is ENE
      const sign = side === "north" ? -1 : 1;
      return [lat - sign * 0.000050, lon + sign * 0.000145];
    }
  }

  function createDemoBerths() {
    const now = Date.now();
    const h = (hrs) => new Date(now + hrs * 3600 * 1000).toISOString();

    // Realistic demo statuses across 54 berths on the 7 real HYC Norra Hamnen piers
    const blueprint = [
      // Brygga N (Norra kajen, >4m wide)
      { id: "N-01", pier: "N", side: "north", idx: 0, n: 3, w: 4.2, l: 13.0, d: 4.8, p: true,  wa: true,  st: "occupied", hrs: 0,   note: "" },
      { id: "N-02", pier: "N", side: "north", idx: 1, n: 3, w: 4.3, l: 13.5, d: 5.0, p: true,  wa: true,  st: "free",     hrs: 38,  note: "Bred plats vid norra piren, lugnt läge." },
      { id: "N-03", pier: "N", side: "north", idx: 2, n: 3, w: 4.4, l: 14.0, d: 5.2, p: true,  wa: true,  st: "occupied", hrs: 0,   note: "" },
      { id: "N-04", pier: "N", side: "south", idx: 0, n: 3, w: 4.2, l: 13.0, d: 4.8, p: true,  wa: true,  st: "free",     hrs: 22,  note: "Nära båtramp och service." },
      { id: "N-05", pier: "N", side: "south", idx: 1, n: 3, w: 4.3, l: 13.5, d: 5.0, p: true,  wa: true,  st: "occupied", hrs: 0,   note: "" },
      { id: "N-06", pier: "N", side: "south", idx: 2, n: 3, w: 4.5, l: 14.0, d: 5.4, p: true,  wa: true,  st: "free",     hrs: 2.1, note: "Kort gäststopp ok innan vi kommer tillbaka." },

      // Brygga A (Norra 4.3m, Södra 4.0m)
      { id: "A-01", pier: "A", side: "north", idx: 0, n: 4, w: 4.3, l: 13.0, d: 4.6, p: true,  wa: true,  st: "occupied", hrs: 0,   note: "" },
      { id: "A-02", pier: "A", side: "north", idx: 1, n: 4, w: 4.3, l: 13.0, d: 4.8, p: true,  wa: true,  st: "free",     hrs: 29,  note: "Vattenkran direkt vid Y-bommen." },
      { id: "A-03", pier: "A", side: "north", idx: 2, n: 4, w: 4.3, l: 13.0, d: 4.9, p: true,  wa: true,  st: "occupied", hrs: 0,   note: "" },
      { id: "A-04", pier: "A", side: "north", idx: 3, n: 4, w: 4.3, l: 13.5, d: 5.0, p: true,  wa: true,  st: "free",     hrs: 42,  note: "El på stolpe 2, lägg gärna aktertampen i Y-bommen." },
      { id: "A-05", pier: "A", side: "south", idx: 0, n: 4, w: 4.0, l: 12.0, d: 4.5, p: true,  wa: true,  st: "occupied", hrs: 0,   note: "" },
      { id: "A-06", pier: "A", side: "south", idx: 1, n: 4, w: 4.0, l: 12.0, d: 4.6, p: true,  wa: true,  st: "free",     hrs: 1.9, note: "Ute på dagstur i Öresund, tillbaka snart!" },
      { id: "A-07", pier: "A", side: "south", idx: 2, n: 4, w: 4.0, l: 12.0, d: 4.7, p: true,  wa: false, st: "free",     hrs: 18,  note: "Skyddat läge vid nordvästlig vind." },
      { id: "A-08", pier: "A", side: "south", idx: 3, n: 4, w: 4.0, l: 12.5, d: 4.8, p: true,  wa: true,  st: "occupied", hrs: 0,   note: "" },

      // Brygga B (3.5m)
      { id: "B-01", pier: "B", side: "north", idx: 0, n: 4, w: 3.5, l: 10.5, d: 4.3, p: true,  wa: true,  st: "free",     hrs: 19,  note: "Nära HYC klubbhus och duschar." },
      { id: "B-02", pier: "B", side: "north", idx: 1, n: 4, w: 3.5, l: 10.5, d: 4.4, p: true,  wa: true,  st: "occupied", hrs: 0,   note: "" },
      { id: "B-03", pier: "B", side: "north", idx: 2, n: 4, w: 3.5, l: 10.5, d: 4.5, p: true,  wa: false, st: "occupied", hrs: 0,   note: "" },
      { id: "B-04", pier: "B", side: "north", idx: 3, n: 4, w: 3.5, l: 11.0, d: 4.6, p: true,  wa: true,  st: "free",     hrs: 66,  note: "Ute över helgen, välkommen!" },
      { id: "B-05", pier: "B", side: "south", idx: 0, n: 4, w: 3.5, l: 10.5, d: 4.2, p: true,  wa: false, st: "occupied", hrs: 0,   note: "" },
      { id: "B-06", pier: "B", side: "south", idx: 1, n: 4, w: 3.5, l: 10.5, d: 4.4, p: true,  wa: true,  st: "free",     hrs: 120, note: "Borta hela veckan. El på stolpe 4." },
      { id: "B-07", pier: "B", side: "south", idx: 2, n: 4, w: 3.5, l: 10.5, d: 4.5, p: false, wa: false, st: "occupied", hrs: 0,   note: "" },
      { id: "B-08", pier: "B", side: "south", idx: 3, n: 4, w: 3.5, l: 11.0, d: 4.6, p: true,  wa: true,  st: "free",     hrs: 14,  note: "Lätt att backa in vid yttre nocken." },

      // Brygga C (3.5m)
      { id: "C-01", pier: "C", side: "north", idx: 0, n: 4, w: 3.5, l: 10.5, d: 4.1, p: true,  wa: true,  st: "occupied", hrs: 0,   note: "" },
      { id: "C-02", pier: "C", side: "north", idx: 1, n: 4, w: 3.5, l: 10.5, d: 4.2, p: true,  wa: true,  st: "free",     hrs: 26,  note: "Nära grillplats och tvättstuga." },
      { id: "C-03", pier: "C", side: "north", idx: 2, n: 4, w: 3.5, l: 10.5, d: 4.3, p: true,  wa: false, st: "occupied", hrs: 0,   note: "" },
      { id: "C-04", pier: "C", side: "north", idx: 3, n: 4, w: 3.5, l: 11.0, d: 4.4, p: true,  wa: true,  st: "free",     hrs: 2.4, note: "Perfekt för ett lunchstopp vid kajen!" },
      { id: "C-05", pier: "C", side: "south", idx: 0, n: 4, w: 3.5, l: 10.0, d: 4.0, p: true,  wa: false, st: "occupied", hrs: 0,   note: "" },
      { id: "C-06", pier: "C", side: "south", idx: 1, n: 4, w: 3.5, l: 10.5, d: 4.2, p: false, wa: false, st: "free",     hrs: 50,  note: "" },
      { id: "C-07", pier: "C", side: "south", idx: 2, n: 4, w: 3.5, l: 10.5, d: 4.3, p: true,  wa: true,  st: "occupied", hrs: 0,   note: "" },
      { id: "C-08", pier: "C", side: "south", idx: 3, n: 4, w: 3.5, l: 11.0, d: 4.4, p: true,  wa: true,  st: "occupied", hrs: 0,   note: "" },

      // Brygga D (3.0m)
      { id: "D-01", pier: "D", side: "north", idx: 0, n: 4, w: 3.0, l: 9.0,  d: 4.0, p: true,  wa: false, st: "occupied", hrs: 0,   note: "" },
      { id: "D-02", pier: "D", side: "north", idx: 1, n: 4, w: 3.0, l: 9.0,  d: 4.1, p: true,  wa: true,  st: "free",     hrs: 31,  note: "Eluttag på stolpe 3." },
      { id: "D-03", pier: "D", side: "north", idx: 2, n: 4, w: 3.0, l: 9.5,  d: 4.2, p: false, wa: false, st: "occupied", hrs: 0,   note: "" },
      { id: "D-04", pier: "D", side: "north", idx: 3, n: 4, w: 3.0, l: 9.5,  d: 4.3, p: true,  wa: true,  st: "free",     hrs: 76,  note: "Seglar mot Ven i helgen." },
      { id: "D-05", pier: "D", side: "south", idx: 0, n: 4, w: 3.0, l: 9.0,  d: 4.0, p: true,  wa: false, st: "occupied", hrs: 0,   note: "" },
      { id: "D-06", pier: "D", side: "south", idx: 1, n: 4, w: 3.0, l: 9.0,  d: 4.1, p: true,  wa: false, st: "occupied", hrs: 0,   note: "" },
      { id: "D-07", pier: "D", side: "south", idx: 2, n: 4, w: 3.0, l: 9.5,  d: 4.2, p: true,  wa: true,  st: "free",     hrs: 15,  note: "" },
      { id: "D-08", pier: "D", side: "south", idx: 3, n: 4, w: 3.0, l: 9.5,  d: 4.3, p: false, wa: false, st: "occupied", hrs: 0,   note: "" },

      // Brygga E (3.0m)
      { id: "E-01", pier: "E", side: "north", idx: 0, n: 4, w: 3.0, l: 9.0,  d: 3.8, p: true,  wa: false, st: "free",     hrs: 24,  note: "Lugn plats nära södra kajen." },
      { id: "E-02", pier: "E", side: "north", idx: 1, n: 4, w: 3.0, l: 9.0,  d: 3.9, p: false, wa: false, st: "occupied", hrs: 0,   note: "" },
      { id: "E-03", pier: "E", side: "north", idx: 2, n: 4, w: 3.0, l: 9.0,  d: 4.0, p: true,  wa: true,  st: "occupied", hrs: 0,   note: "" },
      { id: "E-04", pier: "E", side: "north", idx: 3, n: 4, w: 3.0, l: 9.5,  d: 4.1, p: true,  wa: true,  st: "free",     hrs: 1.5, note: "Kortare kvällstur." },
      { id: "E-05", pier: "E", side: "south", idx: 0, n: 4, w: 3.0, l: 8.5,  d: 3.8, p: false, wa: false, st: "occupied", hrs: 0,   note: "" },
      { id: "E-06", pier: "E", side: "south", idx: 1, n: 4, w: 3.0, l: 9.0,  d: 3.9, p: true,  wa: false, st: "free",     hrs: 45,  note: "Nära Kvickbron och centrum." },
      { id: "E-07", pier: "E", side: "south", idx: 2, n: 4, w: 3.0, l: 9.0,  d: 4.0, p: true,  wa: false, st: "occupied", hrs: 0,   note: "" },
      { id: "E-08", pier: "E", side: "south", idx: 3, n: 4, w: 3.0, l: 9.5,  d: 4.1, p: true,  wa: true,  st: "occupied", hrs: 0,   note: "" },

      // Brygga F (2.5m)
      { id: "F-01", pier: "F", side: "north", idx: 0, n: 4, w: 2.5, l: 7.5,  d: 3.5, p: false, wa: false, st: "occupied", hrs: 0,   note: "" },
      { id: "F-02", pier: "F", side: "north", idx: 1, n: 4, w: 2.5, l: 7.5,  d: 3.6, p: true,  wa: false, st: "free",     hrs: 28,  note: "Passar mindre motorbåt/dagkryssare." },
      { id: "F-03", pier: "F", side: "north", idx: 2, n: 4, w: 2.5, l: 8.0,  d: 3.7, p: false, wa: false, st: "occupied", hrs: 0,   note: "" },
      { id: "F-04", pier: "F", side: "north", idx: 3, n: 4, w: 2.5, l: 8.0,  d: 3.8, p: true,  wa: true,  st: "free",     hrs: 62,  note: "Närmast promenaden mot city!" },
      { id: "F-05", pier: "F", side: "south", idx: 0, n: 4, w: 2.5, l: 7.0,  d: 3.5, p: false, wa: false, st: "occupied", hrs: 0,   note: "" },
      { id: "F-06", pier: "F", side: "south", idx: 1, n: 4, w: 2.5, l: 7.5,  d: 3.6, p: false, wa: false, st: "occupied", hrs: 0,   note: "" },
      { id: "F-07", pier: "F", side: "south", idx: 2, n: 4, w: 2.5, l: 7.5,  d: 3.7, p: true,  wa: false, st: "free",     hrs: 17,  note: "" },
      { id: "F-08", pier: "F", side: "south", idx: 3, n: 4, w: 2.5, l: 8.0,  d: 3.8, p: true,  wa: false, st: "occupied", hrs: 0,   note: "" }
    ];

    return blueprint.map((b) => {
      const pier = PIERS.find((p) => p.id === b.pier);
      const coords = berthCoords(pier, b.side, b.idx, b.n);
      return {
        id: b.id, pier: b.pier, side: b.side,
        lat: coords[0], lon: coords[1],
        maxWidth: b.w, maxLength: b.l, depth: b.d, maxWeight: 8,
        power: b.p, water: b.wa,
        status: b.st, freeUntil: b.st === "free" ? h(b.hrs) : null,
        note: b.note, guest: null
      };
    });
  }

  function defaultState() {
    return {
      mode: "guest",
      subview: "harbor",
      mapLayer: "sat",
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
      if (!parsed || !Array.isArray(parsed.berths) || parsed.berths.length !== 54) return defaultState();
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

  // Leaflet state
  let map = null;
  let satLayer = null;
  let osmLayer = null;
  const berthMarkers = new Map();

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

  function fmtNum(n) { return String(Number(n).toFixed(1)).replace(".", ","); }
  function pad2(n) { return String(n).padStart(2, "0"); }
  function escapeHtml(str) { return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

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
    const tomorrow = new Date(now); tomorrow.setDate(now.getDate() + 1);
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
    const tomorrow = new Date(now); tomorrow.setDate(now.getDate() + 1);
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

  // ==================== LEAFLET REAL HARBOR MAP ====================
  function initHarborMap() {
    if (map || typeof L === "undefined") return;
    map = L.map("harborMap", {
      center: HARBOR_CENTER,
      zoom: HARBOR_ZOOM,
      minZoom: 15,
      maxZoom: 20,
      zoomControl: false,
      zoomSnap: 0.25,
      attributionControl: true
    });

    L.control.zoom({ position: "bottomright" }).addTo(map);

    satLayer = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 20, maxNativeZoom: 19, attribution: "Esri · OSM · HYC"
    });

    osmLayer = L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      maxZoom: 20, maxNativeZoom: 19, attribution: "CARTO · OSM · HYC"
    });

    if (state.mapLayer === "map") osmLayer.addTo(map);
    else satLayer.addTo(map);

    // Draw crisp vector pier geometry directly from OpenStreetMap so piers are 100% clear even offline
    PIERS.forEach((pier) => {
      L.polyline(pier.line, { color: "#0f172a", weight: 9, opacity: 0.85, lineCap: "round" }).addTo(map);
      L.polyline(pier.line, { color: "#cbd5e1", weight: 4.5, opacity: 0.95, lineCap: "round" }).addTo(map);
      if (pier.head) {
        L.polyline(pier.head, { color: "#0f172a", weight: 8, opacity: 0.85, lineCap: "round" }).addTo(map);
        L.polyline(pier.head, { color: "#38bdf8", weight: 4, opacity: 0.95, lineCap: "round" }).addTo(map);
      }
      L.marker(pier.labelPos, {
        interactive: false,
        zIndexOffset: 200,
        icon: L.divIcon({ className: "berth-marker-wrap", html: '<div class="pier-letter-badge">' + pier.id + "</div>", iconSize: [0, 0] })
      }).addTo(map);
    });

    // Landmarks
    LANDMARKS.forEach((lm) => {
      L.marker(lm.pos, {
        interactive: false,
        icon: L.divIcon({ className: "berth-marker-wrap", html: '<div class="landmark-tag">' + lm.text + "</div>", iconSize: [0, 0] })
      }).addTo(map);
    });

    // Create clickable berth markers
    state.berths.forEach((b) => {
      const marker = L.marker([b.lat, b.lon], { icon: buildBerthIcon(b) }).addTo(map);
      marker.on("click", () => {
        activeModalBerthId = b.id;
        renderModal();
      });
      berthMarkers.set(b.id, marker);
    });
  }

  function buildBerthIcon(berth) {
    const st = getEffectiveStatus(berth);
    const filterActive = hasAnyFilterActive();
    const dimmed = filterActive && !passesFilters(berth);
    const highlighted = highlightedBerthId === berth.id;
    const cls = "berth-dot status-" + st + (dimmed ? " dimmed" : "") + (highlighted ? " highlighted" : "");
    return L.divIcon({
      className: "berth-marker-wrap",
      html: '<div class="' + cls + '" data-map-berth="' + berth.id + '">' + berth.id + "</div>",
      iconSize: [0, 0]
    });
  }

  function updateHarborMapMarkers() {
    if (!map) return;
    state.berths.forEach((b) => {
      const marker = berthMarkers.get(b.id);
      if (!marker) return;
      marker.setIcon(buildBerthIcon(b));
      const st = getEffectiveStatus(b);
      const z = highlightedBerthId === b.id ? 900 : (st === "free" || st === "short" ? 400 : 100);
      marker.setZIndexOffset(z);
    });
  }

  function setMapLayer(layerName) {
    state.mapLayer = layerName;
    saveState();
    document.getElementById("btnLayerSat").classList.toggle("active", layerName === "sat");
    document.getElementById("btnLayerMap").classList.toggle("active", layerName === "map");
    if (!map) return;
    if (layerName === "sat") {
      if (map.hasLayer(osmLayer)) map.removeLayer(osmLayer);
      if (!map.hasLayer(satLayer)) satLayer.addTo(map);
    } else {
      if (map.hasLayer(satLayer)) map.removeLayer(satLayer);
      if (!map.hasLayer(osmLayer)) osmLayer.addTo(map);
    }
  }

  function zoomToPier(pierId) {
    const pier = PIERS.find((p) => p.id === pierId);
    if (!pier || !map) return;
    const midLat = (pier.root[0] + pier.tip[0]) / 2;
    const midLon = (pier.root[1] + pier.tip[1]) / 2;
    map.setView([midLat, midLon], 18.6, { animate: true });
  }

  // ==================== RENDERING ====================
  function renderSummary() {
    let free = 0, short = 0, occupied = 0, guest = 0, matchingFree = 0;
    for (const b of state.berths) {
      const st = getEffectiveStatus(b);
      if (st === "free") free++;
      else if (st === "short") short++;
      else if (st === "guest") guest++;
      else occupied++;
      if ((st === "free" || st === "short") && passesFilters(b)) matchingFree++;
    }
    let html = '<span class="sum-item green"><i class="dot green"></i>' + free + " lediga nu</span>"
      + '<span class="sum-item amber"><i class="dot amber"></i>' + short + " korttid (&lt;3h)</span>"
      + '<span class="sum-item red"><i class="dot red"></i>' + occupied + " upptagna</span>";
    if (guest > 0) html += '<span class="sum-item blue"><i class="dot blue"></i>' + guest + " gäst</span>";
    document.getElementById("summaryStrip").innerHTML = html;
    const mc = document.getElementById("matchCounter");
    mc.textContent = hasAnyFilterActive() ? matchingFree + " lediga passar" : "";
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
      if (p === "day" && f.width === 2.5 && f.length === 7 && f.depth === 1.5) active = true;
      if (p === "sail" && f.width === 3.4 && f.length === 10 && f.depth === 2.1) active = true;
      if (p === "big" && f.width === 4.1 && f.length === 12 && f.depth === 2.7) active = true;
      btn.classList.toggle("active", active);
    });
  }

  function renderPierSchematic() {
    const container = document.getElementById("pierMapContainer");
    const filterActive = hasAnyFilterActive();
    container.innerHTML = PIERS.map((pier) => {
      const pierBerths = state.berths.filter((b) => b.pier === pier.id);
      const north = pierBerths.filter((b) => b.side === "north");
      const south = pierBerths.filter((b) => b.side === "south");
      const freeCount = pierBerths.filter((b) => { const s = getEffectiveStatus(b); return s === "free" || s === "short"; }).length;
      const rowCls = north.length === 3 ? " cols-3" : "";
      const renderTile = (b) => {
        const st = getEffectiveStatus(b);
        const dimmed = filterActive && !passesFilters(b);
        let timeText = "Upptagen";
        if (st === "free" || st === "short") timeText = formatUntilShort(b.freeUntil);
        else if (st === "guest") timeText = (b.guest && b.guest.boatName) ? b.guest.boatName : "Gäst";
        return '<button type="button" class="berth-tile status-' + st + (dimmed ? " dimmed" : "") + '" data-berth-id="' + b.id + '">'
          + '<span class="berth-top"><span class="berth-id">' + b.id + "</span>" + (b.power ? '<span class="berth-power">⚡</span>' : "") + "</span>"
          + '<span class="berth-time">' + escapeHtml(timeText) + "</span>"
          + '<span class="berth-dim-mini">' + fmtNum(b.maxWidth) + "m · " + fmtNum(b.depth) + "d</span>"
          + "</button>";
      };
      return '<article class="pier-block" id="pier-' + pier.id + '">'
        + '<div class="pier-header"><h2 class="pier-name">' + pier.name + '</h2><span class="pier-meta">' + freeCount + " lediga · " + pier.shortDesc.split("·")[0].trim() + "</span></div>"
        + '<div class="berth-row north' + rowCls + '">' + north.map(renderTile).join("") + "</div>"
        + '<div class="pier-walkway"><span>Brygga ' + pier.id + "</span><span>Y-bommar</span></div>"
        + '<div class="berth-row south' + rowCls + '">' + south.map(renderTile).join("") + "</div>"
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
      container.innerHTML = '<div class="empty-state">Inga lediga platser matchar dina nuvarande båtmått/filter.</div>';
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
      guestNotice.innerHTML = "🔵 <strong>En gäst ligger på din plats just nu</strong> (" + escapeHtml(berth.guest.boatName || "Gästbåt") + ", planerad avgång " + formatUntilFull(berth.guest.departAt) + ").";
    } else {
      guestNotice.hidden = true;
    }

    document.getElementById("ownerCustomUntil").value = toLocalDatetimeInputValue(berth.freeUntil);
    const noteInput = document.getElementById("ownerNoteInput");
    if (document.activeElement !== noteInput) noteInput.value = berth.note || "";

    document.getElementById("ownerGuestPreview").innerHTML =
      '<div><div style="font-weight:800;font-size:15px;">' + berth.id + ' <span class="status-pill ' + st + '" style="margin-left:6px;">' + statusLabel(st) + "</span></div>"
      + '<div style="font-size:12px;color:#94a3b8;margin-top:3px;">' + (isGreen ? "Ledig t.o.m. " + formatUntilFull(berth.freeUntil) + " (" + formatCountdown(berth.freeUntil) + ")" : (st === "guest" ? "Markerad som upptagen av gäst" : "Visas som röd / upptagen på hamnkartan")) + "</div>"
      + (berth.note ? '<div style="font-size:12px;color:#cbd5e1;margin-top:3px;font-style:italic;">“' + escapeHtml(berth.note) + "”</div>" : "")
      + "</div>";
  }

  function renderModal() {
    const backdrop = document.getElementById("berthModalBackdrop");
    if (!activeModalBerthId) { backdrop.hidden = true; return; }
    const berth = getBerthById(activeModalBerthId);
    const st = getEffectiveStatus(berth);
    const pier = PIERS.find((p) => p.id === berth.pier);
    const sideText = berth.pier === "N" ? (berth.side === "north" ? "Västra sidan" : "Östra sidan") : (berth.side === "north" ? "Norra sidan" : "Södra sidan");
    const fit = checkBoatFit(berth);
    const hasDims = state.filters.width > 0 || state.filters.length > 0 || state.filters.depth > 0;

    document.getElementById("modalBerthTitle").textContent = berth.id;
    document.getElementById("modalPierName").textContent = (pier ? pier.name : "Brygga " + berth.pier) + " · " + sideText;
    const badge = document.getElementById("modalStatusBadge");
    badge.className = "status-pill " + st;
    badge.textContent = statusLabel(st);

    let timeBanner = "";
    if (st === "free" || st === "short") {
      timeBanner = '<div class="modal-time-banner"><div class="modal-time-main">🟢 Ledig t.o.m. ' + formatUntilFull(berth.freeUntil) + '</div><div class="modal-time-sub">' + formatCountdown(berth.freeUntil) + "</div></div>";
    } else if (st === "guest") {
      timeBanner = '<div class="modal-time-banner"><div class="modal-time-main">🔵 Gäst incheckad: ' + escapeHtml(berth.guest.boatName || "Gästbåt") + '</div><div class="modal-time-sub">Planerad avgång ' + formatUntilFull(berth.guest.departAt) + "</div></div>";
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
      + '<div class="spec-box"><div class="spec-box-label">Djup / Maxvikt</div><div class="spec-box-val">' + fmtNum(berth.depth) + " m · " + berth.maxWeight + " t</div></div>"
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

    document.getElementById("harborSubview").hidden = state.subview !== "harbor";
    document.getElementById("pierSubview").hidden = state.subview !== "pier";
    document.getElementById("listSubview").hidden = state.subview !== "list";

    document.querySelectorAll(".subview-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-subview") === state.subview);
    });
    document.querySelectorAll(".sort-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-sort") === state.listSort);
    });

    if (isGuest && state.subview === "harbor") {
      initHarborMap();
      if (map) setTimeout(() => map.invalidateSize(), 50);
    }
  }

  function renderAll() {
    renderModeAndSubviews();
    renderSummary();
    renderFilterControls();
    updateHarborMapMarkers();
    renderPierSchematic();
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
    if (preset === "overnight") { d.setDate(d.getDate() + 1); d.setHours(12, 0, 0, 0); return d.toISOString(); }
    if (preset === "weekend") {
      const day = d.getDay();
      const daysUntilSun = day === 0 ? (d.getHours() < 16 ? 0 : 7) : 7 - day;
      d.setDate(d.getDate() + daysUntilSun); d.setHours(18, 0, 0, 0);
      return d.toISOString();
    }
    if (preset === "3days") return new Date(now.getTime() + 72 * 3600 * 1000).toISOString();
    if (preset === "1week") return new Date(now.getTime() + 7 * 24 * 3600 * 1000).toISOString();
    return new Date(now.getTime() + 24 * 3600 * 1000).toISOString();
  }

  // ==================== EVENTS ====================
  document.querySelectorAll(".mode-tab").forEach((tab) => {
    tab.addEventListener("click", () => { state.mode = tab.getAttribute("data-mode"); saveState(); renderAll(); });
  });

  document.querySelectorAll(".subview-tab").forEach((btn) => {
    btn.addEventListener("click", () => { state.subview = btn.getAttribute("data-subview"); saveState(); renderAll(); });
  });

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    state = defaultState();
    activeModalBerthId = null;
    highlightedBerthId = null;
    saveState();
    renderAll();
    renderModal();
    if (map) map.setView(HARBOR_CENTER, HARBOR_ZOOM);
    showToast("Demodata återställd");
  });

  document.getElementById("btnLayerSat").addEventListener("click", () => setMapLayer("sat"));
  document.getElementById("btnLayerMap").addEventListener("click", () => setMapLayer("map"));
  document.getElementById("btnCenterMap").addEventListener("click", () => {
    if (map) map.setView(HARBOR_CENTER, HARBOR_ZOOM, { animate: true });
  });
  document.querySelectorAll("[data-zoom-pier]").forEach((btn) => {
    btn.addEventListener("click", () => zoomToPier(btn.getAttribute("data-zoom-pier")));
  });

  document.getElementById("filterWidth").addEventListener("input", (e) => { state.filters.width = parseFloat(e.target.value) || 0; saveState(); renderAll(); });
  document.getElementById("filterLength").addEventListener("input", (e) => { state.filters.length = parseFloat(e.target.value) || 0; saveState(); renderAll(); });
  document.getElementById("filterDepth").addEventListener("input", (e) => { state.filters.depth = parseFloat(e.target.value) || 0; saveState(); renderAll(); });

  document.querySelectorAll("[data-boat-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.getAttribute("data-boat-preset");
      if (p === "none") { state.filters.width = 0; state.filters.length = 0; state.filters.depth = 0; }
      else if (p === "day") { state.filters.width = 2.5; state.filters.length = 7; state.filters.depth = 1.5; }
      else if (p === "sail") { state.filters.width = 3.4; state.filters.length = 10; state.filters.depth = 2.1; }
      else if (p === "big") { state.filters.width = 4.1; state.filters.length = 12; state.filters.depth = 2.7; }
      saveState();
      renderAll();
    });
  });

  document.getElementById("toggleOnlyFree").addEventListener("click", () => { state.filters.onlyFree = !state.filters.onlyFree; saveState(); renderAll(); });
  document.getElementById("togglePower").addEventListener("click", () => { state.filters.powerOnly = !state.filters.powerOnly; saveState(); renderAll(); });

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
      berth.status = "occupied"; berth.freeUntil = null; berth.guest = null;
      showToast(berth.id + " vänd till RÖD (Upptagen)");
    } else {
      berth.status = "free"; berth.guest = null; berth.freeUntil = computePresetIso("overnight");
      showToast(berth.id + " vänd till GRÖN (Ledig)");
    }
    saveState(); renderAll();
  });

  document.querySelectorAll(".dur-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const berth = getBerthById(state.ownerBerthId);
      berth.status = "free"; berth.guest = null;
      berth.freeUntil = computePresetIso(btn.getAttribute("data-preset"));
      saveState(); renderAll();
      showToast(berth.id + " satt ledig t.o.m. " + formatUntilFull(berth.freeUntil));
    });
  });

  document.getElementById("ownerCustomUntil").addEventListener("change", (e) => {
    const parsed = new Date(e.target.value);
    if (Number.isNaN(parsed.getTime())) return;
    const berth = getBerthById(state.ownerBerthId);
    berth.status = "free"; berth.guest = null; berth.freeUntil = parsed.toISOString();
    saveState(); renderAll();
    showToast(berth.id + " uppdaterad till " + formatUntilFull(berth.freeUntil));
  });

  document.getElementById("ownerNoteInput").addEventListener("input", (e) => {
    const berth = getBerthById(state.ownerBerthId);
    berth.note = e.target.value; saveState(); renderOwnerView(); renderBerthList();
  });

  document.getElementById("jumpToMapBtn").addEventListener("click", () => {
    const berth = getBerthById(state.ownerBerthId);
    state.mode = "guest";
    state.subview = "harbor";
    highlightedBerthId = berth.id;
    saveState();
    renderAll();
    setTimeout(() => {
      if (map) map.setView([berth.lat, berth.lon], 19, { animate: true });
    }, 80);
    setTimeout(() => {
      highlightedBerthId = null;
      updateHarborMapMarkers();
    }, 3600);
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  renderAll();
})();
