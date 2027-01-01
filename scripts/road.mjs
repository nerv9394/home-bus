// 把路線軌跡（WKT）對準站牌：每站落在軌跡的哪一點，之後才能切出「車到你的站」那一段。
// 座標一律 [緯度, 經度]，計算時換成公尺。

export const lines = (wkt) => [...String(wkt).matchAll(/\(([^()]+)\)/g)].map((m) => m[1].split(",").map((p) => p.trim().split(/\s+/).map(Number)).filter((p) => p[0] > 118 && p[1] > 21).map(([x, y]) => [y, x])).filter((l) => l.length > 1);

const FAR = 120; // 站牌離軌跡超過這麼多公尺就不算

// 一條軌跡配一排站牌（站序不能倒退）。回傳平均誤差和每站位置，配不上回傳 null
function fit(line, stops) {
  const [oy, ox] = line[0], kx = 111320 * Math.cos((oy * Math.PI) / 180), m = ([y, x]) => [(x - ox) * kx, (y - oy) * 111320];
  const P = line.map(m), S = stops.map(m), len = [0];
  for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  // 每站的候選點：軌跡上各個「局部最近」的位置
  const near = S.map(([x, y]) => {
    const out = []; let best = null;
    const flush = () => { if (best) out.push(best); best = null; };
    for (let i = 0; i + 1 < P.length; i++) {
      const [ax, ay] = P[i], dx = P[i + 1][0] - ax, dy = P[i + 1][1] - ay, q = dx * dx + dy * dy;
      const t = q ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / q)) : 0, d = Math.hypot(x - ax - t * dx, y - ay - t * dy);
      if (d > FAR) { flush(); continue; }
      const c = { d, i, t, at: len[i] + t * Math.sqrt(q) };
      // 離上一個候選超過 150 公尺車程就當成另一次經過
      if (best && c.at - best.at > 150) flush();
      if (!best || d < best.d) best = c;
    }
    flush();
    return out;
  });
  let prev = null, miss = 0;
  const back = [];
  near.forEach((cand, n) => {
    if (!cand.length) { miss++; back.push(null); return; }
    const row = cand.map((c) => {
      if (!prev) return { c, cost: c.d, from: -1 };
      const gap = Math.hypot(S[n][0] - S[prev.n][0], S[n][1] - S[prev.n][1]);
      let r = null;
      prev.row.forEach((p, k) => {
        if (c.at < p.c.at - 5) return;
        const cost = p.cost + c.d + Math.max(0, c.at - p.c.at - gap * 1.5) * 0.05; // 不繞遠路
        if (!r || cost < r.cost) r = { c, cost, from: k };
      });
      return r || { c, cost: Infinity, from: -1 };
    });
    back.push(row); prev = { n, row };
  });
  if (!prev || miss > Math.max(1, stops.length * 0.1)) return null;
  let k = prev.row.reduce((b, r, i) => (r.cost < prev.row[b].cost ? i : b), 0);
  const cost = prev.row[k].cost;
  if (!Number.isFinite(cost)) return null;
  const hit = Array(stops.length).fill(null);
  for (let n = stops.length - 1; n >= 0; n--) if (back[n]) { const r = back[n][k]; hit[n] = r.c; k = r.from; }
  return { err: cost / (stops.length - miss), hit };
}

// 去掉幾乎在直線上的點，省容量（誤差約 4 公尺）
function thin(pts, keep) {
  const on = new Uint8Array(pts.length), kx = 111320 * Math.cos((pts[0][0] * Math.PI) / 180), todo = [];
  const marks = [...new Set([0, ...keep, pts.length - 1])].sort((a, b) => a - b);
  marks.forEach((a, i) => { on[a] = 1; if (i) todo.push([marks[i - 1], a]); });
  while (todo.length) {
    const [a, b] = todo.pop(); let far = 4, at = -1;
    const dx = (pts[b][1] - pts[a][1]) * kx, dy = (pts[b][0] - pts[a][0]) * 111320, q = dx * dx + dy * dy;
    for (let i = a + 1; i < b; i++) {
      const x = (pts[i][1] - pts[a][1]) * kx, y = (pts[i][0] - pts[a][0]) * 111320, t = q ? Math.max(0, Math.min(1, (x * dx + y * dy) / q)) : 0, d = Math.hypot(x - t * dx, y - t * dy);
      if (d > far) { far = d; at = i; }
    }
    if (at > 0) { on[at] = 1; todo.push([a, at], [at, b]); }
  }
  return on;
}

// 找最合的一條軌跡。回傳 { p: 差值編碼的點（十萬分之一度）, s: 每站是第幾點 }
export function trace(all, stops) {
  if (stops.length < 2) return null;
  const tries = all.flatMap((l) => [l, l.slice().reverse()]);
  if (all.length > 1 && all.length < 6) tries.push(all.flat(), all.slice().reverse().flat());
  let best = null;
  for (const line of tries) {
    const f = fit(line, stops);
    if (f && (!best || f.err < best.err)) best = { ...f, line };
  }
  if (!best || best.err > 45) return null;
  // 把每站在軌跡上的位置插進去，只留第一站到最後一站
  const { line, hit } = best, real = hit.filter(Boolean), a = real[0], z = real[real.length - 1], pts = [], s = [];
  const on = ({ i, t }) => [line[i][0] + (line[i + 1][0] - line[i][0]) * t, line[i][1] + (line[i + 1][1] - line[i][1]) * t];
  let at = a.i;
  for (const h of hit) {
    if (!h) { s.push(Math.max(0, pts.length - 1)); continue; }
    while (pts.length && at < h.i) pts.push(line[++at]);
    pts.push(on(h)); s.push(pts.length - 1);
  }
  if (z.at - a.at < 50) return null;
  const keep = thin(pts, s), idx = [], p = []; let y = 0, x = 0, n = -1;
  pts.forEach((q, i) => {
    if (keep[i]) { const Y = Math.round(q[0] * 1e5), X = Math.round(q[1] * 1e5); p.push(Y - y, X - x); y = Y; x = X; n++; }
    idx.push(n);
  });
  return { p, s: s.map((i) => idx[i]), err: Math.round(best.err) };
}
