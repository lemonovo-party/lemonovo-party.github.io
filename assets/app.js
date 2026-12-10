/* The Saturday Lemonovo · partie réservation */
(() => {
  const PRICE = 25, MAX_PARTY = 8;
  const DEFAULT_WERO = "06 29 16 60 78";
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (v !== undefined && v !== null && v !== false) n.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat()) if (c != null) n.append(c instanceof Node ? c : document.createTextNode(String(c)));
    return n;
  };
  const euro = n => n.toLocaleString("fr-FR") + " €";
  const toastEl = $("#toast"); let toastT;
  const lsGet = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const lsDel = k => { try { localStorage.removeItem(k); } catch {} };
  const toast = msg => { toastEl.textContent = msg; toastEl.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("show"), 2600); };
  /* ---------- sensory layer: zest, juice, glitter, disco light, fizz ---------- */
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
  const FX = (() => {
    const cv = $("#fx"), ctx = cv.getContext("2d");
    let W = 0, H = 0, raf = 0, last = 0, spin = 0, spinBoost = 0;
    const parts = [], specks = [], fizz = [];
    const COL = ["#f1e11d", "#f6ec6e", "#fff7b8", "#e7e3cf"];
    function size() { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
    size(); addEventListener("resize", size);
    for (let i = 0; i < 38; i++) specks.push({ a: Math.random() * 6.283, r: 1.12 + Math.random() * 2.4, s: .5 + Math.random() * .9, tw: Math.random() * 6, z: Math.random(), dy: (Math.random() - .5) * .9 });
    for (let i = 0; i < 18; i++) fizz.push({ x: Math.random(), y: Math.random(), r: .8 + Math.random() * 2.4, v: .25 + Math.random() * .55, w: Math.random() * 6 });
    const lemon = $("#lemon");
    function star(x, y, s, a) {
      ctx.globalAlpha = a; ctx.fillStyle = "#fff8b0";
      ctx.beginPath();
      ctx.moveTo(x, y - s * 2.4); ctx.lineTo(x + s * .35, y - s * .35); ctx.lineTo(x + s * 2.4, y); ctx.lineTo(x + s * .35, y + s * .35);
      ctx.lineTo(x, y + s * 2.4); ctx.lineTo(x - s * .35, y + s * .35); ctx.lineTo(x - s * 2.4, y); ctx.lineTo(x - s * .35, y - s * .35);
      ctx.closePath(); ctx.fill();
    }
    function tick(t) {
      const dt = last ? Math.min(3, (t - last) / 16.7) : 1; last = t;
      ctx.clearRect(0, 0, W, H);
      // fizz: citronnade bubbles drifting up the whole page
      ctx.lineWidth = 1; ctx.strokeStyle = "#f1e11d";
      for (const b of fizz) {
        b.y -= b.v * dt / H * 1.6; if (b.y < -.02) { b.y = 1.02; b.x = Math.random(); }
        const x = b.x * W + Math.sin(t / 900 + b.w) * 6, y = b.y * H;
        ctx.globalAlpha = .16; ctx.beginPath(); ctx.arc(x, y, b.r, 0, 6.283); ctx.stroke();
      }
      // disco reflections orbiting the mirror ball while it is on screen
      const rc = lemon.getBoundingClientRect();
      if (rc.bottom > 0 && rc.top < H && !document.documentElement.classList.contains("gated")) {
        const cx = rc.left + rc.width * .438, cy = rc.top + rc.height * .383, R = rc.width * .217;
        spin += (.0022 + spinBoost) * dt; spinBoost *= Math.pow(.965, dt);
        for (const s of specks) {
          const a = s.a + spin * s.s, rr = R * s.r;
          const x = cx + Math.cos(a) * rr * 1.25, y = cy + Math.sin(a) * rr * .5 + s.dy * R;
          const front = (Math.sin(a) + 1) / 2;
          const al = (.25 + .75 * Math.abs(Math.sin(t / 520 + s.tw))) * (.18 + .55 * s.z) * (.35 + .65 * front);
          star(x, y, .8 + s.z * 1.8, al);
        }
      }
      // bursts
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.vy += (p.k === "drop" ? .28 : .14) * dt; p.vx *= Math.pow(.985, dt); p.vy *= Math.pow(.992, dt);
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.life -= p.decay * dt;
        if (p.life <= 0 || p.y > H + 40) { parts.splice(i, 1); continue; }
        ctx.globalAlpha = Math.min(1, p.life * 1.6);
        if (p.k === "zest") {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.strokeStyle = p.c; ctx.lineWidth = 3.2; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(-p.w / 2, 0); ctx.quadraticCurveTo(0, -p.w * .28, p.w / 2, 0); ctx.stroke(); ctx.restore();
        } else if (p.k === "drop") {
          ctx.fillStyle = p.c; ctx.globalAlpha *= .8;
          ctx.beginPath(); ctx.ellipse(p.x, p.y, p.w * .8, p.w * 1.15, Math.atan2(p.vy, p.vx) + 1.57, 0, 6.283); ctx.fill();
        } else {
          ctx.globalAlpha *= .4 + .6 * Math.abs(Math.sin(p.rot * 3));
          ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.w / 2, -p.w / 2, p.w, p.w); ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      raf = document.hidden ? 0 : requestAnimationFrame(tick);
    }
    function start() { if (!raf && !REDUCE) { last = 0; raf = requestAnimationFrame(tick); } }
    document.addEventListener("visibilitychange", () => { if (!document.hidden) start(); });
    start();
    function burst(x, y, { n = 24, kind = "mix", power = 1 } = {}) {
      if (REDUCE) return;
      const kinds = kind === "mix" ? ["zest", "drop", "glitter"] : kind === "party" ? ["glitter", "glitter", "zest"] : [kind];
      for (let i = 0; i < n; i++) {
        const k = kinds[i % kinds.length], a = Math.random() * 6.283, sp = (1.5 + Math.random() * 5.5) * power;
        parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.6 * power, rot: Math.random() * 6, vr: (Math.random() - .5) * .35,
          life: 1, decay: .007 + Math.random() * .011, k,
          c: k === "glitter" ? (Math.random() < .5 ? "#ffffff" : COL[(Math.random() * 3) | 0]) : COL[(Math.random() * COL.length) | 0],
          w: k === "zest" ? 7 + Math.random() * 11 : k === "drop" ? 1.6 + Math.random() * 2.6 : 2.5 + Math.random() * 3.5 });
      }
      if (parts.length > 500) parts.splice(0, parts.length - 500);
      start();
    }
    const at = (node, opts) => { const r = node.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, opts); };
    return { burst, at, boost: v => { spinBoost = Math.min(.05, spinBoost + v); } };
  })();

  const copy = async (text, node) => {
    if (node) FX.at(node, { n: 14, kind: "drop", power: .7 });
    buzz(8);
    try { await navigator.clipboard.writeText(text); toast("Copié : " + text); }
    catch { if (node) { const r = document.createRange(); r.selectNodeContents(node); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } toast("Sélectionné, copie-le à la main"); }
  };

  /* ---------- données : Supabase ---------- */
  const CFG = window.LEMONOVO_CONFIG || {};
  const CONFIGURED = !!(window.supabase && CFG.supabaseUrl && CFG.supabaseAnonKey && !/XXXX|COLLE-ICI/.test(CFG.supabaseUrl + CFG.supabaseAnonKey));
  const sb = CONFIGURED ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
  async function rpc(fn, args) {
    if (!sb) throw new Error("no_config");
    const { data, error } = await sb.rpc(fn, args);
    if (error) throw error;
    return data;
  }
  const errText = e => String(e?.message || e || "");

  // lien perso : ?r=<token> dans l'adresse, sinon celui gardé sur ce téléphone
  const urlToken = new URLSearchParams(location.search).get("r");
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  let token = (urlToken && UUID_RE.test(urlToken)) ? urlToken : lsGet("lemonovo-token");
  if (token && !UUID_RE.test(token)) token = null;
  const personalLink = () => location.origin + location.pathname + "?r=" + token;

  const S = {
    settings: {}, basket: [], mine: null,
    basketLoaded: false, mineLoaded: false, netError: false,
    editing: false, saving: false, error: "", confirmCancel: false,
    draft: null, seenChips: new Set(), paidSeen: null, justSaved: false, burstAt: null
  };

  async function loadSettings() {
    if (!sb) return;
    const { data, error } = await sb.from("settings").select("lieu,wero_phone,wero_name,playlist").eq("id", 1).maybeSingle();
    if (error) throw error;
    if (data) { S.settings = { lieu: data.lieu, weroPhone: data.wero_phone, weroName: data.wero_name }; Jukebox.setSource(data.playlist); }
    // morceaux des pochettes (colonnes ajoutées par supabase/maj-pochettes.sql ; facultatives)
    const t = await sb.from("settings").select("track_a,track_b,track_c").eq("id", 1).maybeSingle();
    if (!t.error && t.data) S.tracks = { a: t.data.track_a, b: t.data.track_b, c: t.data.track_c };
    renderSettings();
  }
  async function loadBasket() {
    if (!sb) return;
    const rows = await rpc("public_basket");
    S.basket = (rows || []).map(r => ({ id: r.id, firstName: r.first_name, lastInitial: r.last_initial, partySize: r.party_size, createdAt: r.created_at }));
    S.basketLoaded = true; S.netError = false;
    renderBasket();
  }
  async function loadMine() {
    if (!sb || !token) { S.mine = null; S.mineLoaded = true; return; }
    const r = await rpc("my_reservation", { p_token: token });
    if (!r) {
      S.mine = null;
      if (token === lsGet("lemonovo-token")) lsDel("lemonovo-token");
      if (urlToken) toast("Ce lien de réservation n’existe plus");
      token = null;
    } else {
      S.mine = { id: r.id, firstName: r.first_name, lastName: r.last_name, lastInitial: (r.last_name || "").charAt(0).toUpperCase(), email: r.email, phone: r.phone, partySize: r.party_size, guests: r.guests || [], note: r.note, paid: r.paid_amount || 0, createdAt: r.created_at };
      lsSet("lemonovo-token", token);
      if (Gate.isOpen()) Gate.unlock(false);
    }
    S.mineLoaded = true;
    checkPaid();
    if (!S.editing) renderReg();
  }
  async function refresh() {
    try { await Promise.all([loadBasket(), loadMine()]); }
    catch { S.netError = true; }
  }

  /* ---------- réglages affichés ---------- */
  function weroPhone() { return (S.settings.weroPhone || "").trim() || DEFAULT_WERO; }
  function renderSettings() {
    const lieu = (S.settings.lieu || "").trim();
    $("#lieu-v").textContent = lieu || "L’antre ou l’annexe des citrons";
    $("#lieu-n").textContent = lieu ? "Lieu confirmé, à très vite chez les citrons !" : "L’annexe est encore en construction. Le lieu exact sera confirmé très prochainement, ici même.";
    const map = $("#lieu-map"); map.hidden = !lieu;
    if (lieu) map.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(lieu);
    $("#hero-lieu").textContent = lieu ? lieu : "Lieu bientôt confirmé";
  }

  /* ---------- réservation ---------- */
  function myReg() { return S.mine; }
  function payState(partySize, paid) {
    const due = partySize * PRICE, got = paid || 0;
    if (got <= 0) return { kind: "wait", label: "En attente du Wero", due, got, left: due };
    if (got >= due) return { kind: "paid", label: "Wero reçu · confirmé", due, got, left: 0 };
    return { kind: "partial", label: "Complément à envoyer", due, got, left: due - got };
  }
  function blankDraft() {
    const r = S.mine || {};
    return { firstName: r.firstName || "", lastName: r.lastName || "", email: r.email || "", phone: r.phone || "",
      partySize: r.partySize || 1, guests: (r.guests || []).slice(), note: r.note || "" };
  }

  function renderReg() {
    const zone = $("#reg-zone"); zone.replaceChildren();
    if (!sb) {
      zone.append(el("div", { class: "notice" }, el("strong", { text: "Les inscriptions ouvrent très bientôt. " }), "Reviens sur cette page dans quelques jours."));
      return;
    }
    if (!S.mineLoaded) {
      zone.append(el("div", { class: "notice", text: S.netError ? "Impossible de joindre la liste pour l’instant. Vérifie ta connexion, on réessaie tout seul." : "Chargement de ta réservation…" }));
      return;
    }
    if (S.mine && !S.editing) return zone.append(ticketView(S.mine));
    if (!S.draft) S.draft = blankDraft();
    zone.append(formView());
  }

  function ticketView(r) {
    const ps = payState(r.partySize, r.paid);
    const ref = `LEMONOVO ${r.firstName} ${r.lastName || ""}`.trim();
    const t = el("div", { class: "ticket" + (S.justSaved ? " enter" : "") });
    S.justSaved = false;
    t.append(el("div", { class: "stub" },
      el("div", { class: "t" }, `${r.firstName} ${r.lastInitial ? r.lastInitial + "." : ""}`, el("small", { text: `${r.partySize} ${r.partySize > 1 ? "places" : "place"} · samedi 30.01.27 · 20h` })),
      el("div", { class: "price" }, euro(ps.due), el("small", { text: ps.kind === "paid" ? "réglé" : "à régler" }))
    ));
    t.append(el("span", { class: "status" + (ps.kind === "paid" ? " ok" : "") }, ps.kind === "partial" ? `Complément de ${euro(ps.left)} à envoyer` : ps.label));
    const names = [r.firstName, ...(r.guests || [])].filter(Boolean);
    t.append(el("div", { style: "margin-top:16px" }, el("div", { class: "lbl", text: "Sur la liste" }), el("ul", { class: "mine-list" }, names.map(n => el("li", { text: n })))));
    if (ps.kind !== "paid") {
      const numNode = el("span", { class: "num", text: weroPhone() });
      const refNode = el("span", { class: "ref", text: ref });
      const benef = (S.settings.weroName || "").trim();
      t.append(el("div", { class: "wero" },
        el("div", { class: "lbl", text: `Envoie ${euro(ps.left)} par Wero${benef ? " à " + benef : ""}` }),
        el("div", { class: "row" }, numNode, el("button", { class: "btn small", type: "button", onclick: () => copy(weroPhone().replace(/\s/g, ""), numNode) }, "Copier le numéro")),
        el("div", { class: "row" }, el("div", {}, el("div", { class: "lbl", text: "Message du virement" }), refNode), el("button", { class: "btn small ghost", type: "button", onclick: () => copy(ref, refNode) }, "Copier")),
        el("div", { class: "hint", text: "Ta place est confirmée dès que les citrons voient ton Wero arriver. Le statut passe alors à « confirmé » ici." })
      ));
    } else {
      t.append(el("p", { style: "margin-top:16px;font-weight:600", text: "C’est tout bon : ton Wero est arrivé, ta place est confirmée. Sors les paillettes !" }));
    }
    const linkNode = el("span", { class: "ref", text: personalLink() });
    t.append(el("div", { class: "wero" },
      el("div", { class: "lbl", text: "Ton lien perso" }),
      el("div", { class: "row" }, linkNode, el("button", { class: "btn small ghost", type: "button", onclick: () => copy(personalLink(), linkNode) }, "Copier le lien")),
      el("div", { class: "row keep" },
        el("button", { class: "btn small", type: "button", onclick: addToCalendar }, "Ajouter à mon agenda"),
        el("button", { class: "btn small ghost", type: "button", onclick: sendMyLink }, "M’envoyer mon lien")),
      el("div", { class: "hint", text: (CFG.mailUrl ? "Tu l’as aussi reçu par mail (pense à regarder dans les spams). " : "") + "Il te permet de revoir, modifier ou annuler ta réservation depuis n’importe quel téléphone. Dans ton agenda, il est dans la description de la soirée, avec un rappel la veille." })
    ));
    const acts = el("div", { class: "actions" });
    acts.append(el("button", { class: "btn small", type: "button", onclick: () => { S.editing = true; S.draft = blankDraft(); S.error = ""; renderReg(); } }, "Modifier"));
    if (!S.confirmCancel) acts.append(el("button", { class: "btn small ghost", type: "button", onclick: () => { S.confirmCancel = true; renderReg(); } }, "Annuler ma venue"));
    else acts.append(el("span", { style: "font-weight:600", text: "Sûr(e) ?" }),
      el("button", { class: "btn small danger", type: "button", onclick: cancelReg }, "Oui, annuler"),
      el("button", { class: "btn small ghost", type: "button", onclick: () => { S.confirmCancel = false; renderReg(); } }, "Non, je viens"));
    if (S.error) acts.append(el("span", { class: "err", text: S.error }));
    t.append(acts);
    return t;
  }

  function formView() {
    const d = S.draft;
    const f = el("form", { class: "ticket", novalidate: true });
    const amt = el("span", { class: "amt", text: euro(d.partySize * PRICE) });
    const priceNode = el("div", { class: "price" }, amt, el("small", { text: "Total Wero" }));
    f.append(el("div", { class: "stub" },
      el("div", { class: "t" }, S.editing ? "Modifier ma réservation" : "Réserve ta place", el("small", { text: "25 € par personne · repas + open bar" })),
      priceNode));
    const grid = el("div", { class: "form" });
    const inp = (id, label, key, attrs = {}, full) => {
      const i = el("input", { id, ...attrs });
      i.value = d[key] || "";
      i.addEventListener("input", () => { d[key] = i.value; });
      return el("div", { class: "field" + (full ? " full" : "") }, el("label", { for: id, text: label }), i);
    };
    grid.append(inp("f-first", "Prénom", "firstName", { autocomplete: "given-name", required: true, maxlength: 40 }));
    grid.append(inp("f-last", "Nom", "lastName", { autocomplete: "family-name", required: true, maxlength: 60 }));
    grid.append(inp("f-email", "Email", "email", { type: "email", inputmode: "email", autocomplete: "email", required: true, maxlength: 120, placeholder: "toi@exemple.fr" }));
    grid.append(inp("f-phone", "Téléphone", "phone", { type: "tel", inputmode: "tel", autocomplete: "tel", placeholder: "06 12 34 56 78", maxlength: 20 }));

    const out = el("output", { id: "f-size", text: String(d.partySize) });
    const guestsBox = el("div", { class: "field full", style: "gap:10px" });
    const slices = el("div", { class: "slices", "aria-hidden": "true" });
    const SLICE = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#fffbd6" stroke="#1f1f1c" stroke-width="2"/><circle cx="20" cy="20" r="13.5" fill="#f6ec6e" stroke="#1f1f1c" stroke-width="1.2"/><g stroke="#1f1f1c" stroke-width="1.2" stroke-linecap="round"><path d="M20 20V6.5M20 20l9.5-9.5M20 20h13.5M20 20l9.5 9.5M20 20v13.5M20 20l-9.5 9.5M20 20H6.5M20 20l-9.5-9.5"/></g><circle cx="20" cy="20" r="1.8" fill="#1f1f1c"/></svg>';
    const drawSlices = popLast => {
      slices.replaceChildren();
      for (let i = 0; i < d.partySize; i++) {
        const w = document.createElement("span"); w.innerHTML = SLICE;
        const s = w.firstChild; if (popLast && i === d.partySize - 1) s.classList.add("pop");
        s.style.rotate = `${(i * 37) % 360}deg`;
        slices.append(s);
      }
    };
    drawSlices(false);
    const step = (delta, btn) => {
      const before = d.partySize;
      d.partySize = Math.min(MAX_PARTY, Math.max(1, d.partySize + delta));
      if (d.partySize === before) { btn?.classList.remove("squeeze"); void btn?.offsetWidth; btn?.classList.add("squeeze"); buzz(20); return; }
      out.textContent = d.partySize;
      amt.textContent = euro(d.partySize * PRICE);
      amt.classList.remove("bump"); void amt.offsetWidth; amt.classList.add("bump");
      drawSlices(delta > 0);
      if (delta > 0) requestAnimationFrame(() => { const last = slices.lastChild; if (last) FX.at(last, { n: 12, kind: "drop", power: .55 }); });
      buzz(8);
      drawGuests();
    };
    function drawGuests() {
      guestsBox.replaceChildren();
      d.guests = d.guests.slice(0, d.partySize - 1);
      while (d.guests.length < d.partySize - 1) d.guests.push("");
      if (d.partySize > 1) guestsBox.append(el("div", { class: "lbl", text: "Prénom & nom des accompagnants" }));
      d.guests.forEach((g, i) => {
        const gi = el("input", { id: "f-guest-" + i, placeholder: `Accompagnant·e ${i + 1}`, maxlength: 60, "aria-label": `Accompagnant ${i + 1}` });
        gi.value = g; gi.addEventListener("input", () => { d.guests[i] = gi.value; });
        guestsBox.append(gi);
      });
    }
    grid.append(el("div", { class: "field full" },
      el("span", { class: "lbl", id: "f-size-l", text: "Combien de citrons ?" }),
      el("div", { class: "stepper", role: "group", "aria-labelledby": "f-size-l" },
        el("button", { type: "button", "aria-label": "Une personne de moins", onclick: e => step(-1, e.currentTarget) }, "–"), out,
        el("button", { type: "button", "aria-label": "Une personne de plus", onclick: e => step(1, e.currentTarget) }, "+")),
      slices,
      el("span", { class: "hint", text: "Toi compris. Une seule réservation pour toute ta citronnade, un seul Wero." })));
    grid.append(guestsBox); drawGuests();

    const note = el("input", { id: "f-note", placeholder: "Une demande de son ? Un mot pour les citrons ?", maxlength: 200 });
    note.value = d.note; note.addEventListener("input", () => { d.note = note.value; });
    grid.append(el("div", { class: "field full" }, el("label", { for: "f-note", text: "Petit mot (facultatif)" }), note));
    f.append(grid);

    const acts = el("div", { class: "actions" },
      el("button", { class: "btn", type: "submit", disabled: S.saving }, S.saving ? "Envoi…" : (S.editing ? "Enregistrer" : "Valider mon inscription")));
    if (S.editing) acts.append(el("button", { class: "btn ghost small", type: "button", onclick: () => { S.editing = false; S.draft = null; S.error = ""; renderReg(); } }, "Annuler"));
    if (S.error) acts.append(el("span", { class: "err", text: S.error }));
    f.append(acts);
    f.append(el("p", { class: "hint", style: "margin:14px 0 0", text: "Après validation, on te donne le numéro Wero et ton lien perso. Ton email, ton téléphone et ton petit mot ne sont visibles que par les organisateurs ; seuls les prénoms apparaissent dans le panier." }));
    f.addEventListener("submit", e => {
      e.preventDefault();
      const b = f.querySelector('button[type="submit"]');
      if (b) { const r = b.getBoundingClientRect(); S.burstAt = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; b.classList.add("squeeze"); }
      buzz(12);
      saveReg();
    });
    return f;
  }

  // mail de confirmation (Google Apps Script, voir email/apps-script.gs) : envoi silencieux, une seule fois
  function sendMail(kind) {
    if (!CFG.mailUrl || !token) return;
    try { fetch(CFG.mailUrl, { method: "POST", mode: "no-cors", keepalive: true, body: JSON.stringify({ token, kind }) }).catch(() => {}); } catch {}
  }

  // la soirée dans l'agenda du téléphone, avec le lien perso et un rappel la veille
  function addToCalendar() {
    const lieu = (S.settings.lieu || "").trim() || "20 rue Raphael Daillan, 13910 Maillane";
    const title = "The Saturday Lemonovo 🍋";
    const details = "Le revivre du jour de l’an. Repas, bar & cocktails à volonté. Dress code : sur son 31.\nMa réservation : " + personalLink();
    const start = "20270130T190000Z", end = "20270131T030000Z"; // 20h → 4h, heure de Paris
    if (/Android/i.test(navigator.userAgent)) {
      const q = new URLSearchParams({ action: "TEMPLATE", text: title, dates: start + "/" + end, details, location: lieu });
      window.open("https://calendar.google.com/calendar/render?" + q, "_blank", "noopener");
      return;
    }
    const e = v => v.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Lemonovo//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      "BEGIN:VEVENT", "UID:lemonovo-" + token + "@lemonovo-party.github.io", "DTSTAMP:" + stamp, "DTSTART:" + start, "DTEND:" + end,
      "SUMMARY:" + e(title), "LOCATION:" + e(lieu), "DESCRIPTION:" + e(details), "URL:" + personalLink(),
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:" + e("Demain soir : The Saturday Lemonovo !"), "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    if (/iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
      location.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);
      return;
    }
    const a = el("a", { href: URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" })), download: "lemonovo.ics" });
    document.body.append(a); a.click(); a.remove();
  }

  // partage du lien perso (WhatsApp, SMS, mail…) ; sinon un mail à soi-même
  async function sendMyLink() {
    const text = "Ma réservation pour The Saturday Lemonovo (samedi 30.01.27, 20h)";
    if (navigator.share) {
      try { await navigator.share({ title: "The Saturday Lemonovo", text, url: personalLink() }); return; }
      catch (err) { if (err && err.name === "AbortError") return; }
    }
    location.href = "mailto:" + encodeURIComponent(S.mine?.email || "") + "?subject=" + encodeURIComponent("🍋 " + text) + "&body=" + encodeURIComponent(text + " :\n" + personalLink());
  }

  async function saveReg() {
    const d = S.draft;
    const clean = s => (s || "").trim().replace(/\s+/g, " ");
    const first = clean(d.firstName), last = clean(d.lastName), email = clean(d.email).toLowerCase();
    if (!first || !last) { S.error = "Indique ton prénom et ton nom."; return renderReg(); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { S.error = "Indique un email valide."; return renderReg(); }
    const guests = d.guests.map(clean);
    if (guests.some(g => !g)) { S.error = "Donne un nom à chaque accompagnant (ou réduis le nombre de citrons)."; return renderReg(); }
    S.saving = true; S.error = ""; renderReg();
    const prev = S.mine;
    const args = { p_first: first, p_last: last, p_email: email, p_phone: clean(d.phone), p_size: d.partySize, p_guests: guests, p_note: clean(d.note) };
    try {
      if (prev) await rpc("update_reservation", { p_token: token, ...args });
      else {
        token = await rpc("register", args);
        lsSet("lemonovo-token", token);
        history.replaceState(null, "", location.pathname + "?r=" + token + location.hash);
        sendMail("inscription");
      }
      S.editing = false; S.draft = null; S.confirmCancel = false; S.justSaved = true;
      await loadMine();
      loadBasket().catch(() => {});
      const o = S.burstAt || { x: innerWidth / 2, y: innerHeight / 2 };
      FX.burst(o.x, o.y, { n: prev ? 30 : 80, kind: "mix", power: prev ? .9 : 1.4 });
      buzz([10, 50, 18]);
      toast(prev ? "Réservation mise à jour" : CFG.mailUrl ? "Inscrit·e ! Un mail de confirmation arrive 🍋" : "Inscrit·e ! Il reste le Wero 🍋");
    } catch (e) {
      const m = errText(e);
      S.error = m.includes("email_exists") ? "Cet email a déjà une réservation. Ouvre ton lien perso, ou demande-le aux organisateurs."
        : m.includes("invalid_input") ? "Un champ est mal rempli : vérifie les noms et l’email."
        : m.includes("full") ? "La liste est complète, préviens les organisateurs."
        : m.includes("not_found") ? "Cette réservation n’existe plus. Recharge la page."
        : "L’envoi a échoué. Vérifie ta connexion et réessaie.";
    } finally { S.saving = false; renderReg(); }
  }

  async function cancelReg() {
    try {
      await rpc("cancel_reservation", { p_token: token });
      lsDel("lemonovo-token"); token = null; S.mine = null;
      history.replaceState(null, "", location.pathname + location.hash);
      S.confirmCancel = false; S.draft = null; toast("Réservation annulée");
      loadBasket().catch(() => {});
    } catch { S.error = "L’annulation a échoué, réessaie."; }
    renderReg();
  }

  function checkPaid() {
    if (!S.mineLoaded) return;
    const r = S.mine, paid = !!r && payState(r.partySize, r.paid).kind === "paid";
    if (S.paidSeen === false && paid) {
      setTimeout(() => { FX.burst(innerWidth / 2, innerHeight * .4, { n: 110, kind: "party", power: 1.6 }); buzz([20, 60, 20, 60, 40]); toast("Ton Wero est arrivé, place confirmée !"); }, 300);
    }
    S.paidSeen = paid;
  }

  /* ---------- panier ---------- */
  function countTo(node, target) {
    const from = +node.dataset.v || 0; node.dataset.v = target;
    if (REDUCE || from === target) { node.textContent = target; return; }
    const t0 = performance.now(), dur = 700;
    const f = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); node.textContent = Math.round(from + (target - from) * e); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  function renderBasket() {
    const regs = S.basket;
    const n = regs.reduce((s, r) => s + (r.partySize || 1), 0);
    countTo($("#basket-n"), n);
    $("#basket-unit").textContent = n > 1 ? "agrumes inscrits" : "agrume inscrit";
    const ul = $("#chips"); ul.replaceChildren();
    let fresh = 0;
    for (const r of regs) {
      const isNew = !S.seenChips.has(r.id); S.seenChips.add(r.id);
      const li = el("li", { class: "chip" + (S.mine && r.id === S.mine.id ? " me" : "") + (isNew ? " pop" : "") }, `${r.firstName} ${r.lastInitial ? r.lastInitial + "." : ""}`.trim());
      if (isNew) li.style.animationDelay = (fresh++ * 55) + "ms";
      if (r.partySize > 1) li.append(el("span", { class: "plus", text: "+" + (r.partySize - 1) }));
      ul.append(li);
    }
    $("#basket-empty").hidden = regs.length > 0 || !S.basketLoaded;
  }

  /* ---------- hero interactions ---------- */
  (function hero() {
    // letters that hop when touched
    const title = $(".title");
    title.querySelectorAll("span").forEach(line => {
      const txt = line.textContent; line.textContent = "";
      for (const c of txt) line.append(c === " " ? " " : el("span", { class: "ch", text: c }));
    });
    const chars = [...title.querySelectorAll(".ch")];
    const hop = c => { c.classList.remove("hop"); void c.offsetWidth; c.classList.add("hop"); };
    chars.forEach(c => c.addEventListener("pointerenter", () => hop(c)));
    title.addEventListener("click", () => { chars.forEach((c, i) => setTimeout(() => hop(c), i * 40)); buzz(10); });
    // the lemon reacts to the pointer and can be squeezed
    const fig = $("#figure"), tilt = $("#tilt"), sq = $("#sq"), bubbles = [...fig.querySelectorAll(".bubble")];
    let lx = 0, ly = 0, lt = 0;
    addEventListener("pointermove", e => {
      if (REDUCE) return;
      const r = fig.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 1.4)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 1.4)));
      tilt.style.transform = `rotateY(${nx * 9}deg) rotateX(${-ny * 7}deg)`;
      bubbles.forEach((b, i) => b.style.transform = `translate(${nx * (i ? -14 : 12)}px, ${ny * (i ? -8 : 10)}px)`);
      const now = performance.now(), v = Math.hypot(e.clientX - lx, e.clientY - ly) / Math.max(16, now - lt);
      lx = e.clientX; ly = e.clientY; lt = now;
      FX.boost(Math.min(.012, v * .004));
    }, { passive: true });
    fig.addEventListener("pointerleave", () => { tilt.style.transform = ""; bubbles.forEach(b => b.style.transform = ""); });
    $("#lemon").addEventListener("click", e => {
      sq.classList.remove("squeeze"); void sq.offsetWidth; sq.classList.add("squeeze");
      FX.burst(e.clientX, e.clientY, { n: 42, kind: "mix", power: 1.15 });
      FX.boost(.05); buzz([12, 30, 12]);
    });
    // a pinch of zest wherever you tap on the empty page
    document.addEventListener("pointerdown", e => {
      if (e.target.closest("button,a,input,textarea,select,label,output,form,.ticket,.desk,.title,.figure,table,.console,.hof,.crate")) return;
      FX.burst(e.clientX, e.clientY, { n: 9, kind: "zest", power: .55 });
    });
    $("#cta-main").addEventListener("click", e => { FX.burst(e.clientX, e.clientY, { n: 18, kind: "mix", power: .8 }); buzz(10); });
    // countdown to the second New Year
    const target = new Date("2027-01-30T20:00:00+01:00").getTime();
    const cells = { d: $("#cd-d"), h: $("#cd-h"), m: $("#cd-m"), s: $("#cd-s") };
    const pad = n => String(n).padStart(2, "0");
    function tickCd() {
      let ms = target - Date.now();
      if (ms <= 0) { $("#countdown").replaceChildren(el("div", { class: "cd-cap", style: "font-size:14px;color:var(--yellow)", text: ms > -8 * 3600e3 ? "C’est ce soir, sortez les paillettes !" : "Merci, les agrumes, à l’année prochaine !" })); return; }
      const v = { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 };
      for (const k in v) {
        const txt = k === "d" ? String(v[k]) : pad(v[k]);
        if (cells[k].textContent !== txt) { cells[k].textContent = txt; if (!REDUCE) { cells[k].classList.remove("tick"); void cells[k].offsetWidth; cells[k].classList.add("tick"); } }
      }
      setTimeout(tickCd, 1000 - (Date.now() % 1000));
    }
    tickCd();
  })();

  /* ---------- line-up : pull the record, drop the needle ---------- */
  (function lineup() {
    const sleeves = [...document.querySelectorAll(".sleeve")];
    let actx = null, busyUntil = 0;
    function beat() {
      if (lsGet("lemonovo-sound") === "off" || Jukebox.isPlaying()) return;
      try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
      if (actx.state === "suspended") actx.resume().catch(() => {});
      const now = actx.currentTime; if (now < busyUntil) return;
      const spb = 60 / 122, t0 = now + .12; busyUntil = t0 + spb * 8;
      // needle crackle
      const n = actx.createBuffer(1, actx.sampleRate * .12, actx.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() < .02 ? (Math.random() * 2 - 1) * .6 : (Math.random() * 2 - 1) * .03;
      const crackle = actx.createBufferSource(); crackle.buffer = n; crackle.connect(actx.destination); crackle.start(now);
      const noise = actx.createBuffer(1, actx.sampleRate * .06, actx.sampleRate), nd = noise.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      for (let i = 0; i < 8; i++) {
        const t = t0 + i * spb, fade = i < 6 ? 1 : (8 - i) / 3;
        const o = actx.createOscillator(), g = actx.createGain();
        o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + .12);
        g.gain.setValueAtTime(.55 * fade, t); g.gain.exponentialRampToValueAtTime(.001, t + .32);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + .35);
        const h = actx.createBufferSource(), hp = actx.createBiquadFilter(), hg = actx.createGain();
        h.buffer = noise; hp.type = "highpass"; hp.frequency.value = 7000;
        hg.gain.setValueAtTime(.09 * fade, t + spb / 2); hg.gain.exponentialRampToValueAtTime(.001, t + spb / 2 + .05);
        h.connect(hp).connect(hg).connect(actx.destination); h.start(t + spb / 2);
      }
    }
    function scratch() {
      if (lsGet("lemonovo-sound") === "off") return;
      try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
      if (actx.state === "suspended") actx.resume().catch(() => {});
      const t = actx.currentTime + .02, len = .5;
      const buf = actx.createBuffer(1, actx.sampleRate * len, actx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = actx.createBufferSource(), bp = actx.createBiquadFilter(), g = actx.createGain();
      src.buffer = buf; bp.type = "bandpass"; bp.Q.value = 6;
      // aller-retour de la main sur le disque
      bp.frequency.setValueAtTime(500, t); bp.frequency.exponentialRampToValueAtTime(2600, t + .12);
      bp.frequency.exponentialRampToValueAtTime(380, t + .26); bp.frequency.exponentialRampToValueAtTime(2200, t + .38);
      bp.frequency.exponentialRampToValueAtTime(600, t + .48);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .03);
      g.gain.setValueAtTime(.5, t + .22); g.gain.exponentialRampToValueAtTime(.08, t + .26); g.gain.exponentialRampToValueAtTime(.45, t + .3);
      g.gain.exponentialRampToValueAtTime(.0001, t + len);
      src.connect(bp).connect(g).connect(actx.destination); src.start(t); src.stop(t + len);
    }
    const SLEEVE = {
      a: { url: "https://www.youtube.com/watch?v=o8QlowbrgJY&t=270", label: "Face A · Simba Music — Does It Matter (Ajna Remix)" },
      // vidéo officielle Defected, puis d'autres uploads du même extended mix si l'ayant droit bloque la lecture
      b: { url: "https://www.youtube.com/watch?v=PSGcbwRasmY&t=75", alts: ["gz9PyZ-jg5U", "Nzw8AGAftNg", "0zdXUDI42Cw"], label: "Face B · Capullo Sound — If I Can’t Get Down (Mousse T.’s Funky Shizzle Mix)" },
      c: { url: "https://www.youtube.com/watch?v=a1Femq4NPxs&t=85", label: "Face C · Jojo & José — Baile Inolvidable" }
    };
    function sleeveClip(s) {
      const k = s.dataset.dj, def = SLEEVE[k]; if (!def) return null;
      // les anciens réglages par défaut ne comptent pas comme un choix de l'organisatrice
      const OLD = ["https://www.youtube.com/watch?v=o8QlowbrgJY&t=48", "https://www.youtube.com/watch?v=LJL0eh9wbrg&t=50", "https://www.youtube.com/watch?v=zqW8QJXYkoU&t=45", "https://www.youtube.com/watch?v=sQ1OlZ50GLE&t=60", "https://www.youtube.com/watch?v=Hg3G1E2tNCA&t=137"];
      const custom = S.tracks && S.tracks[k] && !OLD.includes(S.tracks[k].trim()) ? S.tracks[k].trim() : null;
      const url = custom || def.url;
      const id = (url.match(/(?:[?&]v=|youtu\.be\/|\/embed\/|\/shorts\/)([A-Za-z0-9_-]{11})/) || [])[1];
      if (!id) return null;
      const tm = url.match(/[?&#](?:t|start)=([0-9hms]+)/);
      let start = 0;
      if (tm) { const v = tm[1]; if (/^\d+$/.test(v)) start = +v; else { const h = /(\d+)h/.exec(v), m = /(\d+)m/.exec(v), sx = /(\d+)s/.exec(v); start = (h ? h[1] * 3600 : 0) + (m ? m[1] * 60 : 0) + (sx ? +sx[1] : 0); } }
      return { key: k, id, start, label: def.label, alts: custom ? [] : (def.alts || []).slice() };
    }
    function drop(s) {
      sleeves.forEach(o => { if (o !== s) o.classList.remove("playing"); });
      s.classList.remove("playing"); void s.offsetWidth; s.classList.add("out", "playing");
      if (matchMedia("(hover: none)").matches) s.scrollIntoView({ behavior: REDUCE ? "auto" : "smooth", block: "nearest", inline: "center" });
      setTimeout(() => FX.at(s.querySelector(".vinyl"), { n: 46, kind: "party", power: 1.25 }), 140);
      buzz([12, 40, 12, 40, 24]); scratch();
      const c = sleeveClip(s);
      // le morceau part tout de suite dans le lecteur du jukebox (le portrait reste sur la pochette)
      if (!(c && typeof Jukebox !== "undefined" && Jukebox.playClip(c))) setTimeout(beat, 450);
      clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove("playing"), 4500);
    }
    sleeves.forEach(s => s.querySelector(".cover").append(el("span", { class: "onair", text: "On air" })));

    // la pochette dont le morceau passe garde son disque qui tourne et son badge ON AIR
    setInterval(() => {
      const k = typeof Jukebox !== "undefined" && Jukebox.isPlaying() ? Jukebox.clipKey() : null;
      sleeves.forEach(s => s.classList.toggle("live", k === s.dataset.dj));
    }, 700);
    sleeves.forEach(s => {
      s.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") s.classList.add("out"); });
      s.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !s.classList.contains("playing") && !s.classList.contains("video-on")) s.classList.remove("out"); });
      s.addEventListener("click", () => drop(s));
      s.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); drop(s); } });
    });
    // on touch screens, the sleeve centred in the crate pulls its record out by itself
    if (matchMedia("(hover: none)").matches && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(es => es.forEach(en => en.target.classList.toggle("out", en.intersectionRatio > .9 || en.target.classList.contains("playing") || en.target.classList.contains("video-on"))), { threshold: [0, .5, .9, 1] });
      sleeves.forEach(s => io.observe(s));
    }
  })();

  /* ---------- ARCADE: Citron pressé ---------- */
  const Arcade = (() => {
    const cv = $("#game"), g = cv.getContext("2d");
    const W = 160, H = 144, GY = 114;
    const C = { bg: "#ebe47c", li: "#f9f4bd", mid: "#9c9d3e", ink: "#2a2b20" };
    const FONT = '"Press Start 2P", ui-monospace, monospace';
    const HOUR_LEN = 16; // seconds per in-game hour
    const hooks = { start: null, lemon: null, over: null };
    const spr = (rows, map) => {
      const c = document.createElement("canvas"); c.width = rows[0].length; c.height = rows.length;
      const x = c.getContext("2d");
      rows.forEach((r, y) => [...r].forEach((ch, xx) => { if (map[ch]) { x.fillStyle = map[ch]; x.fillRect(xx, y, 1, 1); } }));
      return c;
    };
    const M = { k: C.ink, l: C.li, m: C.mid, y: C.bg };
    // couleurs façon Game Boy Color : chaque objet a ses teintes, le ciel change avec l'heure
    const K = {
      k: "#2a2b20", w: "#ffffff", Y: "#fff7b0", y: "#ffe03a", o: "#e3a40a", g: "#5cbf4a",
      b: "#a0663a", B: "#5e3518", i: "#e8fbff", c: "#78d6f2", v: "#3fae68", V: "#1f7040",
      G: "#ffd23a", O: "#f08c12", s: "#e4e7ee", S: "#8d93a3", p: "#ff74ad", P: "#c93a78"
    };
    const PALS = [
      ["#ebe47c", "#f9f4bd", "#9c9d3e", "#2a2b20"],   // 20H : citron
      ["#f3d667", "#fcf0b6", "#b08a2c", "#2a2b20"],   // 21H : apéro doré
      ["#f7bb78", "#fde4c4", "#b5653a", "#2b1f1a"],   // 22H : coucher de soleil
      ["#f4a3ad", "#fde1e5", "#b24e6c", "#2b1a22"],   // 23H : rose
      ["#c4a8ec", "#ede3fc", "#7550b0", "#1f1830"],   // 00H : violet de minuit
      ["#262350", "#3b3775", "#a99cf0", "#fff4a8"]    // après minuit : nuit blanche
    ];
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const palNow = PALS[0].map(hex);
    let palIdx = 0;
    function tickPalette(dt) {
      const tgt = PALS[palIdx].map(hex), k = Math.min(1, dt * .035);
      palNow.forEach((c, j) => c.forEach((v, n) => { c[n] = v + (tgt[j][n] - v) * k; }));
      const rgb = c => `rgb(${c.map(Math.round).join(",")})`;
      C.bg = rgb(palNow[0]); C.li = rgb(palNow[1]); C.mid = rgb(palNow[2]); C.ink = rgb(palNow[3]);
    }
    const PARTY = ["#ff74ad", "#78d6f2", "#ffe03a", "#5cbf4a", "#ffffff", "#f08c12"];
    const S_ = {
      lemon: spr(["......kg.....", "....kkkkk....", "..kkYYyyyok..", ".kYYyyyyyyok.", "kkYyyyyyyyokk", ".kyyyyyyyook.", "..kkyyyookk..", "....kkkkk...."], K),
      seed: spr(["..k..", ".kbk.", "kbbBk", "kbBBk", "kBBBk", ".kBk.", "..k.."], K),
      ice: spr([".kkkkkk.", "kiiiiick", "kiwwiick", "kiwiiick", "kiiiicck", "kiiiicck", "kcccccck", ".kkkkkk."], K),
      bottle: spr([".kkk.", ".kGk.", "..k..", ".kvk.", ".kvk.", "kvvVk", "kvwVk", "kGGOk", "kvvVk", "kvvVk", "kvVVk", "kkkkk"], K)
    };
    const discoRows = ["...kkk...", ".kmlmlmk.", ".klmlmlk.", "kmlmlmlmk", "klmlmlmlk", "kmlmlmlmk", ".klmlmlk.", ".kmlmlmk.", "...kkk..."];
    S_.disco = spr(discoRows, { k: K.k, l: K.s, m: K.S }); const DISCO2 = spr(discoRows, { k: K.k, l: K.p, m: K.c });
    const miniRows = ["..kkk..", ".klllk.", "kllllmk", ".klmmk.", "..kkk.."];
    const MINI = spr(miniRows, { k: K.k, l: K.y, m: K.o }), MINI_OFF = spr(miniRows, { k: "rgba(42,43,32,.45)" });
    const SLICE = spr([".kkk.", "kYyYk", "kykyk", "kYyYk", ".kkk."], K);
    const GLASSI = spr(["kkkkk", "kyyyk", ".kyk.", "..k..", ".kkk."], K);
    // MAJ 2.0 : citron d'or, shaker aimanté, étoile à paillettes (invincible)
    S_.gold = spr(["......kg.....", "....kkkkk....", "..kkwwGGGOk..", ".kwwGGGGGGOk.", "kkwGGGGGGGOkk", ".kGGGGGGGOOk.", "..kkGGGOOkk..", "....kkkkk...."], K);
    S_.shaker = spr(["..kkk..", "..kpk..", ".kkkkk.", "kssssSk", "kswssSk", "kssssSk", "kkkkkkk", "kssssSk", "ksssSSk", "kssssSk", ".kkkkk."], K);
    S_.star = spr(["....k....", "...kpk...", "...kpk...", "kkkkwkkkk", "kpppwppPk", ".kppppPk.", "..kppPk..", ".kpPkkPk.", ".kPk.kPk.", ".kk...kk."], K);
    const INF = spr([".pp...pp.", "p..p.p..p", "p...p...p", "p..p.p..p", ".pp...pp."], K);
    const POWER = { gold: 1, shaker: 1, star: 1, disco: 1, bottle: 1 };

    let st = "title", score = 0, lives = 3, combo = 0, juice = 0, glasses = 0, items = [], pops = [], splats = [], bits = [];
    let px = W / 2, prevPx = W / 2, lean = 0, target = null, elapsed = 0, spawn = 0, fever = 0, slowmo = 0, shake = 0, flash = 0, frame = 0, overT = 0;
    let hourIdx = 0, midnight = null, banner = null, page = 0, pageT = 0, maxHour = 0;
    let inv = 0, magnet = 0, maxCombo = 0, cleanHour = true, rivals = [], kingSaid = false, lastFinal = null;
    // v3 : verre qui grandit, défi du jour, fantôme, trophées
    let glassLvl = 0, glassProg = 0, playT = 0, tr = { p: "", s: [] }, ghost = null, ghostGeneral = null, ghostDaily = null, ghostBeaten = false;
    let drops = 0, taunt = "", wall = null, discos = 0, lastScore = 0, lastMode = "free", dailyTop = [], dailyMine = null, dailyDay = "";
    const CATCH = [10, 13, 16];
    const parisDay = () => { try { return new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(new Date()); } catch { return new Date().toISOString().slice(0, 10); } };
    const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const hashStr = str => { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
    let rng = Math.random, mode = lsGet("lemonovo-mode") === "daily" ? "daily" : "free", playMode = "free";
    let raf = 0, lastT = 0, visible = false, dragging = false, pending = 0;
    let hof = [], myBest = 0, myRank = 0, connected = false;
    let PLAYER = lsGet("lemonovo-player");
    if (!PLAYER || !UUID_RE.test(PLAYER)) {
      PLAYER = (crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)));
      lsSet("lemonovo-player", PLAYER);
    }
    let localBest = +(lsGet("lemonovo-best") || 0);
    const keys = { l: false, r: false };
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const best = () => Math.max(localBest, myBest);
    const hourLabel = i => String((20 + i) % 24).padStart(2, "0") + "H";

    /* joueur : prénom en entier + avatar citron */
    const AV = window.LemonAvatars;
    const cleanName = v => String(v || "").replace(/[<>\u0000-\u001f\u007f]/g, "").replace(/\s+/g, " ").trim().slice(0, 20);
    const playerName = () => cleanName(lsGet("lemonovo-name") || myReg()?.firstName || lsGet("lemonovo-ini")) || "Citron";
    // il faut un prénom pour jouer : pas de « Citron » anonyme au classement
    // un prénom déjà connu suffit : celui du joueur, celui de l'inscription à la soirée, ou celui du Hall of fame
    const realName = n => { n = cleanName(n); return n && n.toLowerCase() !== "citron" ? n : ""; };
    const hasName = () => { if (realName(lsGet("lemonovo-name"))) return true; const r = realName(myReg()?.firstName); if (r) lsSet("lemonovo-name", r); return !!r; };
    let named = hasName(), playAfterName = false;
    const playerAvatar = () => { const a = lsGet("lemonovo-avatar"); return AV && AV.valid(a) && !(AV.unlockAt(a) > +(lsGet("lemonovo-total") || 0)) ? a : "classique"; };
    const iniOf = n => n.normalize("NFD").replace(/[^A-Za-z0-9]/g, "").slice(0, 3).toUpperCase() || "CIT";
    // nom court pour l'écran de la console (police pixel : sans accents, 5 lettres)
    const shortName = h => (nameOf(h).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim().split(" ")[0] || "???").slice(0, 9);
    // après minuit, l'écran passe en mode nuit
    let isNight = false;
    const night = on => { isNight = !!on; };
    const nameOf = h => cleanName(h.name || h.initials) || "???";
    const prizeIcon = () => { const s = el("span", { class: "tk", "aria-hidden": "true" }); s.innerHTML = $(".prize-ic").innerHTML; return s; };
    const avEl = (id, cls) => { const s = el("span", { class: "av " + (cls || ""), "aria-hidden": "true" }); s.innerHTML = AV ? AV.svg(id || "classique") : ""; return s; };
    let pendingTrace = null;
    /* trophées (perso, gardés sur le téléphone) */
    const TROPHIES = [
      ["premier", "Premier zeste", "Attraper ton premier citron"],
      ["citronnade", "Citronnade", "Remplir un verre de 10 citrons"],
      ["combo25", "En feu", "Faire un combo de 25"],
      ["combo50", "Inarrêtable", "Faire un combo de 50"],
      ["minuit", "Minuit pile", "Tenir jusqu’à minuit"],
      ["douze", "12 sur 12", "Attraper les 12 citrons de minuit"],
      ["nuitblanche", "Nuit blanche", "Tenir jusqu’à 3h du matin"],
      ["or", "Doigts d’or", "Attraper un citron d’or"],
      ["disco", "Disco fever", "3 boules disco dans une partie"],
      ["seau", "Seau à champagne", "Faire grandir ton verre jusqu’au seau"],
      ["parfait", "Sans faute", "Finir une heure sans rien rater"],
      ["p500", "500 points", "Faire 500 points en une partie"],
      ["p1000", "Mille citrons", "Faire 1 000 points en une partie"],
      ["defi", "Défi relevé", "Jouer un défi du jour"],
      ["fantome", "Chasseur de fantôme", "Battre le fantôme du n°1"],
      ["habitue", "Habitué·e", "Jouer 20 parties"]
    ];
    let got;
    try { got = new Set(JSON.parse(lsGet("lemonovo-trophies") || "[]")); } catch { got = new Set(); }
    function trophy(id) {
      if (got.has(id)) return;
      const t = TROPHIES.find(x => x[0] === id); if (!t) return;
      got.add(id); lsSet("lemonovo-trophies", JSON.stringify([...got]));
      if (st === "play") { say("TROPHEE !", t[1], 90); Snd.play("pass"); }
      else toast("🏆 Trophée : " + t[1]);
      renderTrophies(id);
    }
    function renderTrophies(fresh) {
      const box = $("#hof-trophies"); if (!box) return;
      box.replaceChildren(
        el("summary", {}, "Mes trophées ", el("b", { text: `${got.size}/${TROPHIES.length}` })),
        el("ul", { class: "tro-grid" }, TROPHIES.map(([id, name, desc]) => el("li", { class: "tro" + (got.has(id) ? " on" : "") + (id === fresh ? " new" : "") },
          (() => { const i = el("span", { class: "tro-ic", "aria-hidden": "true" }); i.innerHTML = '<svg viewBox="0 0 12 12" shape-rendering="crispEdges"><path d="M2 1h8v1h2v3h-1v1h-1v1H9v1H8v1h1v1h1v2H2v-2h1V9h1V8H3V7H2V6H1V5H0V2h2zm0 2H1v1h1zm9 0h-1v1h1z" fill="currentColor"/></svg>'; return i; })(),
          el("span", { class: "tro-t" }, el("strong", { text: name }), el("small", { text: desc }))))));
    }
    /* points au total (débloquent des avatars) */
    let total = +(lsGet("lemonovo-total") || localBest || 0), games = +(lsGet("lemonovo-games") || 0);
    const fmt = n => n.toLocaleString("fr-FR");
    function endOfGame() {
      games++; lsSet("lemonovo-games", String(games));
      if (games >= 20) trophy("habitue");
      if (playMode === "daily" && score > 0) trophy("defi");
      const before = total; total += score; lsSet("lemonovo-total", String(total));
      if (AV) AV.list.filter(a => a.unlock && before < a.unlock && total >= a.unlock).forEach(a => setTimeout(() => toast("🍋 Nouveau citron débloqué : " + a.name + " !"), 900));
      refreshPicker();
    }
    const traceStr = () => JSON.stringify({ v: 1, p: tr.p, s: tr.s.join(",") });
    async function pushScore(sc, trace) {
      const name = playerName(), base = { p_player: PLAYER, p_name: name, p_avatar: playerAvatar(), p_score: sc, p_token: token || null };
      if (trace) { try { await rpc("submit_player_score", { ...base, p_trace: trace }); return true; } catch {} }
      // p_token relie le score à la réservation de ce téléphone : c'est ce qui permet de remettre l'entrée offerte au gagnant
      try { await rpc("submit_player_score", base); return true; }
      catch { await rpc("submit_score", { p_player: PLAYER, p_initials: iniOf(name), p_score: sc }); return false; } // base pas encore mise à jour : le citron n'est pas enregistré
    }

    /* chip-tune */
    const Snd = {
      on: lsGet("lemonovo-sound") !== "off", ctx: null,
      ensure() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch {} } if (this.ctx && this.ctx.state === "suspended") this.ctx.resume().catch(() => {}); },
      tone(f, d, when = 0, type = "square", vol = .05) {
        const c = this.ctx; if (!c) return;
        const t0 = c.currentTime + when, o = c.createOscillator(), gn = c.createGain();
        o.type = type; o.frequency.setValueAtTime(f, t0);
        gn.gain.setValueAtTime(vol, t0); gn.gain.exponentialRampToValueAtTime(.0001, t0 + d);
        o.connect(gn).connect(c.destination); o.start(t0); o.stop(t0 + d + .02);
      },
      play(n) {
        if (!this.on) return; this.ensure(); if (!this.ctx) return;
        const T = (...a) => this.tone(...a);
        if (n === "catch") { T(880, .05); T(1320, .07, .045); }
        else if (n === "cheers") [523, 659, 784, 1047, 1319].forEach((f, i) => T(f, .11, i * .07));
        else if (n === "disco") [784, 988, 1175, 1568, 1175, 1568, 2093].forEach((f, i) => T(f, .07, i * .055, "square", .04));
        else if (n === "ice") [2093, 1760, 1397, 1175].forEach((f, i) => T(f, .12, i * .06, "triangle", .07));
        else if (n === "pop") { T(140, .05, 0, "square", .07); [784, 1047, 1568].forEach((f, i) => T(f, .08, .06 + i * .06)); }
        else if (n === "hurt") { T(180, .22, 0, "sawtooth", .06); T(120, .2, .08, "sawtooth", .05); }
        else if (n === "miss") { T(392, .08); T(262, .16, .08); }
        else if (n === "over") [392, 330, 262, 196, 131].forEach((f, i) => T(f, .2, i * .16));
        else if (n === "start") [523, 659, 784].forEach((f, i) => T(f, .08, i * .07));
        else if (n === "hour") { T(1047, .08); T(1568, .14, .09); }
        else if (n === "bell") [0, .45, .9].forEach(w => { T(523, .7, w, "triangle", .09); T(1046, .5, w, "sine", .03); });
        else if (n === "boom") { T(90 + Math.random() * 60, .25, 0, "sawtooth", .05); T(1400 + Math.random() * 800, .05, .05, "square", .02); }
        else if (n === "loaded") [659, 784, 988, 1319, 1568].forEach((f, i) => T(f, .14, i * .09, "square", .05));
        else if (n === "gold") [1047, 1319, 1568, 2093, 2637].forEach((f, i) => T(f, .09, i * .045, "square", .045));
        else if (n === "magnet") [220, 330, 440, 660].forEach((f, i) => T(f, .1, i * .05, "triangle", .08));
        else if (n === "star") [523, 784, 1047, 784, 1047, 1319, 1568, 2093].forEach((f, i) => T(f, .07, i * .05, "square", .045));
        else if (n === "crack") { T(300, .05, 0, "square", .05); T(1200, .05, .04, "square", .03); }
        else if (n === "pass") { T(784, .07); T(1175, .07, .07); T(1568, .14, .14); }
      }
    };
    const sndBtn = $("#g-sound");
    const sndLabel = () => sndBtn.textContent = Snd.on ? "♪ Son : on" : "♪ Son : off";
    sndLabel();
    sndBtn.addEventListener("click", () => { Snd.on = !Snd.on; lsSet("lemonovo-sound", Snd.on ? "on" : "off"); sndLabel(); if (Snd.on) Snd.play("catch"); });

    const screenXY = (x, y) => { const r = cv.getBoundingClientRect(); return { x: r.left + x / W * r.width, y: r.top + y / H * r.height }; };
    const pageBurst = (n, kind, power, x = px, y = GY) => { const p = screenXY(x, y); FX.burst(p.x, p.y, { n, kind, power }); };
    const pop = (x, y, txt, c) => { const hw = txt.length * 2 + 2; pops.push({ x: clamp(x, hw, W - hw), y, txt, t: 0, c }); };
    const say = (txt, sub, dur = 100) => { banner = { txt, sub, t: 0, dur }; };
    const splash = (x, y, n = 6, c = K.y) => { for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - .5) * 2.2, vy: -1 - Math.random() * 1.6, t: 0, c }); };
    const firework = (x, y, col = PARTY[Math.floor(Math.random() * PARTY.length)]) => { for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; bits.push({ x, y, vx: Math.cos(a) * 1.6, vy: Math.sin(a) * 1.6, t: 0, c: i % 2 ? col : PARTY[(i >> 1) % PARTY.length], fw: 1 }); } Snd.play("boom"); };

    function start() {
      st = "play"; score = 0; lives = 3; combo = 0; juice = 0; glasses = 0; items = []; pops = []; splats = []; bits = [];
      px = prevPx = W / 2; target = null; elapsed = 0; spawn = 50; fever = 0; slowmo = 0; shake = 0; flash = 0;
      hourIdx = 0; maxHour = 0; midnight = null; say("20H", "LA SOIREE COMMENCE", 90);
      playMode = mode; rng = playMode === "daily" ? mulberry(hashStr("lemonovo-" + parisDay())) : Math.random;
      glassLvl = 0; glassProg = 0; playT = 0; tr = { p: "", s: [] }; discos = 0; drops = 0; ghostBeaten = false;
      ghost = playMode === "daily" ? ghostDaily : ghostGeneral;
      palIdx = 0; inv = 0; magnet = 0; maxCombo = 0; cleanHour = true; kingSaid = false; lastFinal = null; night(false);
      // les rivaux du Hall of fame, du plus petit au plus grand score : on les dépasse un par un
      rivals = (playMode === "daily" ? dailyTop : hof).filter(h => !h.me && h.score > 0).map(h => ({ name: shortName(h), score: h.score })).sort((a, b) => a.score - b.score);
      $("#hof-form").hidden = true; $("#g-led").classList.add("on");
      Snd.play("start"); buzz(10); kick();
      hooks.start?.();
    }
    function over() {
      st = "over"; overT = 0; $("#g-led").classList.remove("on");
      lastScore = score; lastMode = playMode;
      const TAUNTS = ["LE CITRON T'A PRESSE", "MEME LE FANTOME A PITIE", "ESSAIE AVEC LES DEUX MAINS", "TON VERRE A ENCORE SOIF",
        "LES PEPINS TE DISENT MERCI", "C'ETAIT UN ECHAUFFEMENT ?", "CITRON MOISI EN VUE", "TU JOUES AVEC LES COUDES ?", "LA LIMONADE ATTENDRA"];
      taunt = score === 0 ? "ZERO POINTE. RESPECT." : score < 40 ? TAUNTS[Math.floor(Math.random() * TAUNTS.length)] : "";
      const others = (playMode === "daily" ? dailyTop : hof).filter(h => !h.me);
      const above = others.filter(h => h.score > score).sort((a, b) => a.score - b.score);
      lastFinal = { place: above.length + 1, unknown: others.length >= 10 && above.length >= 10, next: above[0] ? { name: shortName(above[0]), gap: above[0].score - score + 1 } : null };
      Snd.play("over"); buzz([30, 60, 30]);
      if (score > localBest) { localBest = score; lsSet("lemonovo-best", String(score)); }
      endOfGame();
      if (sb && !(score > 0 && score > myBest)) rpc("count_game", { p_player: PLAYER, p_drops: drops }).catch(() => {});
      const trace = traceStr();
      if (score > 0 && sb && playMode === "daily") rpc("submit_daily", { p_player: PLAYER, p_name: playerName(), p_avatar: playerAvatar(), p_score: score, p_trace: trace }).then(loadDaily).catch(() => {});
      if (score > 0 && sb && score > myBest) {
        pending = score; pendingTrace = trace;
        // le record est enregistré tout de suite, même depuis l'écran de chargement ;
        // la première fois, on propose de mettre son prénom et de choisir son citron
        pushScore(score, trace).then(() => rpc("count_game", { p_player: PLAYER, p_drops: drops }).catch(() => {})).then(loadBoard).catch(() => {});
        if (!lsGet("lemonovo-name")) openProfile(true);
      }
      renderHof();
      hooks.over?.(score);
    }
    function loseLife(x, label) {
      cleanHour = false; combo = 0;
      // vies infinies : pendant les 12 coups de minuit et sous l'étoile à paillettes
      if (inv > 0 || (midnight && midnight.phase === "rain")) { shake = 4; pop(x, GY - 10, "OUPS"); buzz(15); return false; }
      lives--; shake = 10; pop(x, GY - 10, label); buzz(40);
      if (lives <= 0) { over(); return true; }
      return false;
    }
    function caught(it) {
      const t = it.type;
      if (t === "lemon") {
        combo++; maxCombo = Math.max(maxCombo, combo);
        if (it.rain && midnight) midnight.caught++;
        trophy("premier"); if (combo >= 25) trophy("combo25"); if (combo >= 50) trophy("combo50");
        const mult = Math.min(4, 1 + Math.floor(combo / 5)) * (fever > 0 ? 2 : 1);
        score += mult; juice++; pop(it.x, GY - 10, "+" + mult, mult >= 4 ? K.P : null); Snd.play("catch"); splash(px, GY, 5);
        if (combo > 0 && combo % 15 === 0) say("COMBO " + combo, "CITRON EN FEU", 70);
        hooks.lemon?.();
        if (juice >= 10) {
          juice = 0; glasses++; const b = 10 * (fever > 0 ? 2 : 1); score += b;
          pop(px, GY - 26, "SANTE +" + b); Snd.play("cheers"); flash = 8; buzz([10, 30, 10]);
          pageBurst(26, "drop", .9); trophy("citronnade");
          // le verre grandit toutes les 2 citronnades : coupe → pinte → seau à champagne
          if (++glassProg >= 2 && glassLvl < 2) {
            glassLvl++; glassProg = 0;
            say(glassLvl === 1 ? "PINTE !" : "SEAU A CHAMPAGNE !", "VERRE PLUS LARGE", 80); pageBurst(40, "glitter", 1);
            if (glassLvl === 2) trophy("seau");
          }
        }
      } else if (t === "disco") {
        fever = 6; score += 5; say("DISCO", "POINTS x2", 70); if (++discos >= 3) trophy("disco"); Snd.play("disco"); flash = 12; buzz([15, 25, 15]);
        pageBurst(40, "party", 1.1);
      } else if (t === "ice") {
        slowmo = 5; score += 2; say("FRAIS !", "TOUT RALENTIT", 70); Snd.play("ice"); splash(px, GY, 8, K.c);
      } else if (t === "bottle") {
        Snd.play("pop"); splash(px, GY - 4, 10, K.G);
        if (lives < 3) { lives++; say("POP !", "+1 VIE", 70); } else { score += 15; pop(px, GY - 12, "POP +15"); }
        buzz([8, 20, 8]);
      } else if (t === "gold") {
        combo++; maxCombo = Math.max(maxCombo, combo); juice++; hooks.lemon?.();
        const b = 25 * (fever > 0 ? 2 : 1); score += b; pop(px, GY - 14, "OR +" + b);
        say("CITRON D'OR", "+" + b + " POINTS", 60); Snd.play("gold"); flash = 10; buzz([10, 20, 10, 20]);
        pageBurst(36, "glitter", 1.1); trophy("or");
      } else if (t === "shaker") {
        magnet = 6; score += 3; say("SHAKER !", "LES CITRONS VIENNENT", 70); Snd.play("magnet"); buzz([8, 16, 8]);
      } else if (t === "star") {
        inv = 7; score += 5; say("PAILLETTES", "VIES INFINIES 7 S", 80); Snd.play("star"); flash = 12; buzz([10, 20, 10, 20, 30]);
        pageBurst(50, "party", 1.2);
      } else if (inv > 0) {
        score += 3; pop(it.x, GY - 10, "CRAC +3"); Snd.play("crack"); splash(px, GY, 6, K.b);
      } else {
        // un pépin casse le verre : il redescend d'une taille
        if (glassLvl > 0) { glassLvl--; glassProg = 0; pop(px, GY - 22, "VERRE CASSE", K.P); }
        Snd.play("hurt"); loseLife(it.x, "PEPIN !");
      }
      if (score >= 500) trophy("p500"); if (score >= 1000) trophy("p1000");
      if (ghost && !ghostBeaten && score > ghost.score) { ghostBeaten = true; trophy("fantome"); say("FANTOME BATTU !", ghost.me ? "NOUVEAU RECORD" : ghost.name, 90); }
      // on dépasse les joueurs du Hall of fame un par un
      while (rivals.length && score > rivals[0].score) {
        const r = rivals.shift();
        if (!rivals.length && !kingSaid) { kingSaid = true; say("N°1 !", "ROI DU CITRON", 110); Snd.play("cheers"); pageBurst(60, "party", 1.4); }
        else { say(r.name + " DEPASSE", rivals.length ? "PROCHAIN : " + rivals[0].name : "", 70); Snd.play("pass"); }
      }
    }
    function spawnItem(level, forceLemon) {
      // 8 tirages par objet, toujours dans le même ordre : le défi du jour est identique pour tous
      const R = [rng(), rng(), rng(), rng(), rng(), rng(), rng(), rng()];
      const r = R[0], seedP = Math.min(.36, .11 + level * .03);
      let type = "lemon";
      if (!forceLemon) {
        const table = [["disco", .04, 1], ["ice", .03, 2], ["bottle", playMode === "daily" ? .02 : lives < 3 ? .03 : .015, 2], ["gold", .018, 1], ["shaker", .02, 3], ["star", .013, 3]];
        let acc = 0;
        for (const [k, pr, min] of table) { if (level < min) continue; acc += pr; if (r < acc) { type = k; break; } }
        if (type === "lemon" && r < acc + seedP) type = "seed";
      }
      // minuit : les 12 citrons suivent un zigzag, rattrapables avec du doigté
      const x = forceLemon && midnight ? clamp(W / 2 + Math.sin(midnight.left * 1.15 + midnight.seed) * 58, 12, W - 12) : 12 + R[1] * (W - 24);
      const it = { type, x, bx: x, y: 8, rain: !!forceLemon, vy: forceLemon ? 1.05 : .5 + level * .09 + R[2] * .3, amp: 0, ph: R[3] * 6 };
      if (type === "lemon" && level >= 3 && !forceLemon && R[4] < .3) it.amp = 10 + R[5] * 10;
      items.push(it);
      if (type === "seed" && level >= 4 && R[6] < .35) items.push({ ...it, bx: clamp(x + (R[7] < .5 ? -22 : 22), 12, W - 12), x: 0, y: -8 });
    }
    function update(dt) {
      const speed = slowmo > 0 ? .55 : 1;
      elapsed += dt / 60; playT += dt / 60;
      // trace pour le fantôme : position du verre 2 fois par seconde, score chaque seconde
      while (tr.p.length < Math.floor(playT * 2) && tr.p.length < 2400) tr.p += String.fromCharCode(40 + Math.round(clamp(px, 0, W) / 2));
      while (tr.s.length < Math.floor(playT) && tr.s.length < 1200) tr.s.push(score);
      // in-game clock: 20H → 00H, then the night goes on
      const hNow = Math.floor(elapsed / HOUR_LEN);
      if (hNow > hourIdx && !midnight) {
        // heure parfaite : aucun citron raté, aucun pépin
        const perfect = cleanHour ? 10 * (hourIdx + 1) : 0; cleanHour = true;
        if (perfect) { score += perfect; pageBurst(20, "glitter", .8); trophy("parfait"); }
        hourIdx = hNow; maxHour = Math.max(maxHour, hourIdx);
        if (hourIdx === 4) { midnight = { left: 12, t: -40, phase: "rain", caught: 0, seed: rng() * 6 }; say("MINUIT", "VIES INFINIES !", 120); Snd.play("bell"); }
        else { say(hourLabel(hourIdx), perfect ? "HEURE PARFAITE +" + perfect : hourIdx > 4 ? (hourIdx === 5 ? "AFTER : NUIT BLANCHE" : "LA NUIT CONTINUE") : "ENCORE PLUS VITE", 70); Snd.play("hour"); }
        if (hourIdx >= 5) night(true);
        if (hourIdx === 4) trophy("minuit"); if (hourIdx >= 7) trophy("nuitblanche");
      }
      const level = 1 + hourIdx;
      palIdx = isNight ? 5 : Math.min(4, hourIdx);
      const sp = 2.3 + Math.min(1.5, level * .12);
      prevPx = px;
      if (keys.l) { px -= sp * dt; target = null; }
      if (keys.r) { px += sp * dt; target = null; }
      if (target != null) px += clamp(target - px, -sp * 1.7 * dt, sp * 1.7 * dt);
      px = clamp(px, 10, W - 10);
      lean += (clamp((px - prevPx) / Math.max(dt, .5), -2.5, 2.5) - lean) * .3;
      if (midnight) {
        midnight.t += dt;
        if (midnight.phase === "rain") {
          if (midnight.left > 0 && midnight.t > 24) { midnight.t = 0; midnight.left--; spawnItem(level, true); }
          if (midnight.left === 0 && !items.length) {
            const perfect = midnight.caught === 12, b = perfect ? 75 : 25 + midnight.caught * 2;
            if (perfect) trophy("douze");
            midnight.phase = "fw"; midnight.t = 0; score += b;
            say(perfect ? "12 SUR 12 !" : "BONNE ANNEE", (perfect ? "PARFAIT +" : midnight.caught + "/12 · +") + b, 150);
            flash = 14; pageBurst(perfect ? 140 : 90, "party", 1.6, W / 2, 40); buzz([20, 40, 20, 40, 60]); night(true);
          }
        } else if (midnight.phase === "fw") {
          if (midnight.t >= (midnight.next || 0)) { firework(20 + Math.random() * (W - 40), 30 + Math.random() * 40); midnight.next = midnight.t + 18; }
          if (midnight.t > 160) { midnight = null; elapsed = Math.max(elapsed, (hourIdx + 1) * HOUR_LEN - 2); }
        }
      } else {
        spawn -= dt * speed;
        if (spawn <= 0) { spawn = Math.max(14, 52 - level * 5) * (.7 + rng() * .6); spawnItem(level); }
      }
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i], s = it.type === "disco" ? S_.disco : S_[it.type];
        const prevBottom = it.y + s.height;
        it.y += it.vy * dt * speed;
        if (magnet > 0 && (it.type === "lemon" || it.type === "gold") && it.y > 24) it.bx += clamp(px - it.bx, -1.4 * dt, 1.4 * dt);
        it.x = it.amp ? clamp(it.bx + Math.sin(it.y / 14 + it.ph) * it.amp, 8, W - 8) : it.bx;
        const bottom = it.y + s.height;
        if (bottom >= GY - 1 && prevBottom <= GY + 6 && Math.abs(it.x - px) <= CATCH[glassLvl]) { items.splice(i, 1); caught(it); if (st !== "play") return; continue; }
        if (it.y > H - 6) {
          items.splice(i, 1);
          if (it.type === "lemon") { drops++; splats.push({ x: it.x, t: 0 }); Snd.play("miss"); if (loseLife(it.x, "SPLASH")) return; }
          else if (it.type === "gold") cleanHour = false;
        }
      }
      fever = Math.max(0, fever - dt / 60); slowmo = Math.max(0, slowmo - dt / 60);
      inv = Math.max(0, inv - dt / 60); magnet = Math.max(0, magnet - dt / 60);
    }
    function idle(dt) {
      if (st === "over") { overT += dt; return; }
      pageT += dt; if (pageT > 260) { pageT = 0; page = (page + 1) % 3; }
      spawn -= dt;
      if (page === 0 && spawn <= 0 && items.length < 6) { spawn = 40 + Math.random() * 40; const x = 10 + Math.random() * (W - 20); items.push({ type: Math.random() < .15 ? "disco" : "lemon", x, bx: x, y: -10, vy: .35 + Math.random() * .3 }); }
      for (let i = items.length - 1; i >= 0; i--) { items[i].y += items[i].vy * dt; if (items[i].y > H) items.splice(i, 1); }
    }

    /* drawing */
    function text(t, x, y, size = 8, align = "center", color = C.ink) { g.font = size + "px " + FONT; g.textAlign = align; g.textBaseline = "top"; g.fillStyle = color; g.fillText(t, x, y); }
    // mini police pixel 3x5 pour les messages pendant la partie (ils ne cachent plus le jeu)
    const GLYPHS = { ">": "#...#...#.#.#..", "?": "##...#.#.....#.", A: ".#.#.#####.##.#", B: "##.#.###.#.###.", C: ".###..#..#...##", D: "##.#.##.##.###.", E: "####..##.#..###", F: "####..##.#..#..", G: ".###..#.##.#.##", H: "#.##.#####.##.#", I: "###.#..#..#.###", J: "..#..#..##.#.#.", K: "#.##.###.#.##.#", L: "#..#..#..#..###", M: "#.########.##.#", N: "##.#.##.##.##.#", O: ".#.#.##.##.#.#.", P: "##.#.###.#..#..", Q: ".#.#.##.###..##", R: "##.#.###.#.##.#", S: ".###...#...###.", T: "###.#..#..#..#.", U: "#.##.##.##.####", V: "#.##.##.#.#..#.", W: "#.##.########.#", X: "#.##.#.#.#.##.#", Y: "#.##.#.#..#..#.", Z: "###..#.#.#..###", "0": "####.##.##.####", "1": ".#.##..#..#.###", "2": "##...#.#.#..###", "3": "##...#.#...###.", "4": "#.##.####..#..#", "5": "####..##...###.", "6": ".###..####.####", "7": "###..#.#..#..#.", "8": "####.#####.####", "9": "####.####..###.", "!": ".#..#..#.....#.", "'": ".#..#..........", ":": "....#.....#....", "/": "..#..#.#.#..#..", "+": "....#.###.#....", "-": "......###......", ".": ".............#.", "\u00b0": ".#.#.#.#.......", "\u00b7": ".......#.......", x: "...#.#.#.#.#...", " ": "..............." };
    // M et W en 5 pixels de large : en 3 pixels on les confond avec N et U
    const WIDE = { M: "#...###.###.#.##...##...#", W: "#...##...##.#.###.###...#" };
    function tiny(t, x, y, color = C.ink, align = "center", sc = 1) {
      const str = String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/X(?=\d)/g, "x");
      const cols = ch => WIDE[ch] ? 5 : 3;
      const w = [...str].reduce((n, ch) => n + (cols(ch) + 1) * sc, 0) - sc;
      let cx = Math.round(align === "center" ? x - w / 2 : align === "right" ? x - w : x);
      g.fillStyle = color;
      for (const ch of str) {
        const n = cols(ch), gl = WIDE[ch] || GLYPHS[ch] || GLYPHS[" "];
        for (let i = 0; i < n * 5; i++) if (gl[i] === "#") g.fillRect(cx + (i % n) * sc, Math.round(y) + Math.floor(i / n) * sc, sc, sc);
        cx += (n + 1) * sc;
      }
      return w;
    }
    function box(x, y, w, h) { g.fillStyle = C.li; g.fillRect(x, y, w, h); g.fillStyle = C.ink; g.fillRect(x, y, w, 2); g.fillRect(x, y + h - 2, w, 2); g.fillRect(x, y, 2, h); g.fillRect(x + w - 2, y, 2, h); }
    function drawGarland() {
      const sway = Math.round(Math.sin(frame / 40) * 1.5);
      g.fillStyle = C.ink; g.fillRect(0, 8, W, 1);
      for (let x = 2, i = 0; x < W; x += 10, i++) {
        const dx = x + sway, lit = st === "play" && (Math.floor(frame / (fever > 0 ? 5 : 18)) + i) % 3 !== 0;
        g.fillStyle = lit ? PARTY[(i + Math.floor(frame / 30)) % 4] : C.mid;
        g.fillRect(dx, 9, 5, 1); g.fillRect(dx + 1, 10, 3, 1); g.fillRect(dx + 2, 11, 1, 1);
        if (lit && fever > 0) { g.globalAlpha = .35; g.fillRect(dx - 1, 12, 7, 2); g.globalAlpha = 1; }
      }
    }
    const STARS = Array.from({ length: 26 }, (_, i) => ({ x: (i * 53 + 17) % W, y: 18 + (i * 37) % 80, p: i * 7 }));
    function drawAmbience() {
      if (palIdx === 5) for (const s of STARS) { if ((frame + s.p) % 90 < 70) { g.fillStyle = (frame + s.p) % 90 < 8 ? "#ffffff" : C.mid; g.fillRect(s.x, s.y, 1, 1); } }
      if (fever > 0) {
        // boule disco : faisceaux colorés qui balaient l'écran
        g.save(); g.globalAlpha = .16;
        for (let i = 0; i < 4; i++) {
          const a = frame / 40 + i * 1.57, x2 = W / 2 + Math.cos(a) * 140;
          g.fillStyle = PARTY[i]; g.beginPath(); g.moveTo(W / 2, 8); g.lineTo(x2 - 14, H); g.lineTo(x2 + 14, H); g.closePath(); g.fill();
        }
        g.restore();
      }
    }
    function drawItems() {
      for (const it of items) {
        const s = it.type === "disco" ? (frame % 16 < 8 ? S_.disco : DISCO2) : S_[it.type];
        g.drawImage(s, Math.round(it.x - s.width / 2), Math.round(it.y));
        if (POWER[it.type] && frame % 12 < 6) { g.fillStyle = C.ink; const sx = Math.round(it.x) + 6, sy = Math.round(it.y) - 2; g.fillRect(sx, sy, 1, 3); g.fillRect(sx - 1, sy + 1, 3, 1); }
      }
    }
    function drawCoupe(cx, top, fillRows, ghostMode) {
      for (let r = 0; r < 9; r++) {
        const hw = 9 - r, y = top + r, off = ghostMode ? 0 : Math.round(-lean * (1 - r / 8));
        g.fillStyle = C.ink;
        if (r === 0) { g.fillRect(cx - hw + off, y, hw * 2, 1); continue; }
        g.fillRect(cx - hw + off, y, 1, 1); g.fillRect(cx + hw - 1 + off, y, 1, 1);
        if (!ghostMode && hw * 2 - 2 > 0) { g.fillStyle = (8 - r) < fillRows ? juiceColor(r) : (slowmo > 0 && r < 3 ? K.c : C.li); g.fillRect(cx - hw + 1 + off, y, hw * 2 - 2, 1); }
      }
      g.fillStyle = C.ink; g.fillRect(cx - 1, top + 9, 2, 5); g.fillRect(cx - 5, top + 14, 10, 2);
    }
    const juiceColor = r => fever > 0 ? PARTY[(r + Math.floor(frame / 4)) % 4] : r % 3 === 0 ? K.Y : K.y;
    // pinte : un grand verre droit, avec de la mousse quand il est presque plein
    function drawPinte(cx, top) {
      const rows = 16, fill = Math.round(juice / 10 * (rows - 3));
      for (let r = 0; r < rows; r++) {
        const hw = r < 3 ? 12 : 11 - Math.floor((r - 3) / 6), y = top + r, off = Math.round(-lean * (1 - r / rows));
        g.fillStyle = C.ink;
        if (r === 0 || r === rows - 1) { g.fillRect(cx - hw + off, y, hw * 2, r === rows - 1 ? 2 : 1); continue; }
        g.fillRect(cx - hw + off, y, 1, 1); g.fillRect(cx + hw - 1 + off, y, 1, 1);
        const lvl = rows - 2 - r;
        g.fillStyle = lvl < fill ? (lvl === fill - 1 && fill > 2 ? "#ffffff" : juiceColor(r)) : (slowmo > 0 && r < 4 ? K.c : C.li);
        g.fillRect(cx - hw + 1 + off, y, hw * 2 - 2, 1);
      }
    }
    // seau à champagne : seau argenté, glaçons et bouteille qui dépasse
    function drawSeau(cx, top) {
      const off = Math.round(-lean * .6);
      g.fillStyle = K.V; g.fillRect(cx + 4 + off, top - 9, 3, 9); g.fillStyle = K.G; g.fillRect(cx + 4 + off, top - 11, 3, 3);
      for (let r = 0; r < 14; r++) {
        const hw = 16 - Math.floor(r / 4), y = top + r, o2 = Math.round(-lean * (1 - r / 14));
        g.fillStyle = C.ink;
        if (r === 0 || r === 13) { g.fillRect(cx - hw + o2, y, hw * 2, 1); continue; }
        g.fillRect(cx - hw + o2, y, 1, 1); g.fillRect(cx + hw - 1 + o2, y, 1, 1);
        const lvl = 12 - r, fill = Math.round(juice / 10 * 11);
        g.fillStyle = r <= 2 ? (r === 1 && (cx + o2) % 2 ? K.i : K.c) : lvl < fill ? juiceColor(r) : (r % 4 === 0 ? K.S : K.s);
        g.fillRect(cx - hw + 1 + o2, y, hw * 2 - 2, 1);
      }
      g.fillStyle = C.ink; g.fillRect(cx - 17, top + 3, 2, 3); g.fillRect(cx + 15, top + 3, 2, 3);
    }
    function drawGhost() {
      if (!ghost || st !== "play") return;
      const i = Math.floor(playT * 2);
      if (i >= ghost.p.length) return;
      const gx = (ghost.p.charCodeAt(i) - 40) * 2;
      g.save(); g.globalAlpha = .28; drawCoupe(gx, GY, 0, true); g.restore();
      // le nom au-dessus du fantôme seulement au début, pour comprendre qui c'est
      if (playT < 5) {
        const lab = ghost.me ? "TON FANTOME" : "FANTOME DE " + ghost.name, hw = ([...lab].length + 2) * 2;
        g.globalAlpha = .55; tiny(lab, Math.max(hw + 1, Math.min(W - hw - 1, gx)), GY - 8, C.ink); g.globalAlpha = 1;
      }
    }
    const ghostScore = () => { if (!ghost) return 0; const i = Math.floor(playT); return i < ghost.s.length ? ghost.s[i] : ghost.score; };
    function drawGlass() {
      const cx = Math.round(px), top = GY, fillRows = Math.round(juice / 10 * 7);
      if (glassLvl === 0) drawCoupe(cx, top, fillRows);
      else if (glassLvl === 1) drawPinte(cx, top);
      else drawSeau(cx, top);
      if (combo >= 15) for (let i = 0; i < 3; i++) { const fx = cx - 4 + i * 4 + Math.round(Math.sin(frame / 5 + i) * 1.5), fh = 2 + ((frame + i * 5) % 9 < 5 ? 2 : 0); g.fillStyle = K.O; g.fillRect(fx, top - fh - 1, 2, fh); g.fillStyle = K.y; g.fillRect(fx, top - 2, 2, 1); }
      // paillettes autour du verre (invincible) et ondes de l'aimant
      if (inv > 0 && (inv > 2 || frame % 10 < 6)) for (let i = 0; i < 4; i++) { const a = frame / 9 + i * 1.57; g.fillStyle = PARTY[(i + (frame >> 3)) % 4]; g.fillRect(Math.round(cx + Math.cos(a) * 13), Math.round(top + 5 + Math.sin(a) * 9), 1, 1); }
      if (magnet > 0 && frame % 20 < 10) { g.fillStyle = K.p; g.fillRect(cx - 12, top - 6, 2, 1); g.fillRect(cx + 11, top - 6, 2, 1); g.fillRect(cx - 15, top - 10, 2, 1); g.fillRect(cx + 14, top - 10, 2, 1); }
      if (glassLvl === 0) g.drawImage(SLICE, cx + 5 + Math.round(-lean), top - 4);
      else if (glassLvl === 1) g.drawImage(SLICE, cx + 9 + Math.round(-lean), top - 4);
      if (glassLvl === 0 && juice > 5 && frame % 30 < 15) { g.fillStyle = C.li; g.fillRect(cx - 2, top + 3, 1, 1); g.fillRect(cx + 1, top + 5, 1, 1); }
    }
    function drawBits(dt) {
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i]; b.t += dt; b.vy += (b.fw ? .03 : .12) * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.t > (b.fw ? 50 : 32) || b.y > H) { bits.splice(i, 1); continue; }
        if (b.fw && b.t > 35 && frame % 4 < 2) continue;
        g.fillStyle = b.c; g.fillRect(Math.round(b.x), Math.round(b.y), 1, 1);
      }
    }
    function drawHud() {
      // barres d'infos fines, en mini police : l'écran reste au jeu
      g.fillStyle = C.bg; g.fillRect(0, 0, W, 8);
      tiny(String(score).padStart(5, "0"), 3, 2, C.ink, "left");
      tiny(hourLabel(hourIdx), W / 2, 2, midnight ? (frame % 20 < 10 ? C.ink : C.mid) : C.ink);
      if (inv > 0 || (midnight && midnight.phase === "rain")) { if (frame % 20 < 14) g.drawImage(INF, W - 12, 2); }
      else for (let i = 0; i < 3; i++) g.drawImage(i < lives ? MINI : MINI_OFF, W - 25 + i * 8, 1);
      // status line under the glass
      g.fillStyle = C.bg; g.fillRect(0, H - 8, W, 8);
      g.fillStyle = C.mid; g.fillRect(0, H - 8, W, 1);
      const mult = Math.min(4, 1 + Math.floor(combo / 5)) * (fever > 0 ? 2 : 1);
      if (mult > 1) tiny("x" + mult, 3, H - 6, fever > 0 ? PARTY[(frame >> 2) % 4] : mult >= 4 ? K.P : C.ink, "left");
      // ligne du bas : bonus en cours, sinon le prochain joueur à dépasser
      const status = inv > 0 ? "INVINCIBLE" : magnet > 0 ? "AIMANT" : slowmo > 0 ? "FRAIS" : midnight && midnight.phase === "rain" ? midnight.caught + "/12" : null;
      if (status) { if (frame % 20 < 14) tiny(status, W / 2, H - 6, C.mid); }
      else if (ghost) { const d = score - ghostScore(); tiny((ghost.me ? "TON FANTOME" : "FANTOME DE " + ghost.name) + " : " + (d >= 0 ? "+" : "") + d, W / 2, H - 6, d >= 0 ? K.V : K.P); }
      else if (rivals.length) tiny("> " + rivals[0].name + " " + rivals[0].score, W / 2, H - 6, C.mid);
      g.drawImage(GLASSI, W - 18, H - 6); tiny(String(glasses), W - 3, H - 6, C.ink, "right");
      for (const s of splats) {
        const k = s.t / 40, x = Math.round(s.x); g.fillStyle = C.mid;
        g.fillRect(x - 5, H - 11, 11, 2); g.fillRect(x - 7 - k * 4, H - 14 - k * 6, 2, 2); g.fillRect(x + 6 + k * 4, H - 14 - k * 6, 2, 2); g.fillRect(x, H - 16 - k * 8, 2, 2);
      }
      for (const p of pops) { const yy = Math.round(p.y - p.t * .35); tiny(p.txt, Math.round(p.x) + 1, yy + 1, C.li); tiny(p.txt, Math.round(p.x), yy, p.c || C.ink); }
      if (banner) {
        // fine bande sous la guirlande : le jeu reste visible
        const a = banner.t < 6 ? banner.t / 6 : banner.t > banner.dur - 8 ? (banner.dur - banner.t) / 8 : 1;
        const line = banner.txt + (banner.sub ? " · " + banner.sub : "");
        const two = line.length > 36, w = Math.min(W - 4, Math.max(two ? banner.txt.length : line.length, two ? (banner.sub || "").length : 0) * 4 + 9), h = two ? 15 : 9;
        const y = 14 - Math.round((1 - a) * 6), x = Math.round((W - w) / 2);
        g.globalAlpha = Math.max(0, a);
        g.fillStyle = C.li; g.fillRect(x, y, w, h); g.fillStyle = C.ink; g.fillRect(x, y, w, 1); g.fillRect(x, y + h - 1, w, 1);
        if (two) { tiny(banner.txt, W / 2, y + 2, C.ink); tiny(banner.sub, W / 2, y + 8, C.mid); }
        else { const tw = banner.txt.length * 4, sw = banner.sub ? (banner.sub.length + 3) * 4 : 0, x0 = W / 2 - (tw + sw - 1) / 2;
          tiny(banner.txt, x0, y + 2, C.ink, "left"); if (banner.sub) tiny("· " + banner.sub, x0 + tw + 4, y + 2, C.mid, "left"); }
        g.globalAlpha = 1;
      }
    }
    function drawTitle() {
      if (page === 0) {
        drawItems();
        box(14, 18, W - 28, 92);
        text("CITRON", W / 2, 28, 16);
        text("PRESSE", W / 2, 48, 16);
        g.fillStyle = C.ink; g.fillRect(W / 2 + 34, 44, 3, 2); g.fillRect(W / 2 + 36, 43, 2, 1);
        const bob = Math.round(Math.sin(frame / 14) * 2);
        g.drawImage(S_.lemon, W / 2 - 13, 68 + bob, 26, 16);
        if (frame % 50 < 32) text(named ? "A : JOUER" : "A : TON PRENOM", W / 2, 92);
        if (mode === "daily") { if (frame % 40 < 30) tiny("DEFI DU JOUR · " + parisDay().slice(8, 10) + "/" + parisDay().slice(5, 7), W / 2, 103, C.ink); }
        else tiny("MAJ 3.0 · PARTIE LIBRE", W / 2, 103, C.mid);
      } else if (page === 2) {
        box(8, 8, W - 16, 110);
        text("NOUVEAU !", W / 2, 15);
        const rows = [["gold", "+25 POINTS"], ["shaker", "AIMANT"], ["star", "INVINCIBLE"]];
        rows.forEach(([k, t], i) => { const s = S_[k], y = 32 + i * 17; g.drawImage(s, 30 - Math.round(s.width / 2), y + 6 - Math.round(s.height / 2)); text(t, 46, y + 2, 8, "left"); });
        text("MINUIT :", W / 2, 84, 8, "center");
        text("VIES INFINIES", W / 2, 95, 8, "center", C.mid);
        if (frame % 50 < 32) text(named ? "A : JOUER" : "A : TON PRENOM", W / 2, 106, 8, "center", C.mid);
      } else {
        box(8, 8, W - 16, 110);
        text("LE MENU", W / 2, 15);
        const rows = [["lemon", "+1 POINT"], ["seed", "-1 VIE"], ["disco", "POINTS x2"], ["ice", "RALENTI"], ["bottle", "+1 VIE"]];
        rows.forEach(([k, t], i) => {
          const s = k === "disco" ? (frame % 16 < 8 ? S_.disco : DISCO2) : S_[k], y = 32 + i * 16;
          g.drawImage(s, 30 - Math.round(s.width / 2), y + 4 - Math.round(s.height / 2) + 2);
          text(t, 46, y + 2, 8, "left");
        });
        if (frame % 50 < 32) text(named ? "A : JOUER" : "A : TON PRENOM", W / 2, 106, 8, "center", C.mid);
      }
      text("RECORD " + String(best()).padStart(5, "0"), W / 2, 128, 8, "center", C.mid);
    }
    function drawOver() {
      box(10, 22, W - 20, 104);
      if (frame % 40 < 28) text("GAME OVER", W / 2, 29);
      text("SCORE " + String(score).padStart(5, "0"), W / 2, 43);
      text(lastMode === "daily" ? "DEFI DU JOUR" : "JUSQU'A " + hourLabel(maxHour), W / 2, 55, 8, "center", C.mid);
      if (score > 0 && score >= best()) text("RECORD !", W / 2, 67, 8, "center", frame % 20 < 10 ? C.ink : C.mid);
      else if (taunt) tiny(taunt, W / 2, 69, frame % 30 < 20 ? K.P : C.mid);
      else text("COMBO MAX " + maxCombo, W / 2, 67, 8, "center", C.mid);
      // place au classement, et l'écart avec le joueur juste devant
      if (lastFinal && score > 0 && sb && connected) {
        text(lastFinal.unknown ? "HORS TOP 10" : lastFinal.place === 1 ? "1ER ! BRAVO" : lastFinal.place + "E PLACE", W / 2, 81);
        if (lastFinal.next) text(lastFinal.next.name + " : -" + lastFinal.next.gap, W / 2, 93, 8, "center", C.mid);
      }
      if (overT > 45) text("A : REJOUER", W / 2, 110);
    }
    function draw(dt) {
      g.imageSmoothingEnabled = false;
      g.save();
      if (shake > 0) g.translate(Math.round((Math.random() - .5) * shake * .5), 0);
      // LCD ghosting: the previous frame fades instead of vanishing
      tickPalette(dt);
      g.globalAlpha = .62; g.fillStyle = flash > 0 && flash % 4 < 2 ? (fever > 0 ? PARTY[(frame >> 1) % 4] : C.li) : C.bg; g.fillRect(-6, 0, W + 12, H); g.globalAlpha = 1;
      if (st === "title") drawTitle();
      else { drawAmbience(); drawGarland(); drawItems(); drawGhost(); drawGlass(); drawBits(dt); drawHud(); if (st === "over") drawOver(); }
      g.restore();
    }
    function loop(t) {
      const dt = lastT ? Math.min(3, (t - lastT) / 16.67) : 1; lastT = t; frame++;
      if (st === "play") update(dt); else idle(dt);
      shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt);
      if (banner) { banner.t += dt; if (banner.t > banner.dur) banner = null; }
      for (let i = pops.length - 1; i >= 0; i--) { pops[i].t += dt; if (pops[i].t > 50) pops.splice(i, 1); }
      for (let i = splats.length - 1; i >= 0; i--) { splats[i].t += dt; if (splats[i].t > 40) splats.splice(i, 1); }
      draw(dt);
      if (visible && !document.hidden) raf = requestAnimationFrame(loop); else { raf = 0; lastT = 0; keys.l = keys.r = false; }
    }
    function kick() { if (!raf) { lastT = 0; raf = requestAnimationFrame(loop); } }
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; if (visible) kick(); }).observe(cv);
    else { visible = true; kick(); }
    document.addEventListener("visibilitychange", () => { if (!document.hidden && visible) kick(); });
    (document.fonts?.load ? document.fonts.load('8px "Press Start 2P"') : Promise.resolve()).catch(() => {}).then(() => { g.fillStyle = C.bg; g.fillRect(0, 0, W, H); draw(1); });

    /* controls */
    const pressA = () => {
      if (!(st === "title" || (st === "over" && overT > 45))) return;
      if (!named) named = hasName();
      if (!named) { playAfterName = true; openProfile("play"); toast("Avant de jouer, mets ton prénom 🍋"); buzz(20); return; }
      start();
    };
    const hold = (btn, k) => {
      const on = e => { e.preventDefault(); keys[k] = true; target = null; btn.classList.add("down"); buzz(5); };
      const off = () => { keys[k] = false; btn.classList.remove("down"); };
      btn.addEventListener("pointerdown", on);
      ["pointerup", "pointerleave", "pointercancel"].forEach(ev => btn.addEventListener(ev, off));
      btn.addEventListener("contextmenu", e => e.preventDefault());
    };
    hold($("#g-left"), "l"); hold($("#g-right"), "r");
    $("#g-a").addEventListener("click", pressA);
    const toX = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };
    cv.addEventListener("pointerdown", e => { cv.focus({ preventScroll: true }); if (st !== "play") return pressA(); dragging = true; target = toX(e); });
    cv.addEventListener("pointermove", e => { if (st === "play" && (dragging || e.pointerType === "mouse")) target = toX(e); });
    ["pointerup", "pointercancel", "pointerleave"].forEach(ev => cv.addEventListener(ev, () => { dragging = false; }));
    const inView = () => { const r = cv.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
    document.addEventListener("keydown", e => {
      if (e.target.closest && e.target.closest("input,textarea,select")) return;
      if (!inView()) return;
      const k = e.key.toLowerCase(), playing = st === "play", focused = document.activeElement === cv || document.activeElement === document.body;
      if (k === "arrowleft" || k === "q" || (k === "a" && playing)) { if (playing || focused) { keys.l = true; target = null; e.preventDefault(); } }
      else if (k === "arrowright" || k === "d") { if (playing || focused) { keys.r = true; target = null; e.preventDefault(); } }
      else if ((k === "enter" || k === " ") && focused) { if (!playing) { pressA(); e.preventDefault(); } else if (k === " ") e.preventDefault(); }
    });
    document.addEventListener("keyup", e => {
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "q" || k === "a") keys.l = false;
      if (k === "arrowright" || k === "d") keys.r = false;
    });

    /* hall of fame */
    let hofTab = "all", showAll = false;
    function renderMe() {
      const me = $("#hof-me"); me.replaceChildren();
      const b = best(), day = hofTab === "day";
      const rec = day ? (dailyMine?.score || 0) : b, rk = day ? (dailyMine?.rank || 0) : myRank;
      me.append(el("div", { class: "me-card" },
        avEl(playerAvatar(), "me-av"),
        el("span", { class: "me-txt" },
          el("strong", { text: playerName() }),
          el("span", {}, rec > 0 ? [day ? "Ton défi " : "Ton record ", el("b", { text: String(rec).padStart(5, "0") }), rk > 0 ? ` · ${rk}${rk === 1 ? "er" : "e"}` : ""] : (day ? "Pas encore joué aujourd’hui" : "Pas encore de record"))),
        el("button", { class: "btn small ghost", type: "button", onclick: () => openProfile(false) }, "Modifier")));
      // défier un ami : partage du score (WhatsApp, SMS…)
      const sc = lastScore || b;
      if (sc > 0) me.append(el("button", { class: "btn small share-btn" + (lastScore ? " fresh" : ""), type: "button", onclick: () => shareScore(sc) }, lastScore ? `Défier un ami avec mes ${sc} pts` : "Défier un ami"));
    }
    async function shareScore(sc) {
      const url = location.origin + location.pathname + "#arcade";
      const daily = lastScore && lastMode === "daily";
      const text = daily ? `J’ai fait ${sc} pts au défi du jour de Citron pressé 🍋 Même partie pour tout le monde : bats-moi !`
        : `J’ai fait ${sc} pts à Citron pressé 🍋${myRank > 0 ? ` (${myRank}${myRank === 1 ? "er" : "e"} du Hall of fame)` : ""}. Bats-moi si tu peux !`;
      if (navigator.share) { try { await navigator.share({ text, url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
      window.open("https://wa.me/?text=" + encodeURIComponent(text + " " + url), "_blank", "noopener");
    }
    document.querySelectorAll(".hof-tab").forEach(b => b.addEventListener("click", () => { hofTab = b.dataset.tab; showAll = false; renderHof(); renderWall(); if (hofTab === "day") loadDaily(); }));
    $("#hof-more").addEventListener("click", () => { showAll = !showAll; renderHof(); });
    function hofRow(h, rank) {
      return el("li", { class: h.me ? "me" : "" },
        el("span", { class: "rk", text: String(rank).padStart(2, "0") }),
        avEl(h.avatar),
        el("span", { class: "in", text: nameOf(h) }),
        el("span", { class: "sc", text: String(h.score).padStart(5, "0") }));
    }
    function renderList(list, from, mineRank, mineScore) {
      const ol = $("#hof-list"), limit = showAll ? list.length : 10;
      list.slice(from, limit).forEach((h, i) => ol.append(hofRow(h, from + i + 1)));
      // toi, même au-delà des 10 premiers
      const meIdx = list.findIndex(h => h.me);
      if (!showAll && meIdx >= limit) { ol.append(el("li", { class: "hof-gap", text: "···" })); ol.append(hofRow(list[meIdx], meIdx + 1)); }
      else if (!showAll && meIdx < 0 && mineRank > limit && mineScore > 0) { ol.append(el("li", { class: "hof-gap", text: "···" })); ol.append(hofRow({ me: true, name: playerName(), avatar: playerAvatar(), score: mineScore }, mineRank)); }
      const more = $("#hof-more");
      more.hidden = list.length <= 10;
      more.textContent = showAll ? "Réduire le classement" : `Voir tout le classement (${list.length})`;
    }
    function renderHof() {
      const ol = $("#hof-list"); ol.replaceChildren();
      document.querySelectorAll(".hof-tab").forEach(b => { const on = b.dataset.tab === hofTab; b.classList.toggle("on", on); b.setAttribute("aria-selected", String(on)); });
      $("#hof-day").hidden = hofTab !== "day";
      if (hofTab === "day") {
        $("#hof-day").textContent = `Défi du ${parisDay().slice(8, 10)}/${parisDay().slice(5, 7)} : la même partie pour tout le monde. Nouveau défi chaque jour à minuit.`;
        $("#hof-champ").replaceChildren(); $("#hof-sub").hidden = true;
        if (!dailyTop.length) ol.append(el("li", { class: "hof-empty", text: "Personne n’a encore relevé le défi du jour. À toi !" }));
        else renderList(dailyTop, 0, dailyMine?.rank || 0, dailyMine?.score || 0);
        if (!dailyTop.length) $("#hof-more").hidden = true;
        renderMe(); return;
      }
      if (!connected) { ol.append(el("li", { class: "hof-empty", text: "Chargement…" })); }
      else if (!sb) { ol.append(el("li", { class: "hof-empty", text: "Le Hall of fame ouvre très bientôt. Tu peux déjà t’entraîner." })); }
      else if (!hof.length) { ol.append(el("li", { class: "hof-empty", text: "Personne n’a encore pressé de citron. Le trône est libre." })); }
      else renderList(hof, 1, myRank, myBest);
      if (!hof.length) $("#hof-more").hidden = true;
      // le n°1 a sa propre carte de champion, au-dessus des challengers
      const champBox = $("#hof-champ"); champBox.replaceChildren();
      const champ = connected && sb ? hof[0] : null;
      $("#hof-sub").hidden = !(champ && hof.length > 1);
      if (champ) {
        const crown = el("span", { class: "champ-crown", "aria-hidden": "true" });
        crown.innerHTML = '<svg viewBox="0 0 22 16" shape-rendering="crispEdges"><path d="M1 4h2v2h2v2h2V6h2V2h4v4h2v2h2V6h2V4h2v12H1z" fill="#1f1f1c"/><rect x="10" y="0" width="2" height="2" fill="#1f1f1c"/><rect x="0" y="2" width="2" height="2" fill="#1f1f1c"/><rect x="20" y="2" width="2" height="2" fill="#1f1f1c"/><rect x="5" y="11" width="2" height="2" fill="#f1e11d"/><rect x="10" y="10" width="2" height="2" fill="#f1e11d"/><rect x="15" y="11" width="2" height="2" fill="#f1e11d"/></svg>';
        champBox.append(el("div", { class: "hof-champ" + (champ.me ? " me" : "") },
          el("span", { class: "champ-label", text: "Roi du citron · n°1" }),
          el("span", { class: "champ-head" }, crown, avEl(champ.avatar, "champ-av")),
          el("span", { class: "champ-ini", text: nameOf(champ), style: `font-size:${Math.max(18, Math.min(42, Math.floor(270 / Math.max(5, nameOf(champ).length))))}px` }),
          el("span", { class: "champ-score", text: String(champ.score).padStart(5, "0") + " pts" }),
          el("span", { class: "champ-prize" }, prizeIcon(), champ.me ? "Ton entrée est offerte… tiens bon !" : "Entrée offerte au n°1"),
          champ.me ? el("span", { class: "champ-me", text: "C’est toi !" }) : (hof[1] ? el("span", { class: "champ-gap", text: `${champ.score - hof[1].score} pts d’avance` }) : null)));
      }
      renderMe();
      const top = hof[0], b = best();
      $("#gate-record").textContent = top ? `Record à battre : ${nameOf(top)} · ${top.score} pts` : (b > 0 ? `Ton record : ${b} pts` : "");
    }
    // choix du prénom et du citron
    let pick = "classique";
    const avBox = $("#hof-av");
    const locked = id => AV && AV.unlockAt(id) > total;
    if (AV) AV.list.forEach(a => {
      const btn = el("button", { type: "button", class: "av-opt", role: "radio", "aria-checked": "false", "aria-label": a.name, title: a.name, "data-av": a.id });
      btn.innerHTML = AV.svg(a.id);
      if (a.unlock) btn.append(el("span", { class: "av-lock", text: fmt(a.unlock) }));
      btn.addEventListener("click", () => {
        if (locked(a.id)) { toast(`${a.name} : débloqué à ${fmt(a.unlock)} points au total. Tu en as ${fmt(total)}.`); buzz(20); return; }
        choose(a.id); Snd.play("catch"); buzz(8); const r = btn.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 14, kind: "zest", power: .55 });
      });
      avBox.append(btn);
    });
    function refreshPicker() {
      avBox.querySelectorAll(".av-opt").forEach(b => b.classList.toggle("locked", locked(b.dataset.av)));
      const next = AV && AV.list.find(a => a.unlock && a.unlock > total);
      const info = $("#hof-total");
      if (info) info.textContent = `Points au total : ${fmt(total)}` + (next ? ` · prochain citron à ${fmt(next.unlock)}` : " · tous les citrons débloqués !");
    }
    refreshPicker();
    avBox.addEventListener("keydown", e => {
      if (!AV || !["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
      e.preventDefault();
      const i = AV.list.findIndex(a => a.id === pick), d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
      choose(AV.list[(i + d + AV.list.length) % AV.list.length].id, true);
    });
    function choose(id, focus) {
      pick = id;
      avBox.querySelectorAll(".av-opt").forEach(b => { const on = b.dataset.av === id; b.setAttribute("aria-checked", String(on)); b.tabIndex = on ? 0 : -1; b.classList.toggle("on", on); if (on && focus) b.focus(); });
      $("#hof-av-name").textContent = AV ? AV.label(id) : "";
    }
    function openProfile(afterRecord) {
      $("#hof-form-title").textContent = afterRecord === "play" ? "Avant de jouer : ton prénom (obligatoire) et ton citron"
        : afterRecord ? "Nouveau record enregistré ! Mets ton prénom et choisis ton citron" : "Ton joueur : ton prénom et ton citron";
      if (afterRecord === "play") afterRecord = false;
      $("#hof-name").value = lsGet("lemonovo-name") || cleanName(myReg()?.firstName) || "";
      choose(playerAvatar());
      const f = $("#hof-form"); f.hidden = false;
      if (!afterRecord) { f.scrollIntoView({ behavior: "smooth", block: "nearest" }); setTimeout(() => $("#hof-name").focus({ preventScroll: true }), 350); }
    }
    $("#hof-cancel").addEventListener("click", () => { $("#hof-form").hidden = true; playAfterName = false; });
    $("#hof-form").addEventListener("submit", async e => {
      e.preventDefault();
      const name = cleanName($("#hof-name").value);
      if (!name) { toast("Mets ton prénom"); $("#hof-name").focus(); return; }
      lsSet("lemonovo-name", name); lsSet("lemonovo-avatar", pick); named = true;
      $("#hof-form").hidden = true;
      if (playAfterName) {
        // on remonte au jeu et la partie démarre
        playAfterName = false; toast(`C’est parti, ${name} !`);
        const ob = best(); if (sb && ob > 0) pushScore(ob).then(loadBoard).catch(renderHof); else renderHof();
        $("#game").scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => { if (st !== "play") start(); }, 650);
        return;
      }
      FX.at($("#hof-form").parentElement, { n: 50, kind: "party", power: 1.1 }); buzz([10, 40, 10]);
      const b = best();
      if (sb && b > 0) {
        try {
          const ok = await pushScore(b); await loadBoard();
          toast(ok ? "C’est enregistré : nouveau citron au Hall of fame !" : "Prénom gardé, mais ce citron n’est pas encore accepté par le classement (mise à jour en cours)");
        }
        catch { renderHof(); toast("Impossible d’enregistrer, réessaie"); }
      } else { renderHof(); toast("C’est noté ! Joue une partie pour entrer au Hall of fame"); }
    });
    async function loadBoard() {
      try {
        const b = await rpc("scoreboard", { p_player: PLAYER });
        hof = (b?.top || []).filter(h => typeof h.score === "number");
        myBest = b?.mine?.score || 0; myRank = b?.mine?.rank || 0;
        // déjà au Hall of fame avec un prénom : on le reprend, pas besoin de le retaper
        const known = realName(b?.mine?.name);
        if (known && !realName(lsGet("lemonovo-name"))) { lsSet("lemonovo-name", known); if (AV && AV.valid(b.mine.avatar) && !lsGet("lemonovo-avatar")) lsSet("lemonovo-avatar", b.mine.avatar); }
        named = named || hasName();
      } catch {}
      renderHof();
      loadGhost(false);
      try { wall = await rpc("wall_of_shame"); } catch { wall = null; }
      renderWall();
    }
    // le Mur des Pépins : les distinctions dont personne ne veut
    function renderWall() {
      const box = $("#hof-pepins"); if (!box) return;
      box.replaceChildren();
      const me = n => n && n.toLowerCase() === playerName().toLowerCase() ? " (c’est toi 🙈)" : "";
      const rows = [];
      if (hofTab === "day") {
        const flop = dailyTop.length >= 4 ? dailyTop[dailyTop.length - 1] : null;
        if (flop) rows.push(["Flop du jour", flop, `${nameOf(flop)}${me(nameOf(flop))} · ${flop.score} pts au défi du jour`, true]);
      } else if (wall) {
        if (wall.moisi) rows.push(["Citron moisi", wall.moisi, `${nameOf(wall.moisi)}${me(nameOf(wall.moisi))} · lanterne rouge avec ${wall.moisi.score} pts`, true]);
        if (wall.beurre) rows.push(["Main de beurre", wall.beurre, `${nameOf(wall.beurre)}${me(nameOf(wall.beurre))} · ${wall.beurre.drops} citrons écrasés par terre`]);
        if (wall.acharne) rows.push(["Pressé·e pour rien", wall.acharne, `${nameOf(wall.acharne)}${me(nameOf(wall.acharne))} · ${wall.acharne.games} parties pour un record de ${wall.acharne.score} pts`]);
      }
      box.hidden = !rows.length;
      if (!rows.length) return;
      box.append(el("div", { class: "pep-title" }, "Le Mur des Pépins"),
        el("p", { class: "pep-sub", text: "Les distinctions dont personne ne veut. Pour en sortir, une seule solution : rejouer." }),
        el("ul", { class: "pep-list" }, rows.map(([title, h, txt, moldy]) => el("li", {},
          avEl(h.avatar, moldy ? "pep-av moisi" : "pep-av"),
          el("span", {}, el("strong", { text: title }), el("small", { text: txt }))))));
    }
    const parseGhost = (gh, isMe) => {
      if (!gh || !gh.trace) return null;
      try { const t = JSON.parse(gh.trace); return { name: isMe ? "TOI" : shortName(gh), me: !!isMe, p: t.p || "", s: String(t.s || "").split(",").filter(Boolean).map(Number), score: gh.score }; } catch { return null; }
    };
    async function loadGhost(daily) {
      try {
        const gh = await rpc("ghost", { p_daily: daily });
        if (daily) ghostDaily = parseGhost(gh, dailyTop[0]?.me); else ghostGeneral = parseGhost(gh, hof[0]?.me);
      } catch {}
    }
    async function loadDaily() {
      if (!sb) return;
      try {
        const b = await rpc("daily_board", { p_player: PLAYER });
        dailyTop = (b?.top || []).filter(h => typeof h.score === "number"); dailyMine = b?.mine || null; dailyDay = b?.day || "";
      } catch {}
      if (hofTab === "day") { renderHof(); renderWall(); }
      loadGhost(true);
    }
    // les records faits avant la correction sont restés sur le téléphone du joueur : on les envoie au classement
    let synced = false;
    async function syncLocalBest() {
      if (synced || !sb || !(localBest > myBest)) return;
      synced = true;
      try { await pushScore(localBest); await loadBoard(); } catch {}
    }
    function connect() {
      connected = true;
      if (!sb) return renderHof();
      // on attend un instant que la réservation soit chargée, pour reprendre les initiales du prénom
      loadBoard().then(() => setTimeout(syncLocalBest, 1500));
      loadDaily();
      setInterval(() => { if (!document.hidden && st !== "play") { loadBoard(); loadDaily(); } }, 30000);
    }
    renderHof(); renderTrophies();
    // bouton de mode : partie libre ou défi du jour
    const modeBtn = $("#g-mode");
    const modeLabel = () => { modeBtn.textContent = mode === "daily" ? "★ Défi du jour" : "Partie libre"; modeBtn.classList.toggle("on", mode === "daily"); };
    modeLabel();
    modeBtn.addEventListener("click", () => {
      if (st === "play") return;
      mode = mode === "daily" ? "free" : "daily"; lsSet("lemonovo-mode", mode); modeLabel(); Snd.play("catch"); buzz(8);
      if (mode === "daily") { hofTab = "day"; renderHof(); loadDaily(); toast("Défi du jour : la même partie pour tout le monde, classement à part"); }
      else { hofTab = "all"; renderHof(); }
    });
    return { connect, hooks, say: (t, s, d) => { say(t, s, d); Snd.play("loaded"); }, playing: () => st === "play" };
  })();

  /* ---------- JUKEBOX : lecteur YouTube officiel + pastille de contrôle ---------- */
  const Jukebox = (() => {
    const DEFAULT = "https://www.youtube.com/watch?v=xa-Wt86xyTg\nhttps://www.youtube.com/watch?v=2Rp7r5ZcmXk\nhttps://www.youtube.com/watch?v=1mRU-6F9CZU\nhttps://www.youtube.com/watch?v=V9Suvx0K5Eo";
    const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>';
    const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" fill="currentColor"/><rect x="14" y="5" width="4" height="14" fill="currentColor"/></svg>';
    const pill = $("#jpill"), playBtn = $("#jp-play"), title = $("#jp-title"), now = $("#jb-now"), led = $("#jb-led");
    let player = null, ready = false, wantPlay = false, playing = false, list = null, ids = [], fails = 0, stuckT = 0, apiAsked = false;
    let clip = null, pendingClip = null;
    const parse = text => {
      const s = String(text || "");
      const lm = s.match(/[?&]list=([A-Za-z0-9_-]{10,})/);
      const v = [...s.matchAll(/(?:[?&]v=|youtu\.be\/|\/embed\/|\/shorts\/)([A-Za-z0-9_-]{11})/g)].map(m => m[1]);
      return { list: lm ? lm[1] : null, ids: [...new Set(v)] };
    };
    function setSource(text) {
      let p = parse(text);
      if (!p.list && !p.ids.length) p = parse(DEFAULT);
      const changed = p.list !== list || p.ids.join() !== ids.join();
      list = p.list; ids = p.ids;
      $("#jb-yt").href = list ? "https://www.youtube.com/playlist?list=" + list : "https://www.youtube.com/watch?v=" + ids[0];
      if (ready && changed) { cue(); if (playing) player.playVideo(); }
    }
    function cue(autoplay) {
      if (autoplay) { if (list) player.loadPlaylist({ list, listType: "playlist" }); else player.loadPlaylist(ids); }
      else if (list) player.cuePlaylist({ list, listType: "playlist" }); else player.cuePlaylist(ids);
      setTimeout(() => { try { player.setLoop(true); } catch {} }, 400);
    }
    function load() {
      if (apiAsked) return; apiAsked = true;
      if (!ids.length && !list) setSource(DEFAULT);
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev?.(); create(); };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api"; s.async = true;
      s.onerror = () => { now.textContent = "Le lecteur ne répond pas"; title.textContent = "Ouvre la playlist sur YouTube"; };
      document.head.append(s);
    }
    function create() {
      player = new YT.Player("yt", {
        host: "https://www.youtube-nocookie.com", width: "100%", height: "100%",
        playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
        events: {
          onReady() {
            ready = true; try { player.setVolume(70); } catch {}
            if (pendingClip) { const c = pendingClip; pendingClip = null; playClip(c); return; }
            cue(); if (wantPlay) setTimeout(() => player.playVideo(), 350);
          },
          onStateChange(e) {
            playing = e.data === YT.PlayerState.PLAYING;
            if (playing) { fails = 0; clearTimeout(stuckT); show(); const t = clip ? clip.label : player.getVideoData?.().title; if (t) { now.textContent = t; title.textContent = t; } }
            if (clip && e.data === YT.PlayerState.ENDED) backToPlaylist();
            render();
          },
          onError() {
            if (clip && clip.alts && clip.alts.length) { const id = clip.alts.shift(); player.loadVideoById({ videoId: id, startSeconds: clip.start || 0 }); return; }
            if (clip) { toast("Ce morceau ne peut pas être lu ici"); backToPlaylist(); return; }
            fails++;
            if (fails < Math.max(2, ids.length + 1)) { try { player.nextVideo(); } catch {} }
            else { now.textContent = "Ce morceau ne se lit pas ici"; title.textContent = "Ouvre-le sur YouTube ↗"; render(); }
          }
        }
      });
    }
    function render() {
      pill.classList.toggle("playing", playing); led?.classList.toggle("on", playing);
      playBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
      playBtn.setAttribute("aria-label", playing ? "Mettre la musique en pause" : "Lancer la musique");
      $(".jp-label").textContent = playing ? "Jukebox" : (ready && !wantPlay && title.textContent !== "Touche ▶ pour la musique" ? "En pause" : "Jukebox");
    }
    function show() { pill.hidden = false; }
    function play() {
      wantPlay = true; lsSet("lemonovo-music", "on"); show();
      if (ready) player.playVideo(); else load();
      clearTimeout(stuckT);
      // sur iPhone, le navigateur peut exiger un toucher direct sur la vidéo
      stuckT = setTimeout(() => { if (!playing) { title.textContent = "Touche la vidéo du jukebox ↑"; } }, 3500);
    }
    function pause() { wantPlay = false; lsSet("lemonovo-music", "off"); if (ready) player.pauseVideo(); }
    playBtn.addEventListener("click", () => { buzz(8); playing ? pause() : play(); });
    // un morceau de pochette : lancé au refrain, puis retour à la playlist
    function playClip(c) {
      if (!c || !c.id) return false;
      clip = c; wantPlay = true; show();
      title.textContent = c.label; now.textContent = c.label;
      if (!ready) { pendingClip = c; load(); return true; }
      player.loadVideoById({ videoId: c.id, startSeconds: c.start || 0 });
      clearTimeout(stuckT);
      stuckT = setTimeout(() => { if (!playing) title.textContent = "Touche la vidéo du jukebox ↑"; }, 3500);
      return true;
    }
    function backToPlaylist() { clip = null; if (ready) cue(true); }
    $("#jp-next").addEventListener("click", () => { buzz(8); if (!ready) return play(); fails = 0; if (clip) return backToPlaylist(); player.nextVideo(); if (!playing) player.playVideo(); });
    $("#jp-go").addEventListener("click", () => document.querySelector("#jukebox").scrollIntoView({ behavior: REDUCE ? "auto" : "smooth", block: "center" }));
    return {
      setSource, load, show, playClip,
      clipKey: () => clip ? clip.key : null,
      start() { if (lsGet("lemonovo-music") !== "off") play(); else show(); },
      isPlaying: () => playing,
      duck() { const was = playing; if (ready && playing) { try { player.pauseVideo(); } catch {} } return was; },
      resume() { if (ready) { try { player.playVideo(); } catch {} } }
    };
  })();

  /* ---------- GATE: the party loads while you play ---------- */
  const Gate = (() => {
    const CELLS = 10;
    const gate = $("#gate"), main = $("main"), cons = $("#console"), home = $("#console-slot");
    let count = 0, open = !gate.hidden, done = false, playing = false;
    const cells = $("#load-cells"), pct = $("#load-pct"), bar = $("#loader"), enter = $("#gate-enter");
    for (let i = 0; i < CELLS; i++) cells.append(el("i", {}));
    function paint(popIdx) {
      const lit = done ? CELLS : Math.min(CELLS - 1, count);
      [...cells.children].forEach((c, i) => { c.classList.toggle("on", i < lit); if (i === popIdx) { c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); } });
      const p = done ? 100 : Math.min(90, count * 9);
      pct.textContent = p + " %"; bar.setAttribute("aria-valuenow", p);
      $("#load-msg").textContent = done ? "Soirée chargée ! Entre, ou rejoue pour le Hall of fame."
        : playing ? (count ? "Chaque citron fait avancer le chargement…" : "La soirée charge pendant que tu joues…")
        : "Lance une partie pour charger la soirée";
    }
    function ready() {
      if (done) return; done = true;
      const from = Math.min(CELLS - 1, count);
      for (let i = from; i < CELLS; i++) setTimeout(() => paint(i), (i - from) * 70);
      paint();
      setTimeout(() => {
        enter.hidden = false;
        FX.at(bar, { n: 60, kind: "party", power: 1.2 }); buzz([20, 40, 20, 40, 60]);
      }, (CELLS - from) * 70 + 150);
    }
    function unlock(animated = true) {
      if (!open) return; open = false;
      lsSet("lemonovo-unlocked", "1");
      const finish = () => {
        gate.hidden = true; document.documentElement.classList.remove("gated");
        main.inert = false; main.removeAttribute("aria-hidden");
        home.append(cons); scrollTo(0, 0);
      };
      if (animated && !REDUCE) {
        FX.burst(innerWidth / 2, innerHeight * .55, { n: 120, kind: "mix", power: 1.7 });
        gate.classList.add("leaving");
        setTimeout(finish, 900);
      } else finish();
    }
    if (open) {
      document.documentElement.classList.add("gated");
      main.inert = true; main.setAttribute("aria-hidden", "true");
      $("#gate-console").append(cons);
      paint();
      Arcade.hooks.start = () => { playing = true; if (!done) paint(); };
      Arcade.hooks.lemon = () => { if (!done && count < CELLS - 1) { count++; paint(count - 1); } };
      Arcade.hooks.over = () => { playing = false; ready(); };
      enter.addEventListener("click", () => { Jukebox.start(); unlock(true); });
    }
    return { unlock, isOpen: () => open };
  })();

  /* ---------- démarrage ---------- */
  function renderAll() { renderSettings(); renderReg(); renderBasket(); }
  renderAll();
  Jukebox.load();
  if (!Gate.isOpen()) Jukebox.show();
  (async () => {
    if (!sb) { S.mineLoaded = true; renderAll(); Arcade.connect(); return; }
    const res = await Promise.allSettled([loadSettings(), loadBasket(), loadMine()]);
    if (res.some(r => r.status === "rejected")) S.netError = true;
    if (res[2].status === "rejected") S.mineLoaded = false;
    renderAll();
    Arcade.connect();
    setInterval(() => { if (!document.hidden) refresh(); }, 25000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  })();
})();
