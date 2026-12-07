/* The Saturday Lemonovo · espace pro */
(() => {
  const PRICE = 25;
  const $ = s => document.querySelector(s);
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
  let toastT;
  const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); };
  const copy = async text => {
    try { await navigator.clipboard.writeText(text); toast("Copié"); }
    catch { window.prompt("Copie ce texte :", text); }
  };
  const show = id => ["#login-view", "#denied-view", "#config-view", "#dash"].forEach(v => $(v).hidden = v !== id);

  const CFG = window.LEMONOVO_CONFIG || {};
  const ok = window.supabase && CFG.supabaseUrl && CFG.supabaseAnonKey && !/XXXX|COLLE-ICI/.test(CFG.supabaseUrl + CFG.supabaseAnonKey);
  if (!ok) { show("#config-view"); return; }
  const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);
  const siteRoot = new URL("../", location.href).href;

  const st = { regs: [], scores: [], confirmDel: null, channel: null, timer: null, started: false };

  const payState = r => {
    const due = r.party_size * PRICE, got = r.paid_amount || 0;
    return { due, got, kind: got <= 0 ? "wait" : got >= due ? "paid" : "partial", left: Math.max(0, due - got) };
  };

  /* ---------- connexion ---------- */
  const loginEmail = () => {
    const email = $("#login-email").value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { const m = $("#login-msg"); m.className = "msg err"; m.textContent = "Cet email n’a pas l’air valide."; return null; }
    return email;
  };
  // connexion par mot de passe : aucun email envoyé, donc pas de limite d'envoi
  $("#login-form").addEventListener("submit", async e => {
    e.preventDefault();
    const email = loginEmail(); if (!email) return;
    const password = $("#login-pass").value;
    const msg = $("#login-msg"), btn = $("#login-btn");
    if (!password) { msg.className = "msg err"; msg.textContent = "Entre ton mot de passe, ou demande un lien par email juste en dessous."; return; }
    btn.disabled = true; msg.className = "msg"; msg.textContent = "Connexion…";
    const { error } = await sb.auth.signInWithPassword({ email, password });
    btn.disabled = false;
    if (error) { msg.className = "msg err"; msg.textContent = /invalid|credentials/i.test(error.message) ? "Email ou mot de passe incorrect." : "La connexion a échoué, réessaie dans un instant."; return; }
    msg.textContent = "";
  });
  // secours : lien par email (limité par Supabase à quelques envois par heure)
  $("#login-magic").addEventListener("click", async () => {
    const email = loginEmail(); if (!email) return;
    const msg = $("#login-msg"), b = $("#login-magic");
    b.disabled = true; msg.className = "msg"; msg.textContent = "Envoi…";
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } });
    b.disabled = false;
    if (error) { msg.className = "msg err"; msg.textContent = "Le lien n’a pas pu partir (les envois par email sont limités). Connecte-toi plutôt avec ton mot de passe."; return; }
    msg.textContent = `Lien envoyé à ${email}. Ouvre-le sur cet appareil (pense à regarder les spams).`;
  });
  const logout = async () => { await sb.auth.signOut(); stop(); show("#login-view"); $("#who").hidden = true; };
  $("#logout").addEventListener("click", logout);
  $("#denied-logout").addEventListener("click", logout);

  async function route(session) {
    if (!session) { stop(); $("#who").hidden = true; show("#login-view"); return; }
    $("#who-email").textContent = session.user.email; $("#who").hidden = false;
    const { data: isOrga, error } = await sb.rpc("is_organizer");
    if (error || !isOrga) { $("#denied-email").textContent = session.user.email; show("#denied-view"); return; }
    show("#dash"); start();
  }

  /* ---------- données ---------- */
  async function loadRegs() {
    const { data, error } = await sb.from("registrations").select("*").order("created_at", { ascending: true });
    if (error) {
      const tb = $("#rows"); tb.replaceChildren(el("tr", { class: "empty-row" }, el("td", { colspan: 8 },
        el("strong", { text: "Impossible de charger les inscrits. " }), "Message technique : " + (error.message || error.code || "inconnu"))));
      return;
    }
    st.regs = data || []; renderRegs();
    // contrôle : le panier public compte-t-il plus de monde que ce que l'espace pro peut lire ?
    const pub = await sb.rpc("public_basket");
    const nPub = Array.isArray(pub.data) ? pub.data.length : null;
    const warn = $("#rights-warn");
    if (warn) warn.hidden = !(nPub !== null && nPub > st.regs.length);
    if (warn && !warn.hidden) warn.textContent = `Attention : ${nPub} inscription(s) existent mais l’espace pro n’en voit que ${st.regs.length}. Les droits de lecture de ton compte organisateur sont à corriger.`;
  }
  async function loadSettings() {
    const { data } = await sb.from("settings").select("*").eq("id", 1).maybeSingle();
    if (!data) return;
    $("#s-ta").value = data.track_a || ""; $("#s-tb").value = data.track_b || ""; $("#s-tc").value = data.track_c || "";
    $("#s-lieu").value = data.lieu || ""; $("#s-phone").value = data.wero_phone || ""; $("#s-name").value = data.wero_name || ""; $("#s-playlist").value = data.playlist || "";
  }
  async function loadScores() {
    // avec le nom de la réservation reliée (après maj-joueurs.sql) ; sinon, la liste simple
    let r = await sb.from("scores").select("*, registrations(first_name,last_name)").order("score", { ascending: false }).limit(30);
    if (r.error) r = await sb.from("scores").select("*").order("score", { ascending: false }).limit(30);
    st.scores = r.data || []; renderScores();
  }
  function start() {
    if (st.started) return; st.started = true;
    loadRegs(); loadSettings(); loadScores();
    st.channel = sb.channel("lemonovo-regs")
      .on("postgres_changes", { event: "*", schema: "public", table: "registrations" }, () => loadRegs())
      .subscribe(s => { const on = s === "SUBSCRIBED"; $("#live").classList.toggle("on", on); $("#live").textContent = on ? "En direct" : "Hors ligne"; });
    st.timer = setInterval(() => { if (!document.hidden) { loadRegs(); loadScores(); } }, 60000);
  }
  function stop() {
    st.started = false;
    if (st.channel) { sb.removeChannel(st.channel); st.channel = null; }
    clearInterval(st.timer);
  }

  /* ---------- tableau ---------- */
  function filtered() {
    const q = $("#search").value.trim().toLowerCase(), f = $("#filter").value;
    return st.regs.filter(r => {
      const ps = payState(r);
      if (f === "paid" && ps.kind !== "paid") return false;
      if (f === "wait" && ps.kind === "paid") return false;
      if (!q) return true;
      return [r.first_name, r.last_name, r.email, r.phone, ...(r.guests || [])].join(" ").toLowerCase().includes(q);
    });
  }
  function renderRegs() {
    const all = st.regs.map(r => ({ r, ps: payState(r) }));
    $("#k-res").textContent = all.length;
    $("#k-ppl").textContent = all.reduce((s, x) => s + x.r.party_size, 0);
    $("#k-due").textContent = euro(all.reduce((s, x) => s + x.ps.due, 0));
    $("#k-paid").textContent = euro(all.reduce((s, x) => s + Math.min(x.ps.got, x.ps.due), 0));
    const tb = $("#rows"); tb.replaceChildren();
    const rows = filtered();
    if (!rows.length) tb.append(el("tr", { class: "empty-row" }, el("td", { colspan: 8, text: st.regs.length ? "Aucun inscrit ne correspond." : "Aucune inscription pour l’instant. Elles apparaîtront ici en direct." })));
    for (const r of rows) {
      const ps = payState(r);
      const pill = el("button", { class: "pill " + ps.kind, type: "button", title: "Basculer le statut Wero", onclick: () => togglePaid(r) },
        ps.kind === "paid" ? "Reçu" : ps.kind === "partial" ? `Manque ${euro(ps.left)}` : "En attente");
      const acts = el("div", { class: "acts" });
      acts.append(el("button", { class: "mini", type: "button", onclick: () => copy(siteRoot + "?r=" + r.token) }, "Lien"));
      if (st.confirmDel === r.id) acts.append(
        el("button", { class: "mini danger", type: "button", onclick: () => del(r) }, "Confirmer"),
        el("button", { class: "mini", type: "button", onclick: () => { st.confirmDel = null; renderRegs(); } }, "Non"));
      else acts.append(el("button", { class: "mini danger", type: "button", onclick: () => { st.confirmDel = r.id; renderRegs(); } }, "Supprimer"));
      tb.append(el("tr", {},
        el("td", {}, el("strong", { text: `${r.first_name} ${r.last_name}` }), el("span", { class: "sub", text: r.email })),
        el("td", { class: "num", text: r.phone || "—" }),
        el("td", { class: "num", text: String(r.party_size) }),
        el("td", { text: (r.guests || []).join(", ") || "—" }),
        el("td", { text: r.note || "—" }),
        el("td", { class: "num", text: euro(ps.due) }),
        el("td", {}, pill),
        el("td", {}, acts)));
    }
  }
  async function togglePaid(r) {
    const ps = payState(r), paid = ps.kind === "paid";
    const patch = paid ? { paid_amount: 0, paid_at: null } : { paid_amount: ps.due, paid_at: new Date().toISOString() };
    const { error } = await sb.from("registrations").update(patch).eq("id", r.id);
    if (error) return toast("Impossible d’enregistrer, réessaie");
    Object.assign(r, patch); renderRegs();
    // mail « place confirmée » à l'invité (une seule fois, voir email/apps-script.gs)
    if (!paid && CFG.mailUrl && r.token) fetch(CFG.mailUrl, { method: "POST", mode: "no-cors", keepalive: true, body: JSON.stringify({ token: r.token, kind: "paye" }) }).catch(() => {});
    toast(paid ? `${r.first_name} repassé·e en attente` : `Wero de ${r.first_name} marqué reçu`);
  }
  async function del(r) {
    const { error } = await sb.from("registrations").delete().eq("id", r.id);
    st.confirmDel = null;
    if (error) { toast("Suppression impossible"); return renderRegs(); }
    st.regs = st.regs.filter(x => x.id !== r.id); renderRegs(); toast("Réservation supprimée");
  }
  $("#search").addEventListener("input", renderRegs);
  $("#filter").addEventListener("change", renderRegs);
  $("#refresh").addEventListener("click", () => { loadRegs(); loadScores(); toast("Actualisé"); });

  $("#csv").addEventListener("click", () => {
    const esc = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [["Prénom", "Nom", "Email", "Téléphone", "Personnes", "Accompagnants", "Petit mot", "Montant dû", "Reçu", "Inscrit le", "Lien perso"].map(esc).join(";")];
    for (const r of st.regs) {
      const ps = payState(r);
      lines.push([r.first_name, r.last_name, r.email, r.phone, r.party_size, (r.guests || []).join(", "), r.note, ps.due, ps.got, (r.created_at || "").slice(0, 10), siteRoot + "?r=" + r.token].map(esc).join(";"));
    }
    const blob = new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = el("a", { href: URL.createObjectURL(blob), download: "lemonovo-inscrits.csv" });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });

  /* ---------- réglages ---------- */
  $("#settings-form").addEventListener("submit", async e => {
    e.preventDefault();
    const { error } = await sb.from("settings").update({
      lieu: $("#s-lieu").value.trim(), wero_phone: $("#s-phone").value.trim(), wero_name: $("#s-name").value.trim(), playlist: $("#s-playlist").value.trim(), updated_at: new Date().toISOString()
    }).eq("id", 1);
    if (error) return toast("Impossible d’enregistrer les réglages");
    const t = await sb.from("settings").update({ track_a: $("#s-ta").value.trim(), track_b: $("#s-tb").value.trim(), track_c: $("#s-tc").value.trim() }).eq("id", 1);
    toast(t.error ? "Réglages enregistrés, sauf les morceaux des pochettes : lance supabase/maj-pochettes.sql" : "Réglages enregistrés");
  });

  /* ---------- scores ---------- */
  function renderScores() {
    const ol = $("#scores"); ol.replaceChildren();
    if (!st.scores.length) return ol.append(el("li", { class: "muted", text: "Pas encore de score." }));
    st.scores.forEach((s, i) => ol.append(el("li", {},
      el("span", { class: "muted", text: String(i + 1).padStart(2, "0") }),
      (() => { const a = el("span", { class: "av", title: window.LemonAvatars ? LemonAvatars.label(s.avatar) : "" }); if (window.LemonAvatars) a.innerHTML = LemonAvatars.svg(s.avatar); return a; })(),
      el("span", { style: "display:grid;gap:2px;min-width:0" },
        el("strong", { text: s.name || s.initials }),
        "registration_id" in s ? el("span", { class: "muted", style: "font-size:11px", text: s.registrations ? `inscrit·e : ${s.registrations.first_name} ${s.registrations.last_name}` : "pas relié à une inscription" }) : null),
      el("span", { class: "s", text: String(s.score) }),
      el("button", { class: "mini danger", type: "button", onclick: async () => {
        const { error } = await sb.from("scores").delete().eq("player", s.player);
        if (error) return toast("Suppression impossible");
        st.scores = st.scores.filter(x => x.player !== s.player); renderScores(); toast("Score supprimé");
      } }, "Supprimer"))));
  }

  /* ---------- démarrage ---------- */
  sb.auth.onAuthStateChange((_evt, session) => { setTimeout(() => route(session), 0); });
  sb.auth.getSession().then(({ data }) => route(data.session));
})();
