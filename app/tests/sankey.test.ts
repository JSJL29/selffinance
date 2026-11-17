import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutSankey } from '../src/lib/sankey.ts';

const node = (id: string, col: number, value: number) => ({ id, label: id, color: '#000', col, value });

test('blocs proportionnels, petits blocs gardent un emplacement mini, rubans empilés', () => {
  const lay = layoutSankey(
    [node('a', 0, 100), node('x', 1, 90), node('y', 1, 10)],
    [{ from: 'a', to: 'x', value: 90 }, { from: 'a', to: 'y', value: 10 }],
    { width: 200, nodeW: 10, scale: 1, minSlot: 30, gap: 5 },
  );
  const at = Object.fromEntries(lay.nodes.map((x) => [x.id, x]));
  assert.equal(lay.height, 90 + 30 + 5); // colonne de droite : 90 + emplacement mini 30 + écart
  assert.deepEqual([at.a.x, at.x.x], [0, 190]);
  assert.deepEqual([at.a.y, at.a.h], [12.5, 100]); // colonne centrée
  assert.deepEqual([at.y.y, at.y.h], [95 + 10, 10]); // centré dans son emplacement de 30
  // Le 2e ruban part sous le 1er et arrive au haut de « y ».
  assert.match(lay.links[1].d, /^M10,102\.5 .* 190,105 L/);
});
