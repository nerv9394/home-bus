// 部署時下載雙北公車的公開檔案，整理成小檔案放進 data/，和網站一起上傳。
// Worker 查新地點時只讀附近的幾個，不用當場翻全市資料。
import { mkdirSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";
import { bucket, tile } from "../grid.js";

const SRC = { NewTaipei: ["ntpcbus", "NWT"], Taipei: ["blobbus", "TPE"] };

// 原始檔 → 每條附屬路線、每個方向一筆；站牌照站序排好
export function shapes(raw, uid) {
  const stops = new Map(raw.stops.map((s) => [String(s.Id), s])), subs = new Map(), out = new Map();
  for (const r of raw.routes) subs.set(String(r.pathAttributeId), r);
  for (const p of raw.paths) {
    const s = stops.get(String(p.stopId)), r = subs.get(String(p.pathAttributeId));
    if (!s || !r || String(s.routeId) !== String(r.Id) || !(+s.latitude > 0)) continue;
    const key = p.pathAttributeId + "|" + s.goBack;
    if (!out.has(key)) out.set(key, { u: uid + r.Id, s: uid + p.pathAttributeId, d: +s.goBack, n: r.nameZh, t: [] });
    out.get(key).t.push([uid + s.Id, s.nameZh, +s.latitude, +s.longitude, +p.sequenceNo]);
  }
  for (const x of out.values()) x.t = x.t.sort((a, b) => a[4] - b[4]).map((s) => s.slice(0, 4));
  return [...out.values()];
}
// 所有站牌：同名、同位置的只留一筆
export const places = (raw) => [...new Map(raw.stops.filter((s) => +s.latitude > 0).map((s) => [s.nameZh + (+s.latitude).toFixed(4) + (+s.longitude).toFixed(4), [s.nameZh, +s.latitude, +s.longitude]])).values()];

// 整理成檔案：grid.txt（每格經過的路線）、r/編號（路線站序）、stops.txt（全部站牌）
// Cloudflare 免費版每次查詢最多讀 50 個檔案，所以檔案不能分太細
export function pack(rows, spots) {
  const grid = new Map(), routes = new Map(), files = {};
  for (const x of rows) {
    if (!routes.has(x.u)) routes.set(x.u, []);
    routes.get(x.u).push(x);
    for (const s of x.t) {
      const k = tile(s[2], s[3]);
      (grid.get(k) || grid.set(k, new Set()).get(k)).add(x.u);
    }
  }
  files["grid.txt"] = [...grid].map(([k, r]) => k + "\t" + [...r].join(",")).join("\n") + "\n";
  const b = {};
  for (const [u, x] of routes) (b[bucket(u)] ||= []).push(u + "\t" + JSON.stringify(x));
  for (const [k, l] of Object.entries(b)) files[`r/${k}.txt`] = l.join("\n") + "\n";
  files["stops.txt"] = spots.map((s) => s.join("\t")).join("\n") + "\n";
  return files;
}

// 車輛基本資料（XML）→ 每行「車牌 大小・低地板・升降設備」
export function cars(xml) {
  const out = [];
  for (const m of xml.matchAll(/<Vehicle\b([^>]*?)(?:\/>|>([\s\S]*?)<\/Vehicle>)/g)) {
    const text = m[1] + (m[2] || ""), f = (k) => (text.match(new RegExp(`\\b${k}(?:="|>)([^"<]*)`)) || [])[1];
    const plate = f("PlateNumb"), bit = (k) => (/^(1|true)$/i.test(f(k) || "") ? 1 : 0);
    if (plate) out.push(`${plate.trim()}\t${/^[123]$/.test(f("VehicleClass")) ? f("VehicleClass") : 1}${bit("IsLowFloor")}${bit("HasLiftOrRamp")}`);
  }
  return out;
}

async function get(dir, file, raw) {
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(`https://tcgbusfs.blob.core.windows.net/${dir}/${file}.gz`, { signal: AbortSignal.timeout(60000) });
      if (!r.ok) throw new Error("HTTP " + r.status);
      let b = Buffer.from(await r.arrayBuffer());
      if (b[0] === 0x1f && b[1] === 0x8b) b = gunzipSync(b);
      const text = b.toString("utf8").replace(/^\uFEFF/, "");
      return raw ? text : JSON.parse(text).BusInfo;
    } catch (e) {
      if (n === 4) throw new Error(`${dir}/${file} 下載失敗：${e.message}`);
      await new Promise((ok) => setTimeout(ok, n * 3000));
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const meta = { at: new Date().toISOString() };
  for (const [city, [dir, uid]] of Object.entries(SRC)) {
    const [stops, routes, paths] = [await get(dir, "GetStop"), await get(dir, "GetRoute"), await get(dir, "GetPathDetail")];
    const raw = { stops, routes, paths }, rows = shapes(raw, uid), spots = places(raw);
    // 資料明顯不完整就中止部署，網站會繼續用上一版
    if (rows.length < 300 || spots.length < 3000) throw new Error(`${city} 資料不完整：${rows.length} 條、${spots.length} 站`);
    const files = pack(rows, spots), size = Object.values(files).reduce((a, x) => a + x.length, 0);
    mkdirSync(`data/${city}/r`, { recursive: true });
    for (const [k, v] of Object.entries(files)) writeFileSync(`data/${city}/${k}`, v);
    // 車種拿不到不影響班次，照樣部署
    const list = cars(await get(dir, "GetBusVehicleList", true).catch((e) => (console.warn(e.message), "")));
    writeFileSync(`data/${city}/cars.txt`, list.join("\n") + "\n");
    // 暫時：看擁擠度資料
    {
      const c = (l, f) => l.reduce((o, x) => { const k = f(x); o[k] = (o[k] || 0) + 1; return o; }, {}), info = {};
      for (const n of ["BusSeatEvent", "GetBusSeatEvent", "GetBusShape"]) {
        const r = await fetch(`https://tcgbusfs.blob.core.windows.net/${dir}/${n}.gz`);
        info[n] = [r.status, r.headers.get("last-modified"), r.headers.get("content-length")];
      }
      try {
        const t = await get(dir, "BusSeatEvent"), age = (x) => (Date.now() - Date.parse(x.DataTime.replace(" ", "T") + "+08:00")) / 60000;
        const live = await get(dir, "GetBusData"), run = new Set(live.filter((v) => v.DutyStatus !== "2").map((v) => v.BusID)), fresh = t.filter((x) => age(x) < 15);
        Object.assign(info, { n: t.length, first: t[0], ages: c(t, (x) => { const a = age(x); return a < 5 ? "<5" : a < 15 ? "<15" : a < 60 ? "<60" : a < 1440 ? "<1d" : "old"; }), level: c(fresh, (x) => x.Level), num: c(fresh, (x) => x.Level + ":" + Math.floor(x.RemainingNum / 5) * 5), running: run.size, match: fresh.filter((x) => run.has(x.BusID)).length, makers: c(fresh, (x) => x.ProviderID) });
      } catch (e) { info.err = e.message; }
      try { const s = await get(dir, "GetBusShape", true); info.shape = s.slice(0, 500); } catch (e) { info.err2 = e.message; }
      meta["seat" + city] = info;
    }
    meta[city] = { lines: rows.length, stops: spots.length, cars: list.length, files: Object.keys(files).length, chars: size };
  }
  writeFileSync("data/meta.json", JSON.stringify(meta));
  console.log("公車路線資料", JSON.stringify(meta));
}
