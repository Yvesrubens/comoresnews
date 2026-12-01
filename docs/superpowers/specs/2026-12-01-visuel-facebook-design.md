# Visuel Facebook des articles — design (version courte)

Date : 2026-12-01 · Projet : Comoresnews (back-office `admin/index.html`)

## Intention
Yves veut publier les articles sur la page Facebook de Comoresnews sous forme d'**image carrée** prête à poster, sur le modèle qu'il a fourni (style « Happy in Africa ») : photo plein cadre, logo en haut à gauche, étiquette colorée, grand titre blanc dont les derniers mots sont en couleur, crédit photo en bas.

## Approches
1. **Dans le back-office, sur demande (retenue par Yves)** : bouton « Visuel Facebook » dans l'éditeur d'article, aperçu ajustable (titre raccourci, mots en couleur, étiquette), téléchargement. Garde la main éditoriale sur un titre court et percutant.
2. Génération automatique au build pour chaque article : zéro effort mais aucune retouche (titres longs tassés) et polices délicates côté serveur — écartée.

## Ce qui est décidé
- Format carré **1080 × 1080**, téléchargé en **JPEG** (`comoresnews-<slug>.jpg`).
- Photo de couverture de l'article en plein cadre (recadrage centré « cover »), dégradé sombre en bas pour la lisibilité.
- **Logo** : `wp-content/uploads/2026/06/Logo-4.png` (version texte blanc) en haut à gauche.
- **Étiquette** : par défaut « RUBRIQUE · ÎLE » en capitales (ex. « POLITIQUE · NDZUANI »), fond **rouge #ce1329**, texte blanc ; modifiable. *(Couleurs : choix de Claude, reprises du site.)*
- **Titre** : prérempli avec le titre SEO s'il existe, sinon le titre ; modifiable ; blanc, très gras ; les **N derniers mots en jaune #fcc624** (N réglable, 2 par défaut ; 0 = aucun). Taille de police ajustée automatiquement pour tenir en 4 lignes maximum.
- **Crédit** : obligatoire (licences libres) — repris de la légende « Photo d'illustration » de l'article : « Photo : <auteur> · <licence> · Wikimedia Commons ». Pas de légende → pas de ligne de crédit, et le bouton reste utilisable.
- Article sans image : le bouton est désactivé avec un message (pas de visuel sans photo).
- Rien n'est enregistré en base : c'est un outil de fabrication d'image.

## Laissé au constructeur
- Rendu en `<canvas>` dans le navigateur ; police web grasse (ex. Inter 800/600 chargée avant le dessin) ; image chargée en `crossOrigin='anonymous'` (le stockage Supabase renvoie `Access-Control-Allow-Origin: *`, vérifié).
- Logique pure testée à part (`admin/visuel.mjs`) : découpe du titre en lignes selon une fonction de mesure, repérage des mots en couleur, extraction du crédit depuis la légende, étiquette par défaut.
