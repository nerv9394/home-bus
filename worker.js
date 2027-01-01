// 回家公車：Cloudflare Worker 後端。網頁在 page.js。
// Secrets（可不填）：TDX_CLIENT_ID、TDX_CLIENT_SECRET。沒有金鑰時全部用公開檔案。
// 行程存在使用者自己的手機瀏覽器，不存在這裡。
import { PAGE } from "./page.js";
import { ICON180, ICON512 } from "./icons.js";

const CITIES = ["NewTaipei", "Taipei"];
const RADIUS = 600; // 走到站牌、下車後走路，各最多幾公尺（直線）
const LIVE_SEC = 10; // 免金鑰到站資料：10 秒內用同一份
const ETA_SEC = 30; // 備用的 TDX 到站資料：30 秒內用同一份，少用查詢次數
const SHAPE_SEC = 7 * 24 * 3600; // 路線站點表快取一週
const HOP_SEC = 60; // 車輛所在那一段路的假設行車時間
const REST_SEC = 5 * 60; // 折返時在頭站停多久的假設值
const MAX_WAIT_SEC = 90 * 60;
const MAX_ROUTES = 40;

const TDX = "https://tdx.transportdata.tw";
let token = { value: "", exp: 0 };
const memo = new Map();

class UserError extends Error {}

async function getToken(env) {
  if (!env.TDX_CLIENT_ID || !env.TDX_CLIENT_SECRET) throw new UserError("公車資料暫時連不上，請稍後再試");
  if (token.value && Date.now() < token.exp) return token.value;
  const r = await fetch(TDX + "/auth/realms/TDXConnect/protocol/openid-connect/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: env.TDX_CLIENT_ID.trim(),
      client_secret: env.TDX_CLIENT_SECRET.trim(),
    }),
  });
  if (!r.ok) throw new UserError("TDX 登入失敗（" + r.status + "），請檢查金鑰");
  const j = await r.json();
  token = { value: j.access_token, exp: Date.now() + (j.expires_in - 120) * 1000 };
  return token.value;
}

// 查 TDX，結果快取 ttl 秒
async function tdx(path, filter, ttl, env) {
  const q = new URLSearchParams({ $filter: filter, $top: "6000", $format: "JSON" });
  const url = `${TDX}/api/basic/v2/Bus/${path}?${q}`;
  const m = memo.get(url);
  if (m && Date.now() < m.exp) return m.data;
  const store = ttl >= 3600 && globalThis.caches && globalThis.caches.default;
  const hit = store && (await store.match(url));
  let data;
  if (hit) data = await hit.json();
  else {
    const r = await fetch(url, { headers: { authorization: "Bearer " + (await getToken(env)) } });
    if (r.status === 429) throw new UserError("查詢太頻繁，請等一分鐘再按更新");
    if (!r.ok) throw new UserError("TDX 查詢失敗（" + path.split("/")[0] + " " + r.status + "）");
    data = await r.json();
    data.fetchedAt = Date.now(); // 實際查詢時間，倒數要從這裡算
    if (store) await store.put(url, new Response(JSON.stringify(data), { headers: { "cache-control": "max-age=" + ttl } }));
  }
  if (memo.size > 40) memo.clear();
  memo.set(url, { data, exp: Date.now() + ttl * 1000 });
  return data;
}

// 到站時間：先用臺北市／新北市公開檔案（免金鑰、不限次數），拿不到才用 TDX
// 一定要 no-store：檔案每幾秒更新，但 Cloudflare 預設會快取 .gz，可能拿到幾小時前的
// 檔案是全市資料，路線和站牌編號等於 TDX 的 UID 去掉前三碼
const LIVE = { NewTaipei: "ntpcbus", Taipei: "blobbus" };
const UID = { NewTaipei: "NWT", Taipei: "TPE" };
async function liveEta(city, uids) {
  const key = "live|" + city + "|" + uids.join(",");
  const m = memo.get(key);
  if (m && Date.now() < m.exp) return m.data;
  const r = await fetch(`https://tcgbusfs.blob.core.windows.net/${LIVE[city]}/GetEstimateTime.gz`, { cache: "no-store", signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error("live " + r.status);
  const made = Date.parse(r.headers.get("last-modified"));
  if (!(Date.now() - made < 180000)) throw new Error("live stale"); // 超過三分鐘沒更新就不用
  const text = await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).text();
  const prefix = uids[0].slice(0, 3), want = uids.map((u) => u.slice(3)).join("|");
  const data = [];
  // 只挑需要的路線，不解析整份檔案，省運算時間
  for (const x of text.matchAll(new RegExp(`"RouteID":"?(${want})"?,"StopID":"?(\\d+)"?,"EstimateTime":"?(-?\\d+)"?,"GoBack":"?(\\d)`, "g"))) {
    const sec = +x[3];
    const e = { RouteUID: prefix + x[1], StopUID: prefix + x[2], StopStatus: sec < 0 ? -sec : x[4] === "2" ? 1 : 0 }; // GoBack 2＝還沒發車
    if (sec >= 0) e.EstimateTime = sec;
    data.push(e);
  }
  if (!data.length) throw new Error("live empty");
  data.fetchedAt = Math.min(Date.now(), made);
  if (memo.size > 40) memo.clear();
  memo.set(key, { data, exp: Date.now() + LIVE_SEC * 1000 });
  return data;
}
// 車輛的 GPS 位置（免金鑰）；拿不到就不顯示車輛資訊，不影響到站時間
async function getEvents(city) {
  const key = "events|" + city, m = memo.get(key);
  if (m && Date.now() < m.exp) return m.data;
  try {
    const r = await fetch(`https://tcgbusfs.blob.core.windows.net/${LIVE[city]}/GetBusData.gz`, { cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error("events " + r.status);
    const all = JSON.parse((await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).text()).replace(/^\uFEFF/, "")).BusInfo || [];
    const old = (v) => v.DataTime && Date.now() - Date.parse(v.DataTime.replace(" ", "T") + "+08:00") > 150000; // 太久沒回報的車不用
    const data = all.filter((v) => !old(v));
    memo.set(key, { data, exp: Date.now() + LIVE_SEC * 1000 });
    return data;
  } catch (e) {
    console.warn(String(e));
    return [];
  }
}
// 車牌 → 車種。size：1 大型、2 中型、3 小型；low：低地板；ramp：有斜坡或升降設備。一週查一次
async function getFleet(city, env) {
  const key = "https://home-bus.cache/fleet/v1/" + city, m = memo.get(key);
  if (m && Date.now() < m.exp) return m.data;
  const store = globalThis.caches && globalThis.caches.default;
  let data = null;
  try {
    const hit = store && (await store.match(key));
    if (hit) data = await hit.json();
    else {
      const r = await fetch(`${TDX}/api/basic/v2/Bus/Vehicle/City/${city}?$top=9000&$format=JSON`, { headers: { authorization: "Bearer " + (await getToken(env)) } });
      if (!r.ok) throw new Error("fleet " + r.status);
      data = {};
      for (const v of await r.json()) data[v.PlateNumb] = { size: v.VehicleClass, low: v.IsLowFloor ? 1 : 0, ramp: v.HasLiftOrRamp ? 1 : 0 };
      if (store) await store.put(key, new Response(JSON.stringify(data), { headers: { "cache-control": "max-age=" + SHAPE_SEC } }));
    }
  } catch (e) {
    console.warn(String(e));
  }
  memo.set(key, { data: data || {}, exp: Date.now() + (data ? SHAPE_SEC * 1000 : 60000) });
  return data || {};
}
async function getEta(city, uids, env) {
  try {
    return await liveEta(city, uids);
  } catch (e) {
    console.warn("改用 TDX：", city, String(e));
    return tdx("EstimatedTimeOfArrival/City/" + city, uids.map((x) => `RouteUID eq '${x}'`).join(" or "), ETA_SEC, env);
  }
}

const name = (x) => (x && x.Zh_tw) || "";

// ---- 公開檔案的路線與站牌（免金鑰）----
// 檔案是全市資料，只用比對挑出需要的列，不整份解析，省運算時間。回傳格式和 TDX 相同
async function openFile(city, file) {
  const r = await fetch(`https://tcgbusfs.blob.core.windows.net/${LIVE[city]}/${file}.gz`, { signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error(file + " " + r.status);
  return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).text();
}
const STR = '"((?:[^"\\\\]|\\\\.)*)"';
const STOP_RE = new RegExp(`"Id":(\\d+),"routeId":(\\d+),"nameZh":${STR},"nameEn":${STR},"seqNo":(\\d+),"pgp":[^,]*,"longitude":"([\\d.]+)","latitude":"([\\d.]+)","goBack":"(\\d)`, "g");
const ROUTE_RE = new RegExp(`\\{"Id":(\\d+),"NId":[^,]*,"providerId":[^,]*,"providerName":${STR},"nameZh":${STR}[^{}]*?"pathAttributeId":(\\d+)`, "g");
const unesc = (x) => (x.includes("\\") ? JSON.parse('"' + x + '"') : x);
const inBox = (b, lat, lon) => Math.abs(lat - b.lat) <= 0.00601 && Math.abs(lon - b.lon) <= 0.00701;
const box = (p) => ({ lat: Math.round(p.lat * 1000) / 1000, lon: Math.round(p.lon * 1000) / 1000 });

async function openStops(city, want) {
  const uid = UID[city], out = [];
  for (const m of (await openFile(city, "GetStop")).matchAll(STOP_RE)) {
    const lat = +m[7], lon = +m[6];
    if (want.q ? m[3].includes(want.q) : inBox(want.at, lat, lon))
      out.push({ StopUID: uid + m[1], StopName: { Zh_tw: unesc(m[3]) }, StopPosition: { PositionLat: lat, PositionLon: lon } });
  }
  return out;
}
// 檔案一個一個讀，用完就放掉：Worker 免費版的記憶體和運算時間都很少
async function openShapes(city, pairs) {
  const uid = UID[city], stops = new Map(), routes = new Set(), subs = new Map(), out = new Map();
  {
    const text = await openFile(city, "GetStop"), hit = new Map();
    let id = "";
    for (const m of text.matchAll(/"routeId":(\d+),"nameZh"|"longitude":"([\d.]+)","latitude":"([\d.]+)"/g)) {
      if (m[1]) { id = m[1]; continue; }
      const lat = +m[3], lon = +m[2];
      for (let k = 0; k < pairs.length; k++) {
        const bit = (inBox(pairs[k][0], lat, lon) ? 1 : 0) | (inBox(pairs[k][1], lat, lon) ? 2 : 0);
        if (bit) hit.set(id + "|" + k, (hit.get(id + "|" + k) || 0) | bit);
      }
    }
    for (const [key, v] of hit) if (v === 3) routes.add(key.split("|")[0]);
    if (!routes.size) return [];
    const re = new RegExp(STOP_RE.source.replace('"routeId":(\\d+)', `"routeId":(${[...routes].join("|")})`), "g");
    for (const m of text.matchAll(re)) stops.set(m[1], { dir: +m[8], StopUID: uid + m[1], StopName: { Zh_tw: unesc(m[3]) }, StopPosition: { PositionLat: +m[7], PositionLon: +m[6] } });
  }
  // 附屬路線 → 路線
  for (const m of (await openFile(city, "GetRoute")).matchAll(ROUTE_RE)) if (routes.has(m[1])) subs.set(m[4], { id: m[1], name: unesc(m[3]) });
  if (!subs.size) return [];
  for (const m of (await openFile(city, "GetPathDetail")).matchAll(new RegExp(`"pathAttributeId":(${[...subs.keys()].join("|")}),"stopId":(\\d+),"sequenceNo":(\\d+)`, "g"))) {
    const st = stops.get(m[2]), r = subs.get(m[1]);
    if (!st) continue;
    const { dir, ...x } = st, key = m[1] + "|" + dir;
    if (!out.has(key)) out.set(key, { RouteUID: uid + r.id, SubRouteUID: uid + m[1], Direction: dir, RouteName: { Zh_tw: r.name }, Stops: [] });
    out.get(key).Stops.push({ ...x, StopSequence: +m[3] + 1 });
  }
  return [...out.values()];
}
// 每個城市先看快取，再查 TDX；沒金鑰、額度用完或故障時改用公開檔案（存一天）。
// 公開檔案要一個城市做完再做下一個；做完先存，中途被中斷時重試就能接著做
async function lookupAll(cities, path, filter, env, open) {
  const store = globalThis.caches && globalThis.caches.default;
  const first = await Promise.all(cities.map(async (c) => {
    const key = "https://home-bus.cache/open/v1/" + encodeURIComponent(path + c + "?" + filter), m = memo.get(key);
    if (m && Date.now() < m.exp) return { data: m.data };
    const hit = store && (await store.match(key));
    if (hit) return { data: await hit.json() };
    try {
      return { data: await tdx(path + c, filter, SHAPE_SEC, env) };
    } catch (e) {
      return { c, key, e };
    }
  }));
  for (const x of first) {
    if (x.data) continue;
    console.warn("改用公開檔案：", path + x.c, String(x.e));
    try {
      x.data = await open(x.c);
    } catch (e2) {
      console.warn(String(e2));
      throw x.e;
    }
    if (store) await store.put(x.key, new Response(JSON.stringify(x.data), { headers: { "cache-control": "max-age=86400" } }));
    memo.set(x.key, { data: x.data, exp: Date.now() + 3600000 });
  }
  return first.map((x) => x.data);
}
const live = (s) => typeof s.EstimateTime === "number" && s.EstimateTime >= 0;
const pos = (s) => s.StopPosition && { lat: s.StopPosition.PositionLat, lon: s.StopPosition.PositionLon };
const walkMin = (m) => (m < 60 ? 0 : Math.max(1, Math.round((m * 1.3) / 75))); // 實際路程約直線 1.3 倍，每分鐘 75 公尺

export function meters(a, b) {
  const y = (a.lat - b.lat) * 111320;
  const x = (a.lon - b.lon) * 111320 * Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot(x, y);
}

// 找上車站 i、下車站 j（i 在 j 之前），走路總距離最短；不順路回傳 null
// fromOnly / toOnly：使用者勾選的站名，有給就只能在這些站上、下車
export function findEnds(stops, from, to, r = RADIUS, fromOnly, toOnly) {
  let best = null, board = null;
  stops.forEach((s, k) => {
    const p = pos(s), n = name(s.StopName);
    if (!p) return;
    const dt = meters(p, to);
    if (board && dt <= RADIUS && (!toOnly || toOnly.includes(n)) && (!best || board.d + dt < best.fromM + best.toM))
      best = { i: board.k, j: k, fromM: board.d, toM: dt };
    const df = meters(p, from);
    if (df <= r && (!fromOnly || fromOnly.includes(n)) && (!board || df < board.d)) board = { k, d: df };
  });
  if (!best) return null;
  best.boards = [{ k: best.i, d: best.fromM }];
  // 勾選多站時，同一班車停的每個勾選站都列出來比較
  if (fromOnly)
    stops.slice(0, best.j).forEach((s, k) => {
      const p = pos(s), n = name(s.StopName);
      if (!p || !fromOnly.includes(n) || best.boards.some((b) => name(stops[b.k].StopName) === n)) return;
      const d = meters(p, from);
      if (d <= r) best.boards.push({ k, d });
    });
  return best;
}

// 從第 a 站開到第 b 站約幾秒
function runSec(stops, a, b) {
  let sum = 0;
  for (let k = a; k < b; k++) {
    const d = live(stops[k]) && live(stops[k + 1]) ? stops[k + 1].EstimateTime - stops[k].EstimateTime : -1;
    sum += d >= 0 ? d : HOP_SEC;
  }
  return sum;
}

// 一條路線單一方向的各站（已照站序排好）→ 會到上車站的每一班車
export function busesAt(stops, i, j) {
  // 車程：累加相鄰站的時間差；遇到另一輛車（時間變小）就用假設值
  const ride = runSec(stops, i, j);
  const s = stops[i];
  const out = [];
  const add = (sec, kind) => {
    if (sec > MAX_WAIT_SEC || out.some((b) => Math.abs(b.sec - sec) < 90)) return;
    out.push({ sec: Math.round(sec), kind, ride });
    return out[out.length - 1];
  };
  if (live(s)) {
    // st：這班車還沒到的第一站，車子大約就在它前一站
    let cur1 = add(s.EstimateTime, s.StopStatus === 1 ? "sched" : "live");
    for (const e of s.Estimates || []) if (typeof e.EstimateTime === "number") add(e.EstimateTime, "live");
    // 往上游找後面的車：到站時間突然變大的地方，就是前一輛車的位置
    let toHere = 0;
    let k = i;
    while (k > 0) {
      let u = k - 1;
      while (u >= 0 && stops[u].StopStatus === 4) u--; // 裁撤或今日不停的站，跳過
      if (u < 0) break;
      const cur = stops[k], up = stops[u];
      if (!live(up)) {
        if (cur1) cur1.st = k; // 上一站已經沒有時間：車剛過上一站
        cur1 = null;
        break;
      }
      const d = cur.EstimateTime - up.EstimateTime;
      if (d >= 0) toHere += d;
      else {
        toHere += HOP_SEC;
        // 小幅倒退多半是誤差，不當成另一輛車
        if (-d >= 120) {
          if (cur1) cur1.st = k;
          cur1 = add(up.EstimateTime + toHere, up.StopStatus === 1 ? "sched" : "est");
        }
      }
      k = u;
    }
    if (cur1 && !cur1.st) cur1.st = 1; // 前面沒有別的車，這班還在起站附近
  } else if (s.NextBusTime) {
    const sec = (Date.parse(s.NextBusTime) - Date.now()) / 1000;
    if (sec >= 0) add(sec, "sched");
  }
  return out;
}

// 路線站點表 → 可以從 from 直達 to 的路線
export function direct(shapeRows, from, to, r0, fromOnly, toOnly) {
  const out = [];
  for (const r of shapeRows) {
    const stops = r.Stops.slice().sort((a, b) => a.StopSequence - b.StopSequence);
    const e = findEnds(stops, from, to, r0, fromOnly, toOnly);
    if (e) out.push({ ...e, stops, uid: r.RouteUID, sub: r.SubRouteUID, dir: r.Direction, route: name(r.RouteName) });
  }
  // 同一條附屬路線的對向，用來找還沒折返的車
  for (const l of out) {
    const o = shapeRows.find((r) => r.SubRouteUID === l.sub && r.RouteUID === l.uid && r.Direction === 1 - l.dir);
    if (o) l.opp = o.Stops.slice().sort((a, b) => a.StopSequence - b.StopSequence);
  }
  return out.sort((a, b) => a.fromM + a.toM - b.fromM - b.toM);
}

// 找出這班車是哪一輛：用 GPS 找最近的站，要在推算位置附近，而且還沒被其他班次用掉
function findBus(stops, st, k, events, used) {
  let best = null;
  for (const v of events) {
    if (used.has(v.BusID)) continue;
    const at = { lat: +v.Latitude, lon: +v.Longitude };
    // 先找這輛車最近的站（站間較遠時容許差 700 公尺）
    let here = null;
    for (let idx = Math.max(0, st - 5); idx <= Math.min(k, st + 3); idx++) {
      const p = pos(stops[idx]), m = p ? meters(p, at) : Infinity;
      if (m <= 700 && (!here || m < here.m)) here = { idx, m };
    }
    if (!here) continue;
    // 再選站序最接近推算位置的車
    const off = Math.abs(here.idx - (st - 1));
    if (off > 3) continue; // 差太多就是別的車，寧可不顯示
    if (!best || off < best.off || (off === best.off && here.m < best.m)) best = { ...here, off, v, at };
  }
  if (!best) return undefined;
  return place(best, stops, k, k - best.idx, used);
}
function place({ v, at, idx }, on, k, left, used, stops = on) {
  used.add(v.BusID);
  const b = pos(stops[k]);
  return { t: String(v.DataTime || "").slice(11, 16), plate: v.BusID, car: String(v.CarType), at: name(on[idx].StopName), idx, left, lat: at.lat, lon: at.lon, blat: b && b.lat, blon: b && b.lon };
}
// 這班車還在對向、還沒折返：取對向最接近終點、而且時間合理的那輛
function findBack(stops, k, opp, events, used, sec) {
  let best = null;
  for (const v of events) {
    if (used.has(v.BusID)) continue;
    const at = { lat: +v.Latitude, lon: +v.Longitude };
    let idx = -1, m = 700;
    opp.forEach((s, n) => { const p = pos(s), x = p ? meters(p, at) : Infinity; if (x < m) { m = x; idx = n; } });
    if (idx < 0) continue;
    const left = opp.length - 1 - idx + k;
    if (left * 25 > sec + 120) continue; // 剩這點時間開不完，就是別的車
    if (!best || idx > best.idx) best = { v, at, idx, left };
  }
  return best ? { ...place(best, opp, k, best.left, used, stops), back: true } : undefined;
}
// 還沒發車的班次會用哪輛車：在頭站等的，或對向快到終點、準備折返的
function turning(stops, k, opp, mine, back, used) {
  const head = pos(stops[0]), out = [], go = runSec(stops, 0, k);
  if (!head) return out;
  for (const v of mine) {
    const at = { lat: +v.Latitude, lon: +v.Longitude };
    if (!used.has(v.BusID) && meters(head, at) <= 300) out.push({ v, at, idx: 0, left: k, sec: go, wait: true });
  }
  const end = opp && pos(opp[opp.length - 1]);
  if (end && meters(end, head) <= 800) // 對向終點和這邊頭站在同一處，才算折返
    for (const v of back) {
      const at = { lat: +v.Latitude, lon: +v.Longitude };
      let idx = -1, m = 700;
      opp.forEach((s, n) => { const p = pos(s), x = p ? meters(p, at) : Infinity; if (x <= m) { m = x; idx = n; } });
      if (idx < 0 || used.has(v.BusID)) continue;
      out.push({ v, at, idx, left: opp.length - 1 - idx + k, sec: runSec(opp, idx, opp.length - 1) + REST_SEC + go });
    }
  return out.sort((a, b) => a.sec - b.sec);
}
const line = (stops) => stops.map(pos).filter(Boolean).map((p) => [+p.lat.toFixed(5), +p.lon.toFixed(5)]);

// 沒有車籍資料時，照公車網的做法用車種判斷：0 一般、1 低地板（算無障礙）
const CAR = { 0: undefined, 1: { low: 1, chair: 1 } };
export function plan(lines, etaRows, now = Date.now(), events = [], fleet = {}) {
  const eta = new Map();
  for (const e of etaRows) eta.set([e.RouteUID, e.StopUID].join("|"), e);
  const buses = [], routes = {}, stopList = [];
  for (const l of lines) {
    const stops = l.stops.map((s) => ({ ...s, ...(eta.get([l.uid, s.StopUID].join("|")) || {}) }));
    const opp = l.opp && l.opp.map((s) => ({ ...s, ...(eta.get([l.uid, s.StopUID].join("|")) || {}) }));
    const status = stops[l.i].StopStatus;
    routes[l.route] = routes[l.route] || { route: l.route, ended: true, off: true };
    if (status !== 3 && status !== 4) routes[l.route].ended = false; // 3＝末班已過，4＝今日未營運
    if (status !== 4) routes[l.route].off = false;
    const subs = new Set(lines.filter((x) => x.uid === l.uid && x.sub).map((x) => x.sub.slice(3)));
    const mine = events.filter((v) => subs.has(String(v.RouteID)) && v.DutyStatus !== "2" && String(v.GoBack) === String(l.dir));
    const back = l.opp ? events.filter((v) => subs.has(String(v.RouteID)) && v.DutyStatus !== "2" && String(v.GoBack) === String(1 - l.dir)) : [];
    const typeOf = (plate, car) => fleet[plate] || CAR[car];
    // 認不出是哪一輛（例如還在反方向）時：路上這條線的車全都同一種，才標車種
    const all = events.filter((v) => subs.has(String(v.RouteID)) && v.DutyStatus !== "2").map((v) => typeOf(v.BusID, v.CarType));
    const same = all.length && all.every((t) => t && t.low === all[0].low) ? { low: all[0].low, size: all.every((t) => t.size === all[0].size) ? all[0].size : undefined, ramp: all.every((t) => t.ramp) ? 1 : undefined, chair: all.every((t) => t.ramp || t.chair) ? 1 : undefined } : undefined;
    l.boards.forEach(({ k, d }, n) => {
      const used = new Set();
      const board = name(l.stops[k].StopName);
      if (!stopList.some((x) => x.board === board && x.route === l.route)) stopList.push({ board, route: l.route, walk: walkMin(d), lat: l.stops[k].StopPosition?.PositionLat, lon: l.stops[k].StopPosition?.PositionLon });
      const list = busesAt(stops, k, l.j).map((b) => {
        let bus;
        if (b.kind !== "sched") {
          bus = findBus(stops, b.st || 1, k, mine, used);
          // 前面沒有別的車、本方向也找不到：車可能還在對向
          if (!bus && (b.st || 1) === 1 && l.opp) bus = findBack(stops, k, l.opp, back, used, b.sec);
        }
        return { ...b, bus };
      });
      // 還沒發車的班次：推測是哪輛車；表定班次之後，再用對向的車推算
      if (status !== 3 && status !== 4) {
        const cars = turning(stops, k, opp, mine, back, used);
        const give = (c) => ({ ...place(c, c.wait ? stops : opp, k, c.left, used, stops), back: !c.wait, wait: c.wait, guess: true });
        let last = 0;
        for (const b of list.filter((x) => x.kind === "sched").sort((x, y) => x.sec - y.sec)) {
          last = b.sec;
          const n = cars.findIndex((c) => c.sec <= b.sec + 300);
          if (n >= 0) b.bus = give(cars.splice(n, 1)[0]);
        }
        let more = 0;
        for (const c of cars) {
          // 在頭站等、又沒有表定時間的，不知道何時開，不猜
          if (c.wait || more >= 2 || c.sec <= last + 300 || c.sec > MAX_WAIT_SEC || list.some((x) => Math.abs(x.sec - c.sec) < 180)) continue;
          if (buses.some((x) => x.route === l.route && x.board === board && x.bus && x.bus.plate === c.v.BusID)) continue;
          list.push({ sec: Math.round(c.sec), kind: "turn", ride: runSec(stops, k, l.j), bus: give(c) });
          more++;
        }
      }
      for (const b of list) {
        // 附屬路線和跨縣市資料會重複，同號同站且時間相近就只留一筆
        const bus = b.bus, soon = b.kind === "sched" || b.kind === "turn";
        if (bus) {
          bus.type = typeOf(bus.plate, bus.car);
          // 地圖上的路線：車 → 你的站 → 下車站
          bus.path = line([...(bus.back ? [...l.opp.slice(bus.idx), ...stops.slice(0, k)] : stops.slice(bus.idx, k)), ...stops.slice(k, l.j + 1)]);
          bus.ride = line(stops.slice(k, l.j + 1)).length;
        }
        const type = soon ? undefined : (bus && bus.type) || same;
        const maybe = soon ? (bus && bus.type) || (same && { low: same.low, size: same.size }) : undefined;
        const dup = buses.find((x) => x.route === l.route && x.board === board && Math.abs(x.sec - b.sec) < 90);
        if (dup) {
          if (!dup.bus) dup.bus = bus;
          if (!dup.type) dup.type = type;
          if (!dup.maybe) dup.maybe = maybe;
          continue;
        }
        buses.push({
          sec: b.sec, kind: b.kind, ride: b.ride, bus, type, maybe, route: l.route, at: now + b.sec * 1000, alt: n > 0, // alt：同一班車的另一個上車站
          board, walk: walkMin(d), alight: name(l.stops[l.j].StopName), walk2: walkMin(l.toM),
        });
      }
    });
  }
  return { buses: buses.sort((a, b) => a.at - b.at), routes: Object.values(routes), stops: stopList };
}

// 使用者勾選的站名
const names = (a) => (Array.isArray(a) && a.length ? a.slice(0, 12).map((x) => String(x).slice(0, 40)) : undefined);
const point = (p) => {
  const lat = Number(p && p.lat), lon = Number(p && p.lon);
  if (!(lat > 21 && lat < 26.5 && lon > 118 && lon < 123)) throw new UserError("位置不正確");
  return { lat, lon };
};
// 站牌範圍：座標先取到約 100 公尺，方便快取，也不把精確位置送給 TDX
const near = (p, v) => {
  const a = Math.round(p.lat * 1000) / 1000, o = Math.round(p.lon * 1000) / 1000;
  const L = `${v}/StopPosition/PositionLat`, O = `${v}/StopPosition/PositionLon`;
  const f = (n) => n.toFixed(3);
  return `Stops/any(${v}:${L} ge ${f(a - 0.006)} and ${L} le ${f(a + 0.006)} and ${O} ge ${f(o - 0.007)} and ${O} le ${f(o + 0.007)})`;
};

// 一次算多條行程：固定上車點的合成一次站點查詢，所有路線合成一次到站查詢
async function apiPlan(body, env) {
  const trips = (Array.isArray(body.trips) ? body.trips : []).slice(0, 6).map((t) => ({
    from: point(t.from), to: point(t.to), here: !!t.here,
    fromOnly: names(t.from.only), toOnly: names(t.to.only),
    r: Math.min(RADIUS, Math.max(100, Number(t.r) || RADIUS)), // 走到上車站的上限
  }));
  if (!trips.length) throw new UserError("沒有行程");
  for (const t of trips) t.near = meters(t.from, t.to) < 300;
  // 現在位置一直在變，分開查，才不會連累固定行程的快取
  const parts = [trips.filter((t) => !t.here && !t.near), trips.filter((t) => t.here && !t.near)].filter((g) => g.length);
  for (const g of parts) {
    // 排序讓同一組行程不論先後都用同一份快取
    const filter = g.map((t) => "(" + near(t.from, "a") + " and " + near(t.to, "b") + ")").sort().join(" or ");
    const rows = await lookupAll(CITIES, "StopOfRoute/City/", filter, env, (c) => openShapes(c, g.map((t) => [box(t.from), box(t.to)])));
    for (const t of g) {
      const seen = new Set();
      // 兩縣市都有的路線，只用第一個
      t.lines = rows.flatMap((r, k) => {
        const l = direct(r, t.from, t.to, t.r, t.fromOnly, t.toOnly).filter((x) => !seen.has(x.route));
        l.forEach((x) => (x.city = CITIES[k]));
        l.forEach((x) => seen.add(x.route));
        return l;
      });
      // 附近有直達、但不停勾選車站的路線，提醒使用者
      if (t.fromOnly || t.toOnly)
        t.skipped = [...new Set(rows.flatMap((r) => direct(r, t.from, t.to)).map((l) => l.route))].filter((x) => !seen.has(x));
    }
  }
  const etas = await Promise.all(
    CITIES.map((c) => {
      const uids = [...new Set(trips.flatMap((t) => (t.lines || []).filter((l) => l.city === c).map((l) => l.uid)))].sort().slice(0, MAX_ROUTES);
      return uids.length ? getEta(c, uids, env) : [];
    })
  );
  const used = CITIES.filter((c) => trips.some((t) => (t.lines || []).some((l) => l.city === c)));
  const events = (await Promise.all(used.map(getEvents))).flat();
  const fleet = Object.assign({}, ...(await Promise.all(used.map((c) => getFleet(c, env)))));
  const eta = etas.flat(), updated = Math.min(Date.now(), ...etas.map((e) => e.fetchedAt || Infinity));
  return { results: trips.map((t) => (t.near ? { near: true, buses: [], routes: [], stops: [], updated } : { ...plan(t.lines, eta, updated, events, fleet), skipped: t.skipped || [], updated })) };
}

// 給 iPhone 小工具用的精簡版：GET /api/next?t=緯度,經度,緯度,經度,走路上限;…（只放站牌座標）
async function apiNext(url, env) {
  const trips = (url.searchParams.get("t") || "").split(";").slice(0, 3).map((x) => {
    const n = x.split(",").map(Number);
    return { from: { lat: n[0], lon: n[1] }, to: { lat: n[2], lon: n[3] }, r: n[4] };
  });
  const { results } = await apiPlan({ trips }, env);
  return {
    trips: results.map((p) => ({
      updated: p.updated,
      buses: p.buses.filter((b) => !b.alt && b.kind !== "turn").sort((a, b) => a.at - b.at).slice(0, 12).map((b) => ({
        route: b.route, at: b.at, kind: b.kind, board: b.board, walk: b.walk, arrive: b.at + b.ride * 1000, low: b.type ? b.type.low : null, ramp: b.type && (b.type.ramp || b.type.chair) ? 1 : 0,
      })),
    })),
  };
}

export function groupStops(rows) {
  const out = [];
  for (const s of rows) {
    const p = pos(s), n = name(s.StopName);
    if (!p) continue;
    const g = out.find((x) => x.name === n && meters(x, p) < 400);
    if (g) {
      g.lat += (p.lat - g.lat) / ++g.n;
      g.lon += (p.lon - g.lon) / g.n;
    } else out.push({ name: n, lat: p.lat, lon: p.lon, n: 1, addr: s.StopAddress || "" });
  }
  return out.sort((a, b) => a.name.length - b.name.length || b.n - a.n).slice(0, 20);
}

// 從文字或 Google Maps 網址找座標。place 的 !3d!4d 是地點本身，@ 只是畫面中心，所以排後面
export function coords(text) {
  let s = String(text);
  try { s = decodeURIComponent(s); } catch {}
  const N = "(-?\\d{1,3}\\.\\d{3,})";
  for (const re of [`!3d${N}!4d${N}`, `[?&](?:q|query|ll|destination)=(?:loc:)?${N},[\\s+]*${N}`, `/(?:search|place|dir)/${N},[\\s+]*${N}`, `@${N},${N}`, `^\\s*\\(?${N}\\s*[,，]\\s*${N}\\)?\\s*$`]) {
    const m = s.match(new RegExp(re));
    if (m) return { lat: +m[1], lon: +m[2] };
  }
  return null;
}
const MAP_HOSTS = ["maps.app.goo.gl", "goo.gl", "google.com", "www.google.com", "maps.google.com", "www.google.com.tw", "maps.google.com.tw"];
async function fromMapLink(text) {
  let url = text;
  for (let i = 0; i < 4; i++) {
    const c = coords(url);
    if (c) return c;
    let u;
    try { u = new URL(url); } catch { break; }
    if (u.protocol !== "https:" || !MAP_HOSTS.includes(u.hostname)) break; // 只連 Google 地圖
    const next = (await fetch(u, { redirect: "manual" })).headers.get("location");
    if (!next) break;
    url = new URL(next, u).href;
  }
  throw new UserError("這個連結讀不到位置。可以在 Google Maps 長按地圖放圖釘，複製座標貼上");
}

async function apiStops(body, env) {
  const raw = String(body.q || "").trim().slice(0, 3000);
  const link = raw.match(/https?:\/\/\S+/);
  const at = link ? await fromMapLink(link[0].replace(/^http:/, "https:")) : coords(raw);
  if (at) return { stops: [{ name: "地圖位置", ...point(at), addr: at.lat.toFixed(5) + ", " + at.lon.toFixed(5) }] };
  const q = String(body.q || "").trim().replace(/[^\p{L}\p{N}()（）.\-]/gu, "").slice(0, 20);
  if (q.length < 2) throw new UserError("請輸入至少兩個字");
  const findStops = async () => {
    for (const c of CITIES) {
      const stops = groupStops((await lookupAll([c], "Stop/City/", `contains(StopName/Zh_tw,'${q}')`, env, () => openStops(c, { q })))[0]).slice(0, 8);
      if (stops.length) return stops;
    }
    return [];
  };
  // 其中一邊失敗時，仍顯示另一邊的結果
  const [a, b] = await Promise.allSettled([findStops(), findPlaces(raw.slice(0, 60), env)]);
  if (a.status === "rejected" && !(b.value || []).length) throw a.reason;
  return { stops: a.value || [], places: b.value || [] };
}

// 地點搜尋：OpenStreetMap Nominatim，限大台北
// 網址和 User-Agent 由環境變數決定，留空就不用。規定見 NOTICE.md
let lastPlace = 0;
async function findPlaces(q, env) {
  if (!env.GEOCODER_URL || !env.GEOCODER_UA) return [];
  const url = env.GEOCODER_URL + "?" + new URLSearchParams({
    q, format: "jsonv2", limit: "6", countrycodes: "tw", "accept-language": "zh-TW", viewbox: "121.2,25.3,121.9,24.7", bounded: "1",
  });
  const store = globalThis.caches && globalThis.caches.default;
  const hit = store && (await store.match(url));
  let rows;
  if (hit) rows = await hit.json();
  else {
    // 每秒最多 1 次：排隊等前一次
    const at = Math.max(Date.now(), lastPlace + 1100);
    lastPlace = at;
    if (at - Date.now() > 4000) throw new Error("places busy");
    if (at > Date.now()) await new Promise((ok) => setTimeout(ok, at - Date.now()));
    const r = await fetch(url, { headers: { "user-agent": env.GEOCODER_UA }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error("places " + r.status);
    rows = await r.json();
    if (store) await store.put(url, new Response(JSON.stringify(rows), { headers: { "cache-control": "max-age=604800" } }));
  }
  return rows.map((x) => ({
    name: x.name || String(x.display_name).split(",")[0], lat: +x.lat, lon: +x.lon,
    addr: String(x.display_name).split(",").slice(1, 5).map((s) => s.trim()).join("・"),
  }));
}

// 某個位置附近的公車站，由近到遠。
// 已知另一端（other）時，只列有直達車的站，並附上會停的路線
async function apiNear(body, env) {
  const p = point(body);
  // 樹林、板橋、土城只查新北就夠，省查詢次數
  const cities = p.lon < 121.49 ? ["NewTaipei"] : CITIES;
  const best = new Map();
  const add = (s, route) => {
    const q = pos(s), n = name(s.StopName);
    if (!q) return;
    const d = meters(p, q);
    if (d > RADIUS) return;
    const x = best.get(n) || best.set(n, { name: n, lat: q.lat, lon: q.lon, d, routes: [] }).get(n);
    if (d < x.d) Object.assign(x, { d, lat: q.lat, lon: q.lon });
    if (route && !x.routes.includes(route)) x.routes.push(route);
  };
  if (body.other) {
    const o = point(body.other), only = names(body.other.only), board = body.kind !== "to";
    const [from, to] = board ? [p, o] : [o, p];
    const filter = near(from, "a") + " and " + near(to, "b");
    const rows = (await lookupAll(cities, "StopOfRoute/City/", filter, env, (c) => openShapes(c, [[box(from), box(to)]]))).flat();
    for (const r of rows) {
      const stops = r.Stops.slice().sort((a, b) => a.StopSequence - b.StopSequence);
      const ok = (s) => { const q = pos(s); return q && meters(q, o) <= RADIUS && (!only || only.includes(name(s.StopName))); };
      const at = stops.map(ok), first = at.indexOf(true), last = at.lastIndexOf(true);
      if (first < 0) continue;
      stops.forEach((s, k) => { if (board ? k < last : k > first) add(s, name(r.RouteName)); });
    }
  } else {
    const a = Math.round(p.lat * 1000) / 1000, o = Math.round(p.lon * 1000) / 1000, f = (n) => n.toFixed(3);
    const L = "StopPosition/PositionLat", O = "StopPosition/PositionLon";
    const filter = `${L} ge ${f(a - 0.006)} and ${L} le ${f(a + 0.006)} and ${O} ge ${f(o - 0.007)} and ${O} le ${f(o + 0.007)}`;
    for (const rows of await lookupAll(cities, "Stop/City/", filter, env, (c) => openStops(c, { at: box(p) }))) rows.forEach((s) => add(s));
  }
  return {
    direct: !!body.other,
    stops: [...best.values()].sort((x, y) => x.d - y.d).slice(0, 12).map(({ d, ...s }) => ({ ...s, m: Math.round(d), walk: walkMin(d) })),
  };
}

const MANIFEST = {
  name: "回家公車", short_name: "回家公車", lang: "zh-Hant", start_url: "/", scope: "/", display: "standalone",
  background_color: "#f4f5f2", theme_color: "#f4f5f2",
  icons: [{ src: "/icon-180.png", sizes: "180x180", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }],
};
const png = (b64) => new Response(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)), { headers: { "content-type": "image/png", "cache-control": "max-age=604800" } });
const FILES = {
  "/manifest.webmanifest": () => new Response(JSON.stringify(MANIFEST), { headers: { "content-type": "application/manifest+json" } }),
  "/icon-180.png": () => png(ICON180),
  "/icon-512.png": () => png(ICON512),
};

const ROUTES = { "/api/plan": apiPlan, "/api/stops": apiStops, "/api/near": apiNear };

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (FILES[path]) return FILES[path]();
    const h = ROUTES[path];
    const next = path === "/api/next" && req.method === "GET";
    if (!h && !next) return new Response(PAGE, { headers: { "content-type": "text/html;charset=utf-8" } });
    if (!next && req.method !== "POST") return new Response("POST only", { status: 405 });
    let body, status = 200;
    try {
      body = next ? await apiNext(new URL(req.url), env) : await h(await req.json(), env);
    } catch (e) {
      if (!(e instanceof UserError)) console.error(e);
      body = { error: e instanceof UserError ? e.message : "伺服器出錯，請稍後再試" };
      status = 502;
    }
    return Response.json(body, { status, headers: { "cache-control": "no-store" } });
  },
};
