"use strict";
(() => {
  /* ================= Programme semi-marathon ================= */
  const START = new Date(2026, 11, 7);   // lundi, semaine 1
  const RACE = new Date(2027, 4, 2);     // dimanche, semaine 21
  const RUN = [, ["2 min / 1 min marche × 6", "2 min / 1 min marche × 6", "3 min / 1 min marche × 5"], ["3 min / 1 min marche × 5", "3 min / 1 min marche × 5", "5 min / 1 min marche × 4"], ["5 min / 1 min marche × 4", "5 min / 1 min marche × 4", "8 min / 1 min marche × 3"], ["5 min / 1 min marche × 3", "5 min / 1 min marche × 3", "10 min / 2 min marche × 2"], ["10 min / 1 min marche × 2", "10 min / 1 min marche × 2", "20 min sans t'arrêter"], ["25 min", "20 min + 4 accélérations", "30 min"], ["25 min", "25 min + 4 accélérations", "35 min"], ["20 min", "20 min", "30 min"], ["30 min", "25 min, dont 6 × (30 s vite + 1 min 30 lent)", "45 min (≈ 6–7 km)"], ["30 min", "Test 5 km : 10 min échauffement puis 5 km le plus vite possible, régulier", "50 min"], ["35 min", "3 × 5 min vite, 2 min lent entre", "1h (≈ 9 km)"], ["40 min", "4 × 5 min vite, 2 min lent entre", "1h10 (≈ 10–11 km)"], ["40 min", "8 × 1 min très vite, 1 min lent entre", "1h20 (≈ 12 km)"], ["30 min", "30 min + 6 accélérations", "1h"], ["40 min", "2 × 10 min vite, 3 min lent entre", "1h30 (≈ 14 km)"], ["45 min", "10 × 1 min très vite, 1 min lent entre", "1h40 (≈ 15–16 km)"], ["40 min", "Test 10 km : le plus vite possible, régulier", "1h20 tranquille"], ["45 min", "3 × 12 min allure course, 2 min lent entre", "1h50, dont les 20 dernières min en allure course"], ["45 min", "2 × 15 min allure course, 3 min lent entre", "1h50 à 2h tranquille : ta plus longue sortie"], ["35 min", "3 × 8 min allure course", "1h tranquille"], ["30 min + 4 accélérations", "20 min, dont 3 × 2 min allure course", "Repos : la course est demain"]];
  const EASY = [4, 8, 14, 20];
  const PHASES = ["Apprendre à courir", "Courir sans s'arrêter", "Endurance et vitesse", "Préparer le jour J"];
  const PH_START = [1, 5, 11, 17], PH_END = [4, 10, 16, 21];
  const phaseOf = w => PH_END.findIndex(e => w <= e);
  const BIKE = w => (w <= 4 || w >= 20) ? "30 min" : w <= 13 ? "45 min" : "1h";
  const DUO_FROM = "2026-12-08"; // Duolingo ajouté ce jour-là : les jours d'avant ne sont pas concernés
  const AFTER = "Après : 5 min de marche + étirements.";

  /* ================= Dates ================= */
  const DN = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  const DS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
  const MN = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const MS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const pad = n => String(n).padStart(2, "0");
  const key = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const fromKey = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
  const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const strip = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = (a, b) => Math.round((strip(a) - strip(b)) / 864e5);
  const weekOf = d => { const n = diffDays(d, START); return n < 0 ? 0 : Math.floor(n / 7) + 1; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isDayKey = k => /^\d{4}-\d\d-\d\d$/.test(k);

  /* ================= Stockage (compatible avec l'ancienne version) ================= */
  const LS = "majournee";
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  let store = (() => { try { const s = JSON.parse(lsGet(LS) || "{}"); return s && typeof s === "object" && !Array.isArray(s) ? s : {}; } catch (e) { return {}; } })();
  const save = () => lsSet(LS, JSON.stringify(store));
  const EMPTY = { done: {}, extra: [] };
  const peek = k => store[k] || EMPTY;
  const day = k => {
    const D = store[k] || (store[k] = {});
    D.done = D.done || {}; D.extra = D.extra || [];
    return D;
  };
  if (!store._since || !isDayKey(store._since)) { store._since = key(new Date()); save(); }
  const since = () => fromKey(store._since);

  /* ================= Icônes ================= */
  const I = {
    run: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
    gym: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
    bike: '<circle cx="5.5" cy="16" r="3.5"/><circle cx="18.5" cy="16" r="3.5"/><path d="M5.5 16 9 9h6l3.5 7M9 9l3 7h-6.5M13.5 6H16"/>',
    rest: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    race: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    prep: '<path d="M4 7h16v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    study: '<path d="M4 19.5V5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h14"/>',
    care: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    lang: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8.5 13 11 8l2.5 5M9.3 11.5h3.4"/>',
    own: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'
  };
  const icon = k => '<svg viewBox="0 0 24 24" aria-hidden="true">' + (I[k] || I.own) + "</svg>";
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  /* ================= Tâches d'un jour ================= */
  function sport(d) {
    const w = weekOf(d), wd = d.getDay();
    if (w < 1 || w > 21) return null;
    const r = RUN[w], last = w === 21;
    switch (wd) {
      case 1: return last
        ? { id: "salle", kind: "gym", t: "Exercices chevilles", m: "10 min", d: "Pas de muscu cette semaine." }
        : { id: "salle", kind: "gym", t: "Salle : jambes", d: "Rameur 8 min + exercices chevilles + muscu jambes" + (w >= 17 ? " (charges plus légères, 2 séries)." : ".") };
      case 2: return { id: "run", kind: "run", t: "Course tranquille", m: r[0], d: AFTER, pain: true };
      case 3: return { id: "velo", kind: "bike", t: "Vélo tranquille", m: BIKE(w), d: "Tu dois pouvoir parler." };
      case 4: return { id: "run", kind: "run", t: "Course", m: r[1], d: (w >= 11 ? "10 min tranquille avant et après. " : "") + AFTER, pain: true };
      case 5: return last
        ? { id: "salle", kind: "gym", t: "Haut du corps léger, ou repos", m: "30 min" }
        : { id: "salle", kind: "gym", t: "Salle : haut du corps + gainage", d: "Rameur 8 min + exercices chevilles + haut du corps + gainage." };
      case 6: return last
        ? { id: "prep", kind: "prep", t: "Repos + préparer dossard, tenue, gels", d: "Dîner pâtes ou riz, coucher tôt." }
        : { id: "run", kind: "run", t: "Sortie longue", m: r[2], d: "Toujours tranquille. " + (w >= 11 ? "Emporte de l'eau. " : "") + AFTER, pain: true };
      default: return last
        ? { id: "race", kind: "race", t: "Semi-marathon", m: "21,1 km", d: "Km 1 à 5 plus lent que prévu. Tu vas y arriver.", pain: true }
        : { id: "repos", kind: "rest", t: "Repos, ou piscine tranquille", m: "30 min", d: "Optionnel : coche si tu as bien récupéré." };
    }
  }
  function tasks(d) {
    const T = [], s = sport(d);
    if (s) T.push(Object.assign({ g: "Sport" }, s));
    if (key(d) >= DUO_FROM) T.push({ id: "duo", g: "Chaque jour", kind: "lang", t: "Duolingo anglais", m: "1 leçon minimum", d: "Garde ta série." });
    T.push({ id: "rev", g: "Chaque jour", kind: "study", t: "Révisions", m: "1h", d: "École ou avion : choisis la matière du jour." });
    T.push({ id: "soins", g: "Chaque jour", kind: "care", t: "Routine soin", d: "Tous les jours." });
    (peek(key(d)).extra || []).forEach(x => T.push({ id: "x" + x.id, g: "Mes ajouts", kind: "own", t: x.t, own: x.id }));
    return T;
  }
  const status = d => { const T = tasks(d), dn = peek(key(d)).done || {}; return { n: T.filter(t => dn[t.id]).length, all: T.length }; };
  const isFull = d => { const s = status(d); return s.all > 0 && s.n === s.all; };

  /* ================= État de l'interface ================= */
  const $ = id => document.getElementById(id);
  let cur = strip(new Date());
  let tab = location.hash.slice(1) || lsGet("mj_tab") || "today";
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  if (!["today", "plan", "stats"].includes(tab)) tab = "today";
  let lastToday = key(new Date());

  /* ================= Vue Aujourd'hui ================= */
  function renderToday(dir) {
    const today = strip(new Date()), k = key(cur), w = weekOf(cur), isToday = k === key(today);
    const mon = add(cur, -((cur.getDay() + 6) % 7));

    $("week").innerHTML = [0, 1, 2, 3, 4, 5, 6].map(i => {
      const d = add(mon, i), dk = key(d);
      let dot = "";
      if (d < today && d >= since()) dot = isFull(d) ? '<i class="done"></i>' : '<i class="miss"></i>';
      else if (isFull(d)) dot = '<i class="done"></i>';
      const cls = ["d", dk === k ? "on" : "", dk === key(today) ? "is-today" : ""].join(" ").trim();
      return `<button class="${cls}" data-k="${dk}" aria-label="${DN[d.getDay()]} ${d.getDate()} ${MN[d.getMonth()]}"${dk === k ? ' aria-current="date"' : ""}><small>${DS[d.getDay()].slice(0, 3)}</small><b>${d.getDate()}</b>${dot}</button>`;
    }).join("");

    $("weekLab").textContent = w >= 1 && w <= 21 ? `Semaine ${w}/21${EASY.includes(w) ? " · facile" : ""}` : w > 21 ? "Programme terminé" : "Avant le programme";
    const left = diffDays(RACE, today);
    $("countdown").textContent = left > 1 ? `J-${left} avant le semi` : left === 1 ? "Course demain" : left === 0 ? "Jour de course" : "Semi bouclé";
    $("dayTitle").textContent = isToday ? "Aujourd'hui" : diffDays(cur, today) === 1 ? "Demain" : diffDays(cur, today) === -1 ? "Hier" : DN[cur.getDay()];
    $("daySub").textContent = cap(DN[cur.getDay()]) + " " + cur.getDate() + " " + MN[cur.getMonth()];

    const p = w >= 1 && w <= 21 ? phaseOf(w) : -1;
    $("phases").innerHTML = PHASES.map((_, i) => {
      const len = PH_END[i] - PH_START[i] + 1;
      const f = w > 21 ? 1 : Math.max(0, Math.min(1, (w - PH_START[i] + 1) / len));
      return `<div><span style="width:${(f * 100).toFixed(1)}%"></span></div>`;
    }).join("");
    $("phaseLab").textContent = p >= 0 ? `Étape ${p + 1} · ${PHASES[p]}` : w > 21 ? "Programme terminé, bravo" : "Le programme démarre le 7 décembre";

    const T = tasks(cur), dn = peek(k).done || {}, n = T.filter(t => dn[t.id]).length;
    $("pct").textContent = n + "/" + T.length;
    $("arc").style.strokeDashoffset = (113.1 * (1 - (T.length ? n / T.length : 0))).toFixed(2);
    $("bib").classList.toggle("done", T.length > 0 && n === T.length);
    $("backToday").hidden = isToday;

    // Jours passés non terminés (3 derniers jours)
    const miss = [];
    for (let i = 1; i <= 3; i++) {
      const d = add(today, -i);
      if (d < since()) break;
      const s = status(d);
      if (s.n < s.all) miss.push({ k: key(d), label: DN[d.getDay()] + " " + d.getDate(), left: s.all - s.n });
    }
    const al = $("alert");
    if (isToday && miss.length) {
      al.hidden = false;
      al.innerHTML = "Pas terminé : " + miss.map(m => `<button data-k="${m.k}">${m.label}</button> (${m.left})`).join(", ") + ".";
    } else al.hidden = true;

    const D = peek(k);
    $("list").innerHTML = ["Sport", "Chaque jour", "Mes ajouts"].map(g => {
      const L = T.filter(t => t.g === g);
      if (!L.length) return "";
      const gd = L.filter(t => dn[t.id]).length;
      return `<div class="grp"><h2>${g}<small>${gd}/${L.length}</small></h2>${L.map(t => {
        const ok = !!dn[t.id];
        let pain = "";
        if (t.pain) {
          pain = `<div class="pain"><p>Douleur cheville après la séance${typeof D.pain === "number" ? " : " + D.pain + "/10" : ""}</p><div class="pain-scale">${Array.from({ length: 11 }, (_, v) =>
            `<button type="button" data-pain="${v}" class="lv${v <= 2 ? 0 : v <= 5 ? 1 : 2}${D.pain === v ? " sel" : ""}" aria-label="Douleur ${v} sur 10" aria-pressed="${D.pain === v}">${v}</button>`).join("")}</div></div>`;
        }
        return `<div class="task k-${t.kind}${ok ? " ok" : ""}"><div class="task-row"><label class="task-main"><input type="checkbox" data-id="${esc(t.id)}"${ok ? " checked" : ""}><span class="ico">${icon(t.kind)}</span><span class="tx"><span class="ti">${esc(t.t)}</span>${t.m ? `<span class="me">${esc(t.m)}</span>` : ""}${t.d ? `<span class="de">${esc(t.d)}</span>` : ""}</span></label>${t.own ? `<button type="button" class="del" data-own="${esc(t.own)}" aria-label="Supprimer « ${esc(t.t)} »">${X}</button>` : ""}</div>${pain}</div>`;
      }).join("")}</div>`;
    }).join("");

    if (dir) {
      const l = $("list");
      l.classList.remove("slide-l", "slide-r");
      void l.offsetWidth;
      l.classList.add(dir > 0 ? "slide-l" : "slide-r");
    }
  }

  /* ================= Vue Programme ================= */
  function renderPlan() {
    const today = strip(new Date()), tw = weekOf(today);
    $("plan").innerHTML = PHASES.map((name, i) => {
      let html = `<h2 class="phase-h"><span>Étape ${i + 1} · semaines ${PH_START[i]} à ${PH_END[i]}</span>${name}</h2>`;
      for (let w = PH_START[i]; w <= PH_END[i]; w++) {
        const mon = add(START, (w - 1) * 7), sun = add(mon, 6);
        let done = 0, total = 0;
        const rows = [0, 1, 2, 3, 4, 5, 6].map(j => {
          const d = add(mon, j), s = sport(d), ok = !!(peek(key(d)).done || {})[s.id];
          if (s.kind !== "rest") { total++; if (ok) done++; }
          return `<li class="${ok ? "ok" : ""}${s.kind === "race" ? " is-race" : ""}"><button data-k="${key(d)}"><span class="wd">${DS[d.getDay()]} ${d.getDate()}</span><span class="wt"><b>${esc(s.t)}</b>${s.m ? ` <em>· ${esc(s.m)}</em>` : ""}</span><span class="wc" aria-label="${ok ? "fait" : "à faire"}"></span></button></li>`;
        }).join("");
        const dates = mon.getMonth() === sun.getMonth()
          ? `${mon.getDate()} – ${sun.getDate()} ${MS[sun.getMonth()]}`
          : `${mon.getDate()} ${MS[mon.getMonth()]} – ${sun.getDate()} ${MS[sun.getMonth()]}`;
        html += `<details class="wk${w === tw ? " cur" : ""}"${w === tw ? " open" : ""}><summary><span class="wk-n">S${w}</span><span class="wk-dates">${dates}</span>${w === tw ? '<span class="tag now">En cours</span>' : EASY.includes(w) ? '<span class="tag">Facile</span>' : ""}<span class="wk-prog${done === total ? " full" : ""}">${done}/${total}</span></summary><ol class="wk-days">${rows}</ol></details>`;
      }
      return html;
    }).join("");
  }

  /* ================= Vue Progrès ================= */
  function computeStats() {
    const today = strip(new Date()), s = since(), tk = key(today);
    let full = 0, counted = 0, sessDone = 0, sessTot = 0;
    for (let d = s; d <= today; d = add(d, 1)) {
      const k = key(d), T = tasks(d), dn = peek(k).done || {}, n = T.filter(t => dn[t.id]).length;
      const done = T.length > 0 && n === T.length;
      if (k !== tk || done) { counted++; if (done) full++; }
      T.filter(t => t.g === "Sport" && t.kind !== "rest").forEach(t => {
        if (k !== tk || dn[t.id]) { sessTot++; if (dn[t.id]) sessDone++; }
      });
    }
    let streak = 0, d = isFull(today) ? today : add(today, -1);
    while (d >= s && isFull(d)) { streak++; d = add(d, -1); }
    const pains = Object.keys(store).filter(k => isDayKey(k) && typeof store[k].pain === "number").sort().map(k => ({ k, v: store[k].pain }));
    const tw = Math.min(weekOf(today), 21);
    const weeks = [];
    for (let w = 1; w <= 21; w++) {
      let dn = 0, tot = 0;
      for (let j = 0; j < 7; j++) {
        const dd = add(START, (w - 1) * 7 + j), sp = sport(dd);
        if (sp.kind === "rest") continue;
        tot++; if ((peek(key(dd)).done || {})[sp.id]) dn++;
      }
      weeks.push({ w, pct: dn / tot, future: w > tw, cur: w === tw });
    }
    return { full, counted, sessDone, sessTot, streak, pains, weeks };
  }

  function painChart(pains) {
    if (pains.length < 2) return `<p class="empty">${pains.length ? "Encore un relevé et ta courbe apparaît ici." : "Note ta douleur sous chaque course pour voir la courbe ici."}</p>`;
    const P = pains.slice(-20), W = 320, H = 150, L = 22, R = 8, Tp = 10, B = 24;
    const x = i => L + (P.length === 1 ? 0 : i * (W - L - R) / (P.length - 1));
    const y = v => Tp + (10 - v) * (H - Tp - B) / 10;
    const col = v => v <= 2 ? "var(--ok)" : v <= 5 ? "var(--amber)" : "var(--red)";
    const lbl = k => { const d = fromKey(k); return d.getDate() + " " + MS[d.getMonth()]; };
    let g = [0, 5, 10].map(v => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 3.5}" text-anchor="end">${v}</text>`).join("");
    g += `<polyline class="line" points="${P.map((p, i) => x(i).toFixed(1) + "," + y(p.v).toFixed(1)).join(" ")}"/>`;
    g += P.map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="4.5" fill="${col(p.v)}" stroke="var(--card)" stroke-width="2"><title>${lbl(p.k)} : ${p.v}/10</title></circle>`).join("");
    g += `<text x="${L}" y="${H - 6}">${lbl(P[0].k)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${lbl(P[P.length - 1].k)}</text>`;
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Douleur cheville sur les ${P.length} derniers relevés">${g}</svg>`;
  }

  function weekChart(weeks) {
    const W = 320, H = 120, B = 18, n = weeks.length, gap = 3, bw = (W - gap * (n - 1)) / n, top = 6;
    let g = "";
    weeks.forEach((wk, i) => {
      const x = i * (bw + gap), hMax = H - B - top;
      g += `<rect class="bar-bg" x="${x.toFixed(1)}" y="${top}" width="${bw.toFixed(1)}" height="${hMax}" rx="3"/>`;
      if (!wk.future && wk.pct > 0) {
        const h = Math.max(3, wk.pct * hMax);
        g += `<rect class="bar${wk.cur ? " cur" : ""}" x="${x.toFixed(1)}" y="${(top + hMax - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="3"><title>Semaine ${wk.w} : ${Math.round(wk.pct * 100)} %</title></rect>`;
      }
      if ([1, 5, 10, 15, 21].includes(wk.w)) g += `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 4}" text-anchor="middle">S${wk.w}</text>`;
    });
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Séances faites par semaine">${g}</svg>`;
  }

  function renderStats() {
    const s = computeStats();
    const left = diffDays(RACE, new Date());
    $("tiles").innerHTML = [
      `<div class="tile hl"><b>${s.streak}</b><span>jour${s.streak > 1 ? "s" : ""} complet${s.streak > 1 ? "s" : ""} d'affilée</span></div>`,
      `<div class="tile"><b>${s.full}<small>/${s.counted}</small></b><span>journées bouclées</span></div>`,
      `<div class="tile"><b>${s.sessDone}<small>/${s.sessTot}</small></b><span>séances de sport</span></div>`,
      `<div class="tile"><b>${left > 0 ? left : 0}</b><span>jours avant le semi</span></div>`
    ].join("");
    $("painChart").innerHTML = painChart(s.pains);
    $("weekChart").innerHTML = weekChart(s.weeks);
  }

  /* ================= Navigation ================= */
  function setTab(t) {
    tab = t; lsSet("mj_tab", t);
    document.querySelectorAll(".tabbar button").forEach(b => { if (b.dataset.tab === t) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    ["today", "plan", "stats"].forEach(v => { $("v-" + v).hidden = v !== t; });
    $("viewTitle").textContent = $("v-" + t).dataset.title;
    render();
    window.scrollTo(0, 0);
  }
  function render(dir) {
    const now = new Date();
    $("todayLabel").textContent = cap(DN[now.getDay()]) + " " + now.getDate() + " " + MN[now.getMonth()];
    if (tab === "today") renderToday(dir);
    else if (tab === "plan") renderPlan();
    else renderStats();
  }
  function goTo(d, dir) {
    cur = strip(d);
    if (tab !== "today") setTab("today"); else render(dir);
  }

  let toastTimer;
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }
  const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } };

  /* ================= Événements ================= */
  $("list").addEventListener("change", e => {
    const id = e.target.dataset.id; if (!id) return;
    const D = day(key(cur));
    if (e.target.checked) D.done[id] = 1; else delete D.done[id];
    save();
    if (e.target.checked) {
      buzz(15);
      if (isFull(cur)) { buzz([20, 60, 40]); toast(key(cur) === key(new Date()) ? "Journée bouclée. Bien joué !" : "Journée complétée."); }
    }
    render();
  });
  $("list").addEventListener("click", e => {
    const pb = e.target.closest("[data-pain]");
    if (pb) {
      const v = Number(pb.dataset.pain), D = day(key(cur));
      if (D.pain === v) delete D.pain; else D.pain = v;
      save(); buzz(10);
      if (D.pain >= 6) toast("Douleur élevée : lève le pied sur la prochaine séance.");
      render(); return;
    }
    const del = e.target.closest(".del");
    if (del) {
      e.preventDefault();
      const D = day(key(cur));
      D.extra = D.extra.filter(x => String(x.id) !== del.dataset.own);
      delete D.done["x" + del.dataset.own];
      save(); render();
    }
  });
  $("week").addEventListener("click", e => {
    const b = e.target.closest(".d"); if (!b) return;
    const d = fromKey(b.dataset.k);
    goTo(d, Math.sign(diffDays(d, cur)));
  });
  $("alert").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) goTo(fromKey(b.dataset.k), -1); });
  $("prevWeek").onclick = () => goTo(add(cur, -7), -1);
  $("nextWeek").onclick = () => goTo(add(cur, 7), 1);
  $("backToday").onclick = () => goTo(new Date(), Math.sign(diffDays(new Date(), cur)));
  $("addForm").addEventListener("submit", e => {
    e.preventDefault();
    const v = $("addInput").value.trim(); if (!v) return;
    day(key(cur)).extra.push({ id: Date.now(), t: v.slice(0, 120) });
    $("addInput").value = ""; save(); render();
  });
  $("plan").addEventListener("click", e => { const b = e.target.closest("button[data-k]"); if (b) goTo(fromKey(b.dataset.k)); });
  document.querySelectorAll(".tabbar button").forEach(b => b.addEventListener("click", () => setTab(b.dataset.tab)));

  // Glisser pour changer de jour
  let sx = null, sy = 0;
  const area = $("v-today");
  area.addEventListener("touchstart", e => {
    if (e.target.closest(".week-nav, input, .pain")) { sx = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  area.addEventListener("touchend", e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) > 70 && Math.abs(dy) < 50) goTo(add(cur, dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  }, { passive: true });

  // Thème
  $("themeBtn").onclick = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    lsSet("mj_theme", root.dataset.theme);
  };

  // Export / import
  $("exportBtn").onclick = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ma-journee-" + key(new Date()) + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $("importInput").addEventListener("change", async e => {
    const f = e.target.files && e.target.files[0]; e.target.value = "";
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("format");
      if (!confirm("Remplacer les données de cet appareil par celles du fichier ?")) return;
      store = data;
      if (!store._since || !isDayKey(store._since)) store._since = key(new Date());
      save(); render(); toast("Données importées.");
    } catch (err) { toast("Fichier illisible : ce n'est pas un export de Ma journée."); }
  });

  // Passage à minuit / retour sur l'app
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    const k = key(new Date());
    if (k !== lastToday) { if (key(cur) === lastToday) cur = strip(new Date()); lastToday = k; }
    render();
  });

  setTab(tab);

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => { }));
  }
})();
