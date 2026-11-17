// Géométrie d'un diagramme de flux en colonnes (module pur, testé dans tests/sankey.test.ts).

export type FlowNode = { id: string; label: string; color: string; col: number; value: number };
export type FlowLink = { from: string; to: string; value: number };
export type LaidNode = FlowNode & { x: number; y: number; h: number };
export type LaidLink = FlowLink & { color: string; d: string };

/**
 * Place les blocs (ordre de la liste gardé dans chaque colonne, colonnes centrées en hauteur) et trace les rubans.
 * Hauteur d'un bloc = valeur × `scale` ; chaque bloc occupe au moins `minSlot` px pour que son libellé tienne.
 * Les rubans sont empilés dans l'ordre des liens, au centre de leurs blocs.
 */
export function layoutSankey(nodes: FlowNode[], links: FlowLink[], o: { width: number; nodeW: number; scale: number; minSlot: number; gap: number }) {
  const cols = Math.max(0, ...nodes.map((n) => n.col)) + 1;
  const colX = (c: number) => (cols === 1 ? 0 : (c * (o.width - o.nodeW)) / (cols - 1));
  const slot = (n: FlowNode) => Math.max(n.value * o.scale, o.minSlot);
  const colH = (c: number) => {
    const ns = nodes.filter((n) => n.col === c);
    return ns.reduce((a, n) => a + slot(n), 0) + o.gap * Math.max(0, ns.length - 1);
  };
  const height = Math.max(0, ...Array.from({ length: cols }, (_, c) => colH(c)));

  const laid = new Map<string, LaidNode>();
  for (let c = 0; c < cols; c++) {
    let y = (height - colH(c)) / 2;
    for (const n of nodes.filter((m) => m.col === c)) {
      const h = Math.max(n.value * o.scale, 2);
      laid.set(n.id, { ...n, x: colX(c), y: y + (slot(n) - h) / 2, h });
      y += slot(n) + o.gap;
    }
  }

  const total = (id: string, side: 'from' | 'to') => links.filter((l) => l[side] === id).reduce((a, l) => a + l.value * o.scale, 0);
  const outAt = new Map([...laid.values()].map((n) => [n.id, n.y + (n.h - total(n.id, 'from')) / 2]));
  const inAt = new Map([...laid.values()].map((n) => [n.id, n.y + (n.h - total(n.id, 'to')) / 2]));
  const ribbons: LaidLink[] = [];
  for (const l of links) {
    const a = laid.get(l.from);
    const b = laid.get(l.to);
    if (!a || !b) continue;
    const w = l.value * o.scale;
    const y0 = outAt.get(a.id) as number;
    const y1 = inAt.get(b.id) as number;
    outAt.set(a.id, y0 + w);
    inAt.set(b.id, y1 + w);
    const x0 = a.x + o.nodeW;
    const x1 = b.x;
    const xm = (x0 + x1) / 2;
    ribbons.push({
      ...l,
      color: b.col <= 1 ? a.color : b.color,
      d: `M${x0},${y0} C${xm},${y0} ${xm},${y1} ${x1},${y1} L${x1},${y1 + w} C${xm},${y1 + w} ${xm},${y0 + w} ${x0},${y0 + w} Z`,
    });
  }
  return { nodes: [...laid.values()], links: ribbons, height };
}
