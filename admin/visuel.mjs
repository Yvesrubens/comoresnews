// Visuel Facebook (1080 × 1080) : logique pure, utilisée par le back-office et par les tests.

const ILES = { ngazidja: 'NGAZIDJA', ndzuani: 'NDZUANI', mwali: 'MWALI', maore: 'MAORE', diaspora: 'DIASPORA' };

export function etiquetteParDefaut(nomRubrique, ile) {
  const r = String(nomRubrique ?? '').toLocaleUpperCase('fr-FR');
  return ILES[ile] ? `${r} · ${ILES[ile]}` : r;
}

// Crédit exigé par les licences libres, repris de la légende « Photo d'illustration » en tête du corps.
export function creditDepuisCorps(corps) {
  const m = String(corps ?? '').match(/^\*Photo d'illustration : .*? — (.+), ([^,]+), via \[Wikimedia Commons\]/);
  return m ? `Photo : ${m[1].trim()} · ${m[2].trim()} · Wikimedia Commons` : '';
}

const mots = (titre) => String(titre ?? '').trim().split(/\s+/).filter(Boolean);

export function motsEnCouleur(titre, n) {
  const total = mots(titre).length;
  const k = Math.max(0, Math.min(total, Math.floor(Number(n) || 0)));
  return new Set(Array.from({ length: k }, (_, i) => total - k + i));
}

function couper(liste, taille, mesure, largeur) {
  const lignes = [];
  let cur = [];
  for (const m of liste) {
    if (cur.length && mesure([...cur, m].join(' '), taille) > largeur) { lignes.push(cur); cur = [m]; }
    else cur.push(m);
  }
  if (cur.length) lignes.push(cur);
  return lignes;
}

// Plus grande taille de police où le titre tient en `maxLignes` ; sinon taille minimale et « … ».
export function ajusterTitre(titre, mesure, { largeur = 930, maxLignes = 4, tailles = [104, 96, 88, 80, 72, 64, 56, 48] } = {}) {
  const liste = mots(titre);
  for (const taille of tailles) {
    const lignes = couper(liste, taille, mesure, largeur);
    if (lignes.length <= maxLignes) return { taille, lignes };
  }
  const taille = tailles.at(-1);
  const lignes = couper(liste, taille, mesure, largeur).slice(0, maxLignes);
  const der = [...lignes.at(-1), '…'];
  while (der.length > 1 && mesure(der.join(' '), taille) > largeur) der.splice(der.length - 2, 1);
  lignes[lignes.length - 1] = der;
  return { taille, lignes };
}
