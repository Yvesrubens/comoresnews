import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('ads.txt : présent à la racine du dépôt et recopié tel quel dans le site généré', () => {
  const txt = fs.readFileSync(new URL('../ads.txt', import.meta.url), 'utf8');
  assert.match(txt, /^smartadserver\.com, 2136, RESELLER, 060d053dcf45cbf3$/m);
  assert.ok(txt.trim().split('\n').every((l) => /^(OWNERDOMAIN|MANAGERDOMAIN)=|^[a-z0-9.-]+\.[a-z]{2,}, [^,]+, (DIRECT|RESELLER)/i.test(l)));
  const gen = fs.readFileSync(new URL('../build/generate.mjs', import.meta.url), 'utf8');
  assert.match(gen, /const PASSTHROUGH = \[[^\]]*'ads\.txt'/);
});
