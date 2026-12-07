/* =====================================================================
   THE SATURDAY LEMONOVO · mails de confirmation (Google Apps Script)

   Les mails partent de TON Gmail. Rien à modifier dans ce fichier.
   1. script.google.com → Nouveau projet → efface tout → colle ce fichier.
   2. Déployer → Nouveau déploiement → roue dentée → « Application Web ».
      Exécuter en tant que : Moi · Qui a accès : Tout le monde → Déployer.
   3. Autorise l'accès (« Paramètres avancés » → « Accéder à … »).
   4. Copie l'URL de l'application Web (…/exec) et donne-la pour config.js.

   Sécurité : le script n'écrit qu'aux personnes inscrites. Il reçoit le
   lien perso de l'invité, vérifie la réservation dans la base, et
   n'envoie chaque mail qu'une seule fois.
   ===================================================================== */

const SUPABASE_URL = "https://pftvgvpgsufnfrolqgxu.supabase.co";
const SUPABASE_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBmdHZndnBnc3VmbmZyb2xxZ3h1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MDUyNTIsImV4cCI6MjExMTk4MTI1Mn0.Djm-m-MdNKpRYIo9EJto1riLD7W6IYWnUFiKNfUScPQ";
const SITE = "https://lemonovo-party.github.io/";
const PRICE = 25;
const PREVENIR_ORGA = true; // un petit mail à toi à chaque nouvelle inscription

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const token = String(body.token || "");
    const kind = body.kind === "paye" ? "paye" : "inscription";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token)) return out("bad");

    const r = api("rpc/my_reservation", { p_token: token });
    if (!r || !r.email) return out("unknown");

    const due = r.party_size * PRICE;
    if (kind === "paye" && (r.paid_amount || 0) < due) return out("not_paid");

    // un seul mail de chaque sorte par réservation
    const props = PropertiesService.getScriptProperties();
    const key = kind + ":" + r.id;
    if (props.getProperty(key)) return out("already");
    props.setProperty(key, new Date().toISOString());

    const s = (api("settings?select=lieu,wero_phone,wero_name&id=eq.1") || [])[0] || {};
    const link = SITE + "?r=" + token;
    const mail = kind === "paye" ? mailPaye(r, link) : mailInscription(r, s, due, link);
    MailApp.sendEmail({ to: r.email, subject: mail.subject, htmlBody: mail.html, name: "The Saturday Lemonovo" });

    if (kind === "inscription" && PREVENIR_ORGA) {
      const names = [r.first_name + " " + r.last_name].concat(r.guests || []).join(", ");
      MailApp.sendEmail({
        to: Session.getEffectiveUser().getEmail(),
        subject: "🍋 Nouvelle inscription : " + r.first_name + " " + r.last_name + " (" + r.party_size + ")",
        htmlBody: "<p><b>" + esc(names) + "</b><br>" + esc(r.email) + (r.phone ? " · " + esc(r.phone) : "") +
          "<br>" + due + " € attendus par Wero" + (r.note ? "<br>Petit mot : « " + esc(r.note) + " »" : "") +
          "</p><p><a href=\"" + SITE + "pro/\">Ouvrir l’espace pro</a></p>",
        name: "Lemonovo"
      });
    }
    return out("sent");
  } catch (err) {
    return out("error");
  }
}

function doGet() { return out("Lemonovo mails : OK"); }

function api(path, payload) {
  const res = UrlFetchApp.fetch(SUPABASE_URL + "/rest/v1/" + path, {
    method: payload ? "post" : "get",
    contentType: "application/json",
    headers: { apikey: SUPABASE_ANON, Authorization: "Bearer " + SUPABASE_ANON },
    payload: payload ? JSON.stringify(payload) : undefined,
    muteHttpExceptions: true
  });
  if (res.getResponseCode() >= 300) return null;
  return JSON.parse(res.getContentText() || "null");
}

function mailInscription(r, s, due, link) {
  const names = [r.first_name].concat(r.guests || []);
  const wero = s.wero_phone || "06 29 16 60 78";
  const ref = "LEMONOVO " + r.first_name + " " + r.last_name;
  const lieu = s.lieu || "20 rue Raphael Daillan, 13910 Maillane";
  return {
    subject: "🍋 C’est noté " + r.first_name + " ! Il reste le Wero",
    html: frame(
      "<p style=\"font-size:17px\">Salut " + esc(r.first_name) + ",</p>" +
      "<p>Ton inscription à <b>The Saturday Lemonovo</b> est bien reçue, pour <b>" + r.party_size + " " + (r.party_size > 1 ? "personnes" : "personne") + "</b> : " + esc(names.join(", ")) + ".</p>" +
      box("Pour valider ta place",
        "Envoie <b>" + due + " €</b> par Wero au <b>" + esc(wero) + "</b>" + (s.wero_name ? " (" + esc(s.wero_name) + ")" : "") +
        "<br>Message du virement : <b>" + esc(ref) + "</b>" +
        "<br><span style=\"color:#6b6b60\">Tu recevras un mail dès que ton Wero sera arrivé.</span>") +
      box("La soirée",
        "Samedi 30 janvier 2027 · 20h<br>" + esc(lieu) +
        "<br>Repas, bar &amp; cocktails à volonté<br>Dress code : sur son 31") +
      button(link, "Voir ou modifier ma réservation") +
      "<p style=\"color:#6b6b60;font-size:13px\">Garde ce mail : le bouton ci-dessus te permet de revoir, modifier ou annuler ta réservation depuis n’importe quel téléphone.</p>")
  };
}

function mailPaye(r, link) {
  return {
    subject: "✨ Wero reçu, ta place est confirmée !",
    html: frame(
      "<p style=\"font-size:17px\">Salut " + esc(r.first_name) + ",</p>" +
      "<p>Ton Wero est bien arrivé : <b>ta place est confirmée</b>" + (r.party_size === 2 ? " (et celle de ton accompagnant·e)" : r.party_size > 2 ? " (et celles de tes " + (r.party_size - 1) + " accompagnant·e·s)" : "") + ". Sors les paillettes !</p>" +
      box("Rendez-vous", "Samedi 30 janvier 2027 · 20h<br>Dress code : sur son 31") +
      button(link, "Voir ma réservation"))
  };
}

function frame(inner) {
  return "<div style=\"background:#2d2e30;padding:24px 12px;font-family:Arial,Helvetica,sans-serif\">" +
    "<div style=\"max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden\">" +
    "<div style=\"background:#f1e11d;color:#1f1f1c;padding:22px 24px;text-align:center\">" +
    "<div style=\"font-size:12px;letter-spacing:3px\">THE SATURDAY</div>" +
    "<div style=\"font-size:34px;font-weight:bold;letter-spacing:1px\">LEMONOVO 🍋</div>" +
    "<div style=\"font-size:13px;font-style:italic\">Le revivre du jour de l’an</div></div>" +
    "<div style=\"padding:22px 24px;color:#1f1f1c;font-size:15px;line-height:1.5\">" + inner + "</div></div></div>";
}
function box(title, html) {
  return "<div style=\"border:2px solid #1f1f1c;border-radius:12px;padding:12px 14px;margin:14px 0\">" +
    "<div style=\"font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#6b6b60;margin-bottom:4px\">" + title + "</div>" + html + "</div>";
}
function button(href, label) {
  return "<p style=\"text-align:center;margin:22px 0\"><a href=\"" + href + "\" style=\"background:#1f1f1c;color:#f1e11d;text-decoration:none;font-weight:bold;padding:13px 22px;border-radius:999px;display:inline-block\">" + label + "</a></p>";
}
function esc(v) { return String(v == null ? "" : v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c])); }
function out(t) { return ContentService.createTextOutput(t); }
