import test from 'node:test';
import assert from 'node:assert/strict';
import { etiquetteParDefaut, creditDepuisCorps, motsEnCouleur, ajusterTitre } from '../admin/visuel.mjs';

test('etiquetteParDefaut : rubrique · île en capitales, rubrique seule sans île', () => {
  assert.equal(etiquetteParDefaut('Politique', 'ndzuani'), 'POLITIQUE · NDZUANI');
  assert.equal(etiquetteParDefaut('Société', 'diaspora'), 'SOCIÉTÉ · DIASPORA');
  assert.equal(etiquetteParDefaut('Économie', null), 'ÉCONOMIE');
  assert.equal(etiquetteParDefaut('Sport', ''), 'SPORT');
});

test('creditDepuisCorps : auteur et licence de la légende ; vide sans légende', () => {
  const corps = "*Photo d'illustration : Le port de Moroni — David Stanley from Nanaimo, Canada, CC BY 2.0, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Moroni_(1).jpg).*\n\nTexte.";
  assert.equal(creditDepuisCorps(corps), 'Photo : David Stanley from Nanaimo, Canada · CC BY 2.0 · Wikimedia Commons');
  assert.equal(creditDepuisCorps('Un article sans légende.'), '');
  assert.equal(creditDepuisCorps(''), '');
});

test('motsEnCouleur : indices des n derniers mots', () => {
  assert.deepEqual([...motsEnCouleur('Le Sénégal retrouve son titre', 2)], [3, 4]);
  assert.deepEqual([...motsEnCouleur('Trois mots seulement', 10)], [0, 1, 2]);
  assert.deepEqual([...motsEnCouleur('Trois mots seulement', 0)], []);
});

test('ajusterTitre : grande taille pour un titre court, réduction et « … » pour un titre très long', () => {
  const mesure = (t, s) => t.length * s * 0.5;
  const court = ajusterTitre('Azali en visite à Ndzuani', mesure);
  assert.equal(court.taille, 104);
  assert.ok(court.lignes.length <= 4);
  const long = ajusterTitre('mot '.repeat(60).trim(), mesure);
  assert.equal(long.taille, 48);
  assert.equal(long.lignes.length, 4);
  assert.equal(long.lignes.at(-1).at(-1), '…');
  for (const l of long.lignes) assert.ok(mesure(l.join(' '), 48) <= 930, l.join(' '));
});
