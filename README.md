# 🍋 The Saturday Lemonovo

Site de la soirée « Le revivre du jour de l’an », samedi 30 janvier 2027.

| Partie | Adresse (une fois en ligne) | Pour qui |
|---|---|---|
| **Réservation** | `https://TON-PSEUDO.github.io/lemonovo/` | les invités : écran de chargement (une partie à jouer pour entrer), infos, line-up, jukebox, inscription, Wero, panier, jeu et Hall of fame |
| **Pro** | `https://TON-PSEUDO.github.io/lemonovo/pro/` | les organisateurs : inscrits en direct, Wero reçus, lien perso de chaque invité, export CSV, réglages, scores |

- **Hébergement** : GitHub Pages (gratuit).
- **Données** : [Supabase](https://supabase.com) (gratuit).
- **Invités** : pas de compte. Chacun reçoit un lien perso pour revoir, modifier ou annuler sa réservation.
- **Organisateurs** : connexion par email, avec un lien magique et sans mot de passe.

---

## Mise en ligne (≈ 15 minutes)

### 1. Créer la base Supabase

1. Crée un compte sur **supabase.com**, puis **New project**. Nom : `lemonovo`. Région : *West EU (Paris)*. Choisis un mot de passe de base (garde-le, il ne sert pas au site).
2. Dans le projet, ouvre **SQL Editor → New query**.
3. Colle **tout** le contenu de [`supabase/schema.sql`](supabase/schema.sql).
4. À la toute fin du fichier, enlève les `--` devant la ligne `insert into public.organizers …` et mets **ton email**. Ajoute une ligne par organisateur.
5. Clique **Run**. Le message « Success » doit s’afficher.

> Pour ajouter un organisateur plus tard : *Table Editor → organizers → Insert row*.

### 2. Autoriser la connexion de la partie pro

Dans Supabase : **Authentication → URL Configuration**.

- **Site URL** : `https://TON-PSEUDO.github.io/lemonovo/pro/`
- **Redirect URLs** : ajoute la même adresse.

### 3. Brancher le site sur la base

Dans Supabase : **Project Settings → API** (ou *Data API*). Copie deux valeurs dans le fichier [`config.js`](config.js) :

- **Project URL** → `supabaseUrl`
- **anon public key** → `supabaseAnonKey`

La clé *anon* peut être publique : ce sont les règles de `schema.sql` qui protègent les données. N’utilise **jamais** la clé `service_role`.

### 4. Publier sur GitHub Pages

1. Sur GitHub, crée un dépôt **public** nommé `lemonovo` et mets-y tous ces fichiers.
2. Dans le dépôt : **Settings → Pages → Build and deployment**. Choisis *Deploy from a branch*, puis la branche `main`, dossier `/ (root)`, et **Save**.
3. Attends une minute : le site est en ligne à l’adresse indiquée en haut de la page Pages.

### 5. Vérifier

1. Ouvre la partie réservation, fais une partie jusqu’au game over, puis fais une fausse inscription.
2. Ouvre `/pro/`, entre ton email et clique le lien reçu. L’inscription test doit apparaître. Passe son Wero à « reçu », puis supprime-la.
3. Mets à jour le QR code de l’affiche avec l’adresse de la partie réservation.

---

## Au quotidien

- **Wero reçu** : dans `/pro/`, clique sur « En attente ». La ligne passe à « Reçu », et l’invité voit sa place confirmée avec une pluie de paillettes.
- **Un invité a perdu son lien** : dans `/pro/`, clique « Lien » sur sa ligne, puis envoie-le-lui.
- **Changer le lieu ou le numéro Wero** : utilise le bloc *Réglages* dans `/pro/`. Le changement est visible tout de suite sur le site.
- **Changer la musique** : dans `/pro/`, bloc *Réglages*, champ *Playlist du jukebox*. Colle des liens YouTube, un par ligne, ou un seul lien de playlist YouTube. La musique se lance quand l’invité clique « Entrer dans la soirée ». Une pastille en bas de l’écran permet de faire pause ou de passer au suivant. Sur iPhone, Safari demande parfois de toucher la vidéo du jukebox une première fois. Un morceau dont l’ayant droit interdit la lecture hors de YouTube est sauté automatiquement.
- **Liste des invités** : clique « Exporter (CSV) ». Le fichier s’ouvre dans Excel ou Numbers.
- **Garder Supabase éveillé** : un projet gratuit se met en pause après 7 jours sans visite. Le robot `.github/workflows/keepalive.yml` le réveille tous les 3 jours, il n’y a rien à faire. Si jamais le projet est en pause, clique *Restore* dans Supabase.
- **Emails de connexion** : l’envoi intégré de Supabase est limité à quelques emails par heure. C’est suffisant pour une équipe d’organisateurs.

## Structure

```
index.html            partie réservation
assets/app.js         logique : chargement jouable, inscription, panier, jeu, Hall of fame
assets/style.css      direction artistique (partagée)
assets/hero.webp      boule disco + citron (tirés de l’affiche)
assets/og.jpg         image d’aperçu quand on partage le lien
pro/index.html        partie pro
pro/pro.js            logique de la partie pro
config.js             adresse + clé publique Supabase
supabase/schema.sql   tables, règles de sécurité et fonctions
```
