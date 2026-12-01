# Visuel Facebook — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Un bouton « Visuel Facebook » dans l'éditeur d'article du back-office produit une image carrée 1080×1080 téléchargeable, sur le modèle fourni par Yves.

**Architecture:** Logique pure (découpe du titre, mots en couleur, crédit, étiquette, taille de police) dans `admin/visuel.mjs`, testée avec `node --test` ; dessin `<canvas>` et panneau dans `admin/index.html`.

**Tech Stack:** JS navigateur (module ES), Canvas 2D, police Google Fonts « Inter » (800/600), `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-01-visuel-facebook-design.md`

## Global Constraints
- Taille 1080 × 1080, export JPEG qualité 0.92, nom `comoresnews-<slug>.jpg`.
- Étiquette fond `#ce1329`, texte blanc, capitales ; mots en couleur `#fcc624` ; titre blanc ; 4 lignes maximum.
- Logo `../wp-content/uploads/2026/06/Logo-4.png` (relatif à `admin/`).
- Crédit : « Photo : <auteur> · <licence> · Wikimedia Commons ».
- Rien n'est écrit en base.

## Review Focus
1. Titre très long (> 120 caractères) → police réduite jusqu'à un minimum lisible (48 px), sinon tronqué avec « … » à la 4e ligne. Test : Task 1 (`ajusterTitre`).
2. Article sans légende « Photo d'illustration » → pas de ligne de crédit, pas d'erreur. Test : Task 1 (`creditDepuisCorps`).
3. N mots en couleur > nombre de mots → tout le titre en couleur, sans erreur. Test : Task 1 (`motsEnCouleur`).
4. Article sans île → étiquette = rubrique seule. Test : Task 1 (`etiquetteParDefaut`).
5. Photo qui ne se charge pas → message d'erreur dans le panneau, pas de téléchargement d'une image vide. Vérification navigateur : Task 2.

---

### Task 1: Logique du visuel

**Files:** Create `admin/visuel.mjs` · Test `test/visuel.test.mjs`

**Interfaces — Produces :**
- `etiquetteParDefaut(nomRubrique: string, ile: string|null) → string` : « POLITIQUE · NDZUANI » (capitales, île affichée via son nom : ngazidja→NGAZIDJA, ndzuani→NDZUANI, mwali→MWALI, maore→MAORE, diaspora→DIASPORA) ; sans île → rubrique seule.
- `creditDepuisCorps(corps: string) → string` : depuis `*Photo d'illustration : <légende> — <auteur>, <licence>, via [Wikimedia Commons](…).*` → « Photo : <auteur> · <licence> · Wikimedia Commons » ; sinon `''`.
- `motsEnCouleur(titre: string, n: number) → Set<number>` : indices (dans `titre.split(/\s+/)`) des n derniers mots.
- `ajusterTitre(titre: string, mesure: (texte, taille) => largeurPx, { largeur = 930, maxLignes = 4, tailles = [104, 96, 88, 80, 72, 64, 56, 48] }) → { taille, lignes: string[][] }` : plus grande taille où les mots tiennent en ≤ maxLignes ; à 48 px si ça déborde encore, 4 lignes et dernier mot remplacé par « … ».

- [ ] Tests : étiquettes (avec/sans île), crédit (légende réelle / corps sans légende), mots en couleur (n=2 sur 5 mots → {3,4} ; n=10 sur 3 → {0,1,2} ; n=0 → ∅), ajusterTitre avec une mesure factice `(t, s) => t.length * s * 0.5` (titre court → 104 px ; titre de 200 caractères → 48 px, 4 lignes, finit par « … »).
- [ ] Run `node --test test/visuel.test.mjs` → FAIL (module absent).
- [ ] Implémenter `admin/visuel.mjs` (module pur, utilisable par le navigateur et par node).
- [ ] Run → PASS ; `npm test` → tout passe.
- [ ] Commit `feat(admin): logique du visuel Facebook`.

### Task 2: Panneau et dessin dans l'éditeur

**Files:** Modify `admin/index.html`

**Interfaces — Consumes :** Task 1.
- Bouton `#e-visuel` « 🖼 Visuel Facebook » près de l'image de couverture ; désactivé si `#e-image` est vide.
- Panneau `#visuel-box` : `<canvas id="vs-canvas" width="1080" height="1080">` affiché à 360 px, champs `#vs-titre` (prérempli : SEO titre sinon titre), `#vs-n` (nombre, 2), `#vs-etiquette` (prérempli `etiquetteParDefaut`), boutons `#vs-dl` « Télécharger » et `#vs-fermer` ; redessin à chaque saisie.
- Dessin : photo en cover centré ; dégradé noir 0 → 0.85 sur la moitié basse ; logo 300 px de large à (60, 60) ; titre en Inter 800 blanc / jaune aligné à gauche à x = 75, bas du bloc à y = 1080 − 110 ; étiquette (Inter 700, 34 px, padding 18/10) au-dessus du titre ; crédit Inter 500 26 px gris clair à y = 1080 − 50.
- Chargement : polices via `<link>` Google Fonts + `document.fonts.load` avant dessin ; images `crossOrigin='anonymous'` ; erreur de chargement → message dans `#vs-msg`, bouton Télécharger désactivé.

- [ ] Ajouter bouton, panneau, styles, script.
- [ ] Vérifier `node --check` du script module.
- [ ] Vérification navigateur (back-office servi en local, données factices) : aperçu dessiné, téléchargement produit un JPEG 1080×1080, photo absente → message.
- [ ] Commit `feat(admin): visuel Facebook dans l'éditeur`, mise en ligne.
