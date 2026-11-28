// conductor. — profil public (lecture seule)
function profileSiteApp() {
  const P = window.PROFILE || { albums: [], bacs: [] };
  const byId = new Map(P.albums.map(a => [a.id, a]));
  const root = document.getElementById("app");
  const MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const TIERS = { S: "Masterpiece", A: "Excellent work", B: "Very good job" };
  const COPY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8.5" y="8.5" width="12" height="12" rx="1.5"/><path d="M15.5 8.5V5a1.5 1.5 0 0 0-1.5-1.5H5A1.5 1.5 0 0 0 3.5 5v9A1.5 1.5 0 0 0 5 15.5h3.5"/></svg>';

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const plural = (n, w, pw) => n + " " + (n > 1 ? (pw || w + "s") : w);
  const date = iso => { const d = new Date(iso); return isNaN(d) ? "" : d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear(); };
  const mmss = s => Math.floor(s / 60) + ":" + String(Math.round(s % 60)).padStart(2, "0");
  const hm = s => { const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return h ? h + " h " + String(m).padStart(2, "0") : m + " min"; };
  const label = a => a.ar + " - " + a.t + (a.y ? " (" + a.y + ")" : "");
  const albumHref = a => "#/album/" + encodeURIComponent(a.id);
  const img = (a, cls) => a.cv ? '<img src="' + esc(a.cv) + '" alt="" loading="lazy"' + (cls ? ' class="' + cls + '"' : "") + ' onerror="this.remove()">' : '<span class="ph">♪</span>';

  // ---------- Copier « Artiste - Album (Année) » ----------
  let toastTimer = 0;
  function toast(text) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = text;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-on"), 1600);
  }
  function copy(text, what) {
    const done = () => toast("Copié : " + (what || text));
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { toast("Copie impossible"); }
      ta.remove();
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-copy]");
    if (!b) return;
    e.preventDefault();
    if (b.dataset.copy === "bac") {
      const bac = P.bacs.find(x => x.id === b.dataset.id);
      if (bac) copy(bac.albums.map(id => byId.get(id)).filter(Boolean).map(label).join("\n"), plural(bac.albums.length, "album") + " de « " + bac.name + " »");
    } else {
      const a = byId.get(b.dataset.id);
      if (a) copy(label(a));
    }
  });

  // ---------- En-tête ----------
  const plays = P.albums.reduce((s, a) => s + (a.pl || 0), 0);
  const thoughts = P.albums.reduce((s, a) => s + (a.th ? a.th.length : 0), 0);
  function header(route) {
    const tabs = [["collection", "#/", "Collection"]];
    if (P.bacs.length) tabs.push(["bacs", "#/bacs", "Bacs · " + P.bacs.length]);
    if (thoughts) tabs.push(["critiques", "#/critiques", "Thoughts · " + thoughts]);
    const now = P.now && byId.get(P.now.id);
    const facts = [plural(P.albums.length, "album")];
    if (P.show.plays && plays) facts.push(plural(plays, "écoute"));
    facts.push("mis à jour le " + date(P.generatedAt));
    return '<header class="top"><div class="wrap"><div class="brand">' +
      '<h1><a href="#/">' + esc(P.title || "conductor.") + '</a></h1>' +
      (P.bio ? '<p>' + esc(P.bio) + '</p>' : "") +
      '<p class="facts">' + esc(facts.join(" · ")) + '</p>' +
      '<nav class="nav">' + tabs.map(([k, h, t]) => '<a href="' + h + '"' + (route === k ? ' class="is-on"' : "") + '>' + esc(t) + '</a>').join("") + '</nav></div>' +
      (now ? '<a class="now" href="' + albumHref(now) + '">' + img(now) + '<div><small>Dernière écoute</small><b>' + esc(now.t) + '</b><span>' + esc(now.ar) + '</span></div></a>' : "") +
      '</div></header>';
  }
  const footer = () => '<footer class="foot"><div class="wrap"><span>' + esc(P.title || "conductor.") + ' · catalogue en lecture seule</span>' +
    '<a href="https://github.com/Finsch/conductor" target="_blank" rel="noopener">fait avec conductor.</a></div></footer>';

  function card(a) {
    const notes = (a.tier && P.show.tiers ? '<span class="badge tier-' + a.tier + '" title="' + esc(TIERS[a.tier] || "") + '">' + a.tier + '</span>' : "") +
      (a.fav ? '<span class="badge" title="Album favori">♥</span>' : "");
    return '<div class="card"><a class="cv" href="' + albumHref(a) + '">' + img(a) + (notes ? '<span class="note">' + notes + '</span>' : "") + '</a>' +
      '<p class="t"><a href="' + albumHref(a) + '" title="' + esc(a.t) + '">' + esc(a.t) + '</a></p>' +
      '<p class="m"><a href="#/?q=' + encodeURIComponent(a.ar) + '">' + esc(a.ar) + '</a>' + (a.y ? " · " + a.y : "") + '</p>' +
      '<button type="button" class="copy" data-id="' + esc(a.id) + '" data-copy="album" title="Copier « ' + esc(label(a)) + ' »" aria-label="Copier « ' + esc(label(a)) + ' »">' + COPY_ICON + '</button></div>';
  }

  // ---------- Collection ----------
  const state = { q: "", sort: "added", fam: "", fav: false, tier: "" };
  const SORTS = [["added", "Ajoutés récemment"], ["artist", "Artiste A → Z"], ["title", "Titre A → Z"], ["year", "Année (récents)"], ["yearOld", "Année (anciens)"]];
  if (P.show.tiers) SORTS.push(["tier", "Classement"]);
  if (P.show.plays) SORTS.splice(1, 0, ["plays", "Les plus écoutés"], ["last", "Écoutés récemment"]);
  const TIER_RANK = { S: 3, A: 2, B: 1 };
  const families = [...P.albums.reduce((m, a) => (a.fam && m.set(a.fam, (m.get(a.fam) || 0) + 1), m), new Map())].sort((x, y) => y[1] - x[1]).map(([f]) => f);

  function filtered() {
    const words = norm(state.q).split(/\s+/).filter(Boolean);
    let list = P.albums.filter(a => {
      if (state.fav && !a.fav) return false;
      if (state.fam && a.fam !== state.fam) return false;
      if (state.tier && a.tier !== state.tier) return false;
      if (!words.length) return true;
      const hay = norm([a.t, a.ar, a.g, a.lb, a.y, (a.st || []).join(" ")].join(" "));
      return words.every(w => hay.includes(w));
    });
    const by = {
      added: (x, y) => String(y.ad || "").localeCompare(String(x.ad || "")),
      plays: (x, y) => (y.pl || 0) - (x.pl || 0) || String(y.ls || "").localeCompare(String(x.ls || "")),
      last: (x, y) => String(y.ls || "").localeCompare(String(x.ls || "")),
      artist: (x, y) => norm(x.ar).localeCompare(norm(y.ar)) || (x.y || 0) - (y.y || 0),
      title: (x, y) => norm(x.t).localeCompare(norm(y.t)),
      year: (x, y) => (y.y || 0) - (x.y || 0),
      yearOld: (x, y) => (x.y || 9999) - (y.y || 9999),
      tier: (x, y) => (TIER_RANK[y.tier] || 0) - (TIER_RANK[x.tier] || 0) || norm(x.ar).localeCompare(norm(y.ar))
    }[state.sort] || (() => 0);
    return list.slice().sort(by);
  }

  function collection(params) {
    if (params.has("q")) state.q = params.get("q");
    root.innerHTML = header("collection") + '<main><div class="wrap">' +
      '<div class="tools"><input type="search" id="q" placeholder="Rechercher un album, un artiste, un genre…" value="' + esc(state.q) + '">' +
      '<select id="sort" aria-label="Trier">' + SORTS.map(([k, t]) => '<option value="' + k + '"' + (state.sort === k ? " selected" : "") + '>' + t + '</option>').join("") + '</select></div>' +
      '<div class="chips" id="chips"></div><p class="count" id="count"></p><div class="grid" id="grid"></div></div></main>' + footer();
    const chips = document.getElementById("chips");
    const chip = (text, on, fn) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip" + (on ? " is-on" : ""); b.textContent = text; b.onclick = fn; chips.appendChild(b); };
    function drawChips() {
      chips.replaceChildren();
      chip("Tous", !state.fam && !state.fav && !state.tier, () => { state.fam = ""; state.fav = false; state.tier = ""; draw(); });
      if (P.albums.some(a => a.fav)) chip("♥ Favoris", state.fav, () => { state.fav = !state.fav; draw(); });
      if (P.show.tiers) ["S", "A", "B"].forEach(t => { if (P.albums.some(a => a.tier === t)) chip(t + " · " + TIERS[t], state.tier === t, () => { state.tier = state.tier === t ? "" : t; draw(); }); });
      chips.appendChild(Object.assign(document.createElement("span"), { className: "chips-break" }));   // familles : ligne suivante
      families.forEach(f => chip(f, state.fam === f, () => { state.fam = state.fam === f ? "" : f; draw(); }));
    }
    function draw() {
      drawChips();
      const list = filtered();
      document.getElementById("count").textContent = list.length === P.albums.length ? plural(list.length, "album") : list.length + " / " + plural(P.albums.length, "album");
      document.getElementById("grid").innerHTML = list.length ? list.map(card).join("") : '<p class="empty">Aucun album ne correspond.</p>';
    }
    const q = document.getElementById("q");
    q.addEventListener("input", () => { state.q = q.value; draw(); });
    document.getElementById("sort").addEventListener("change", e => { state.sort = e.target.value; draw(); });
    draw();
  }

  // ---------- Album ----------
  function album(id) {
    const a = byId.get(id);
    if (!a) { root.innerHTML = header("") + '<main><div class="wrap"><p class="empty">Album introuvable.</p></div></main>' + footer(); return; }
    document.title = label(a) + " · " + (P.title || "conductor.");
    const meta = [a.y, a.lb, a.g, a.du ? hm(a.du) : ""].filter(Boolean).join(" · ");
    const links = [];
    links.push('<a class="btn" href="https://www.google.com/search?q=' + encodeURIComponent(a.ar + " " + a.t + " album") + '" target="_blank" rel="noopener">Google ↗</a>');
    links.push('<a class="btn" href="' + (a.mb ? "https://musicbrainz.org/release-group/" + encodeURIComponent(a.mb)
      : "https://musicbrainz.org/search?type=release_group&query=" + encodeURIComponent(a.ar + " " + a.t)) + '" target="_blank" rel="noopener">MusicBrainz ↗</a>');
    const facts = [];
    if (P.show.tiers && a.tier) facts.push([a.tier, TIERS[a.tier]]);
    if (P.show.plays) facts.push([String(a.pl || 0), (a.pl || 0) > 1 ? "écoutes" : "écoute"]);
    if (P.show.plays && a.ls) facts.push([date(a.ls), "dernière écoute"]);
    if (a.ad) facts.push([date(a.ad), "dans la collection depuis"]);
    const bacs = P.bacs.filter(b => b.albums.includes(a.id));
    const tracks = (a.tr || []).map((t, i) => '<li><span class="n">' + (t.n || i + 1) + '</span><span>' + esc(t.t) + '</span><span class="s">' + (t.f ? "★" : "") + '</span><span class="d">' + (t.d ? mmss(t.d) : "") + '</span></li>').join("");
    const th = (a.th || []).slice().sort((x, y) => String(y.at).localeCompare(String(x.at))).map(t =>
      '<div class="thought"><p>' + esc(t.text) + '</p><small>' + date(t.at) + (t.mo ? " · " + esc(t.mo) : "") + '</small></div>').join("");
    root.innerHTML = header("") + '<main><div class="wrap"><a class="back" href="#/" onclick="if (history.length > 1) { history.back(); return false; }">← Retour</a>' +
      '<div class="album"><div><div class="cv">' + img(a) + '</div></div><div>' +
      '<h2>' + esc(a.t) + (a.fav ? ' <span title="Album favori" style="font-size:22px">♥</span>' : "") + '</h2>' +
      '<p class="by"><a href="#/?q=' + encodeURIComponent(a.ar) + '">' + esc(a.ar) + '</a></p>' +
      (meta ? '<p class="meta">' + esc(meta) + '</p>' : "") +
      '<div class="row"><button type="button" class="btn btn-main" data-copy="album" data-id="' + esc(a.id) + '" title="Copier « ' + esc(label(a)) + ' »">' + COPY_ICON + ' Copier</button>' + links.join("") + '</div>' +
      (facts.length ? '<div class="facts2">' + facts.map(([v, l]) => '<div><b>' + esc(v) + '</b><span>' + esc(l) + '</span></div>').join("") + '</div>' : "") +
      ((a.st || []).length ? '<div class="tags">' + a.st.map(s => '<a href="#/?q=' + encodeURIComponent(s) + '">' + esc(s) + '</a>').join("") + '</div>' : "") +
      (bacs.length ? '<h3 class="h">Dans les bacs</h3><p class="inbacs">' + bacs.map(b => '<a href="#/bac/' + encodeURIComponent(b.id) + '">' + esc(b.name) + '</a>').join(" · ") + '</p>' : "") +
      (th ? '<h3 class="h">Thoughts</h3>' + th : "") +
      (tracks ? '<h3 class="h">Morceaux' + ((a.tr || []).some(t => t.f) ? ' · ★ préférés' : "") + '</h3><ol class="tracks">' + tracks + '</ol>' : "") +
      '</div></div></div></main>' + footer();
  }

  // ---------- Bacs ----------
  function mosaic(b) {
    if (b.img) return '<span class="mosaic one"><img src="' + esc(b.img) + '" alt="" loading="lazy"></span>';
    const chosen = b.ca && byId.get(b.ca);
    if (chosen && chosen.cv) return '<span class="mosaic one">' + img(chosen) + '</span>';
    const list = b.albums.map(id => byId.get(id)).filter(a => a && a.cv);
    if (!list.length) return '<span class="mosaic one"><span class="ph">♪</span></span>';
    if (list.length < 4) return '<span class="mosaic one">' + img(list[0]) + '</span>';
    return '<span class="mosaic">' + list.slice(0, 4).map(a => img(a)).join("") + '</span>';
  }
  function bacsPage() {
    document.title = "Bacs · " + (P.title || "conductor.");
    root.innerHTML = header("bacs") + '<main><div class="wrap"><div class="bacs">' + P.bacs.map(b =>
      '<div class="card"><a class="cv" href="#/bac/' + encodeURIComponent(b.id) + '">' + mosaic(b) + '</a>' +
      '<p class="t"><a href="#/bac/' + encodeURIComponent(b.id) + '">' + esc(b.name) + '</a></p><p class="m">' + plural(b.albums.length, "album") + '</p>' +
      (b.desc ? '<p class="bdesc">' + esc(b.desc) + '</p>' : "") + '</div>').join("") +
      '</div></div></main>' + footer();
  }
  function bacPage(id) {
    const b = P.bacs.find(x => x.id === id);
    if (!b) { root.innerHTML = header("bacs") + '<main><div class="wrap"><p class="empty">Bac introuvable.</p></div></main>' + footer(); return; }
    document.title = b.name + " · " + (P.title || "conductor.");
    const list = b.albums.map(x => byId.get(x)).filter(Boolean);
    root.innerHTML = header("bacs") + '<main><div class="wrap"><a class="back" href="#/bacs">← Tous les bacs</a>' +
      '<div class="bac-head"><div><h2>' + esc(b.name) + '</h2><p>' + plural(list.length, "album") + '</p>' +
      (b.desc ? '<p class="bac-desc">' + esc(b.desc) + '</p>' : "") + '</div>' +
      '<button type="button" class="btn" data-copy="bac" data-id="' + esc(b.id) + '" title="Une ligne « Artiste - Album (Année) » par album">' + COPY_ICON + ' Copier la liste</button></div>' +
      '<div class="grid">' + list.map(card).join("") + '</div></div></main>' + footer();
  }

  // ---------- Thoughts ----------
  function thoughtsPage() {
    document.title = "Thoughts · " + (P.title || "conductor.");
    const all = [];
    P.albums.forEach(a => (a.th || []).forEach(t => all.push({ a, t })));
    all.sort((x, y) => String(y.t.at).localeCompare(String(x.t.at)));
    root.innerHTML = header("critiques") + '<main><div class="wrap" style="max-width:820px">' + (all.length ? all.map(({ a, t }) =>
      '<div class="thought"><div class="who"><a href="' + albumHref(a) + '">' + img(a) + '</a><div><b><a href="' + albumHref(a) + '">' + esc(a.t) + '</a></b><span>' + esc(a.ar) + (a.y ? " · " + a.y : "") + '</span></div></div>' +
      '<p>' + esc(t.text) + '</p><small>' + date(t.at) + (t.mo ? " · " + esc(t.mo) : "") + '</small></div>').join("") : '<p class="empty">Pas encore de thoughts.</p>') +
      '</div></main>' + footer();
  }

  // ---------- Navigation ----------
  const scrolls = {};
  let current = "";
  function route() {
    if (current) scrolls[current] = window.scrollY;
    const h = location.hash.replace(/^#\/?/, "");
    const [path, query] = h.split("?");
    const parts = path.split("/").map(decodeURIComponent);
    const params = new URLSearchParams(query || "");
    document.title = P.title || "conductor.";
    if (parts[0] === "album" && parts[1]) album(parts[1]);
    else if (parts[0] === "bacs") bacsPage();
    else if (parts[0] === "bac" && parts[1]) bacPage(parts[1]);
    else if (parts[0] === "critiques") thoughtsPage();
    else collection(params);
    current = location.hash || "#/";
    window.scrollTo(0, scrolls[current] || 0);
  }
  window.addEventListener("hashchange", route);
  route();
}
profileSiteApp();
