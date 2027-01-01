import assert from "node:assert";
import w, { direct, plan, groupStops, coords } from "../worker.js";
const N = ["A", "B", "C", "D", "上車", "E", "下車", "遠處"];
const LAT = [25.1, 25.09, 25.08, 25.07, 25.06, 25.02, 25.001, 24.9];
const from = { lat: 25.06, lon: 121.4 }, to = { lat: 25, lon: 121.4 };
const shape = (names, lats, dir = 0, uid = "R", route = "847") => ({ RouteUID: uid, RouteName: { Zh_tw: route }, Direction: dir,
  Stops: names.map((n, i) => ({ StopUID: n, StopName: { Zh_tw: n }, StopSequence: i + 1, StopPosition: { PositionLat: lats[i], PositionLon: 121.4 } })) });
const etas = (sec, dir = 0) => N.map((n, i) => ({ RouteUID: "R", Direction: dir, StopUID: n, StopStatus: sec[i] == null ? 3 : 0, ...(sec[i] == null ? {} : { EstimateTime: sec[i] }) }));
const E1 = [300, 420, 60, 180, 300, 480, 900, 1000];
const go = (shapes, e) => plan(direct(shapes, from, to), e);
let out = go([shape(N, LAT)], etas(E1));
assert.deepEqual(out.buses.map((b) => [b.sec, b.kind]), [[300, "live"], [720, "est"]]); // 第二班由位置推算
assert.deepEqual([out.buses[0].board, out.buses[0].alight, out.buses[0].ride, out.buses[0].walk], ["上車", "下車", 600, 0]);
assert.deepEqual(out.stops, [{ board: "上車", route: "847", walk: 0, lat: 25.06, lon: 121.4 }]);
// 車輛配對：第一班在 B（剛離站）、第二班在 A；車種查車牌
const sl = direct([{ ...shape(N, LAT), SubRouteUID: "NWT55" }], from, to); sl[0].stops.forEach((x, i) => (x.StopUID = "NWT" + i));
const ev = (o) => ({ RouteID: "55", DutyStatus: "1", GoBack: "0", CarType: "0", Longitude: "121.4", ...o });
const ve = E1.map((t, i) => ({ RouteUID: "R", StopUID: "NWT" + i, StopStatus: 0, EstimateTime: t }));
let vb = plan(sl, ve, Date.now(), [ev({ BusID: "P2", Latitude: "25.1" }), ev({ BusID: "P1", Latitude: "25.088" }), ev({ BusID: "PX", Latitude: "25.001" }), ev({ BusID: "PB", Latitude: "25.085", GoBack: "1" })], { P1: { size: 2, low: 0, ramp: 0 } }).buses;
assert.deepEqual(vb.map((b) => b.bus && [b.bus.plate, b.bus.at, b.bus.left]), [["P1", "B", 3], ["P2", "A", 4]]); assert.equal(vb[0].bus.type.low, 0);
vb = plan(sl, ve, Date.now(), [ev({ BusID: "P1", Latitude: "25.088", GoBack: "1" })], { P1: { size: 1, low: 1 } }).buses; assert.deepEqual([vb[0].bus, vb[0].type.low], [undefined, 1]);
vb = plan(sl, ve, Date.now(), [ev({ BusID: "P1", Latitude: "25.088", GoBack: "1" }), ev({ BusID: "P2", Latitude: "20", GoBack: "1" })], { P1: { low: 1 }, P2: { low: 0 } }).buses; assert.equal(vb[0].type, undefined); // 車種混雜就不標
vb = plan(sl, ve, Date.now(), [ev({ BusID: "P1", Latitude: "25.088", GoBack: "1" }), ev({ BusID: "P2", Latitude: "20", GoBack: "1" })], { P1: { low: 1, ramp: 1 }, P2: { low: 1, ramp: 0 } }).buses; assert.deepEqual([vb[0].type.low, vb[0].type.ramp], [1, undefined]); // 不是每輛都有斜坡就不標輪椅
{ // 前面的站已「未發車」、中間有裁撤站：車在時間開始的那一站前
  const s5 = shape(["一", "二", "三", "四", "上車", "六", "下車"], [25.14, 25.12, 25.1, 25.08, 25.06, 25.03, 25]); s5.SubRouteUID = "NWT55";
  const e5 = ["一", "二", "三", "四", "上車", "六", "下車"].map((n, i) => ({ RouteUID: "R", StopUID: n, StopStatus: i < 2 ? 1 : i === 3 ? 4 : 0, ...(i >= 2 && i !== 3 ? { EstimateTime: 60 * i } : {}) }));
  const b = plan(direct([s5], from, to), e5, Date.now(), [{ BusID: "MID", RouteID: "55", GoBack: "0", DutyStatus: "1", CarType: "1", Latitude: "25.12", Longitude: "121.4" }], {}).buses[0];
  assert.deepEqual([b.bus.plate, b.bus.at, b.bus.left], ["MID", "二", 3]);
}
{ // 車還在對向：標「對向」並給路線
  const rev = { ...shape([...N].reverse(), [...LAT].reverse(), 1) }; rev.SubRouteUID = "NWT55"; rev.Stops = rev.Stops.map((s) => ({ ...s, StopUID: "R" + s.StopUID }));
  const ll = direct([{ ...shape(N, LAT), SubRouteUID: "NWT55" }, rev], from, to), sub = ll[0].sub.slice(3);
  assert.ok(ll[0].opp);
  const all = ll[0].stops.map((s, i) => ({ RouteUID: ll[0].uid, StopUID: s.StopUID, EstimateTime: 900 + i * 60, StopStatus: 0 }));
  const b = plan(ll, all, Date.now(), [{ BusID: "BK", RouteID: sub, GoBack: "1", DutyStatus: "1", CarType: "1", Latitude: "25.09", Longitude: "121.4" }], {}).buses[0];
  assert.deepEqual([b.bus.plate, b.bus.back], ["BK", true]); assert.ok(b.bus.path.length > b.bus.ride && b.bus.ride >= 2);
}
{ // 實際道路：同方向一段；還在對向時先接對向那條
  const rev = { ...shape([...N].reverse(), [...LAT].reverse(), 1), SubRouteUID: "NWT55", Road: "/b" }, fwd = { ...shape(N, LAT), SubRouteUID: "NWT55", Road: "/a" };
  const ll = direct([fwd, rev], from, to), rows = (sec) => N.map((n, i) => ({ RouteUID: "R", StopUID: n, StopStatus: 1, EstimateTime: sec + i * 60 }));
  const car = (lat, dir) => ({ BusID: "X", RouteID: "55", GoBack: dir, DutyStatus: "1", CarType: "1", Latitude: String(lat), Longitude: "121.4" });
  assert.deepEqual(plan(ll, rows(960), Date.now(), [car(25.1, "0")], {}).buses[0].bus.road, [["/a", 0, 4], ["/a", 4, 6]]);
  assert.deepEqual(plan(ll, rows(960), Date.now(), [car(25.09, "1")], {}).buses[0].bus.road, [["/b", 6, 7], ["/a", 0, 4], ["/a", 4, 6]]);
  const { lines, trace } = await import("../scripts/road.mjs");
  // 去回程合在一條的軌跡，也能各自切出正確的方向
  const both = lines("LINESTRING (121.5 25.0, 121.5 25.01, 121.52 25.01, 121.52 25.0, 121.5201 25.0, 121.5201 25.0101, 121.5 25.0101, 121.4999 25.0)"), go = [[25.001, 121.5002], [25.0098, 121.505], [25.0098, 121.515], [25.002, 121.5198]];
  const r = trace(both, go); let y = 0, x = 0; const pts = []; for (let i = 0; i < r.p.length; i += 2) pts.push([(y += r.p[i]) / 1e5, (x += r.p[i + 1]) / 1e5]);
  assert.deepEqual([pts[0], pts[r.s[1]], pts.at(-1), r.s], [[25.001, 121.5], [25.01, 121.505], [25.002, 121.52], [0, 2, 3, 5]]);
  assert.equal(trace(both, [[24, 121], [24.1, 121]]), null);
}
{ // 還沒發車：對向快到終點的車配給表定班次，再後面的車另外推算
  const rev = { ...shape([...N].reverse(), [...LAT].reverse(), 1), SubRouteUID: "NWT55" }; rev.Stops = rev.Stops.map((s) => ({ ...s, StopUID: "R" + s.StopUID }));
  const ll = direct([{ ...shape(N, LAT), SubRouteUID: "NWT55" }, rev], from, to);
  const rows = (sec) => N.map((n, i) => ({ RouteUID: "R", StopUID: n, StopStatus: 1, ...(sec ? { EstimateTime: sec + i * 60 } : {}) }));
  const car = (id, lat, dir = "1") => ({ BusID: id, RouteID: "55", GoBack: dir, DutyStatus: "1", CarType: "1", Latitude: String(lat), Longitude: "121.4" });
  const run = (sec, cars) => plan(ll, rows(sec), Date.now(), cars, {}).buses.map((b) => [b.kind, b.sec, b.bus && b.bus.plate, !!(b.bus && b.bus.back)]);
  // 表定 20 分後到；近的在 B（剩 1 站 + 停 5 分 + 4 站 = 600 秒），遠的在「下車」（剩 6 站 = 960 秒，比表定早，不知何時開，不猜）
  assert.deepEqual(run(960, [car("NEAR", 25.09), car("FAR", 25.001)]), [["sched", 1200, "NEAR", true]]);
  assert.deepEqual(run(60, [car("FAR", 25.001)]), [["sched", 300, undefined, false], ["turn", 900, "FAR", true]]);
  assert.deepEqual(run(0, [car("NEAR", 25.09)]), [["turn", 600, "NEAR", true]]);
  assert.deepEqual(run(960, [car("WAIT", 25.1, "0"), car("NEAR", 25.09)]), [["sched", 1200, "WAIT", false]]);
  assert.deepEqual(run(0, [car("WAIT", 25.1, "0")]), []);
  const b = plan(ll, rows(960), Date.now(), [car("NEAR", 25.09)], {}).buses[0];
  assert.deepEqual([b.type, b.maybe.low, b.bus.guess], [undefined, 1, true]);
}
const mixed = shape(N, LAT); mixed.Stops.reverse();
assert.equal(go([mixed], etas(E1)).buses.length, 2); // 站點順序打亂
assert.equal(go([shape([...N].reverse(), [...LAT].reverse(), 1)], etas(E1, 1)).routes.length, 0); // 反方向
assert.equal(go([shape(N, LAT), shape(N, LAT)], etas(E1)).buses.length, 2); // 附屬路線不重複
assert.equal(go([shape(N, LAT)], etas([])).routes[0].ended, true); assert.equal(go([shape(N, LAT)], etas([])).routes[0].off, false); // 末班已過
const nx = etas([]); nx[4].StopStatus = 1; nx[4].NextBusTime = new Date(Date.now() + 6e5).toISOString();
assert.equal(go([shape(N, LAT)], nx).buses[0].kind, "sched");
assert.equal(groupStops([...shape(N, LAT).Stops, ...shape(N, LAT).Stops]).length, 8);

// 假的靜態檔案：rows 是 worker 內部格式的路線
const { cars, pack, shapes, places } = await import("../scripts/build-data.mjs");
const { forget } = await import("../worker.js");
const store = (files) => { forget(); return { fetch: async (r) => { const k = decodeURIComponent(new URL(r.url).pathname.slice(1)); return k in files ? new Response(files[k]) : new Response("", { status: 404 }); } }; };
const assets = (rows, city = "NewTaipei") => {
  const list = rows.map((x) => ({ u: x.RouteUID, s: x.SubRouteUID, d: x.Direction, n: x.RouteName.Zh_tw, t: x.Stops.map((s) => [s.StopUID, s.StopName.Zh_tw, s.StopPosition.PositionLat, s.StopPosition.PositionLon]) }));
  return store(Object.fromEntries(Object.entries(pack(list, list.flatMap((x) => x.t.map((s) => s.slice(1))))).map(([k, v]) => [city + "/" + k, v])));
};
const call = async (path, body, env) => (await w.fetch(new Request("http://x" + path, { method: "POST", body: JSON.stringify(body) }), env)).json();
assert.match((await call("/api/plan", {}, {})).error, /沒有行程/);
// 即時檔案：編號是路線資料去掉前三碼
const { gzipSync } = await import("node:zlib");
const S3 = (i) => "NWT" + (100 + i), shp = { ...shape(N, LAT), RouteUID: "NWT847" }; shp.Stops.forEach((x, i) => (x.StopUID = S3(i)));
const file = (f) => gzipSync(JSON.stringify({ BusInfo: [{ RouteID: 1, StopID: 104, EstimateTime: "9", GoBack: "0" }, ...N.map((_, i) => ({ RouteID: 847, StopID: 100 + i, ...f(i) }))] }));
const normal = file((i) => ({ EstimateTime: String(E1[i]), GoBack: "0" }));
const env = { GEOCODER_URL: "https://nominatim.example/search", GEOCODER_UA: "test/1", ASSETS: assets([shp]) };
let gz = null, gzAt = Date.now(), urls = [];
globalThis.fetch = async (u) => { u = String(u); urls.push(u); return u.includes("GetEstimateTime") && gz ? new Response(gz, { headers: { "last-modified": new Date(gzAt).toUTCString() } }) : new Response("", { status: 500 }); };
assert.match((await call("/api/plan", { trips: [{ from, to }, { from: to, to: from }] }, env)).error, /連不上/); assert.equal(urls.filter((u) => u.includes("Estimate")).length, 2); // 失敗會再試一次
gz = normal; urls = [];
let j = await call("/api/plan", { trips: [{ from, to }, { from: to, to: from }] }, env);
assert.equal(j.results[0].buses.length, 2); assert.equal(j.results[1].routes.length, 0); assert.deepEqual(j.lost, []);
const asked = () => urls.filter((u) => u.includes("Estimate")).length;
assert.equal(asked(), 1); await call("/api/plan", { trips: [{ from, to }, { from: to, to: from }] }, env); assert.equal(asked(), 1); // 連按不多查
assert.ok(urls.every((u) => u.includes("tcgbusfs")));
assert.equal((await call("/api/plan", { trips: [{ from, to: from }] }, env)).results[0].near, true);
const lite = await (await w.fetch(new Request("https://t.test/api/next?t=" + [from.lat, from.lon, to.lat, to.lon, 0].join(",")), env)).json(); // 小工具用
assert.ok(lite.trips[0].buses.length > 0 && lite.trips[0].buses.every((b, i, l) => b.at > 0 && b.arrive > b.at && (!i || b.at >= l[i - 1].at)));
assert.equal((await w.fetch(new Request("https://t.test/api/next?t=x"), env)).status, 502);
assert.match((await call("/api/plan", { trips: [{ from: { lat: 1, lon: 1 }, to }] }, env)).error, /位置/);
urls = []; assert.deepEqual((await call("/api/stops", { q: "上'車" }, env)).stops.map((x) => x.name), ["上車"]); assert.ok(!urls.some((u) => u.includes("/Stop"))); // 引號會被濾掉
assert.deepEqual(coords("https://www.google.com/maps/place/X/@25.1,121.1,17z/data=!3d25.0138!4d121.4624"), { lat: 25.0138, lon: 121.4624 });
for (const t of ["25.0138, 121.4624", "https://maps.google.com/?q=25.0138,121.4624", "https://www.google.com/maps/search/25.0138,+121.4624"]) assert.deepEqual(coords(t), { lat: 25.0138, lon: 121.4624 }, t);
assert.equal(coords("板橋車站"), null);
const old = globalThis.fetch; let hit = 0;
globalThis.fetch = async () => (hit++, new Response(null, { status: 302, headers: { location: "https://www.google.com/maps?q=25.0138,121.4624" } }));
assert.equal((await call("/api/stops", { q: "看這裡 https://maps.app.goo.gl/abc" }, env)).stops[0].lat, 25.0138);
hit = 0; assert.match((await call("/api/stops", { q: "https://evil.example/x" }, env)).error, /讀不到/); assert.equal(hit, 0); // 不連其他網站
globalThis.fetch = async (u) => { u = String(u); if (u.includes("nominatim")) return Response.json([{ name: "某公園", lat: "25.0", lon: "121.4", display_name: "某公園, 某路, 某區" }]); return old(u); };
j = await call("/api/stops", { q: "某公園" }, env); assert.equal(j.places[0].name, "某公園"); assert.equal(j.stops.length, 0);
j = await call("/api/near", { lat: 25.0, lon: 121.4 }, env); assert.deepEqual(j.stops.map((x) => x.name), ["下車"]);
const two = shape(["上車", "下車B"], [25.06, 25.002], 0, "NWT596", "596"); two.Stops.forEach((x, i) => (x.StopUID = "NWT" + (200 + i)));
env.ASSETS = assets([shp, two]);
j = await call("/api/near", { lat: 25.0601, lon: 121.4, kind: "from", other: { lat: 25.0005, lon: 121.4 } }, env); assert.deepEqual(j.stops.map((x) => [x.name, x.routes]), [["上車", ["847", "596"]]]);
j = await call("/api/near", { lat: 25.0005, lon: 121.4, kind: "to", other: { lat: 25.0601, lon: 121.4 } }, env); assert.deepEqual(j.stops.map((x) => [x.name, x.routes]), [["下車", ["847"]], ["下車B", ["596"]]]);
j = (await call("/api/plan", { trips: [{ from: { lat: 25.0602, lon: 121.4 }, to: { lat: 25.0005, lon: 121.4, only: ["下車"] } }] }, env)).results[0];
assert.deepEqual([j.routes.map((r) => r.route), j.skipped], [["847"], ["596"]]); // 不停勾選站的路線要提醒
globalThis.fetch = old; env.ASSETS = assets([shp]);
// 用快取時，到站時刻不能跟著往後延
const real = Date.now; const T = Math.floor(real() / 1000) * 1000 + 1e6; gzAt = T; Date.now = () => T;
const a1 = (await call("/api/plan", { trips: [{ from, to }] }, env)).results[0]; Date.now = () => T + 20000;
const a2 = (await call("/api/plan", { trips: [{ from, to }] }, env)).results[0]; Date.now = real;
assert.equal(a1.buses[0].at, a2.buses[0].at); assert.equal(a2.updated, T);
// 未發車、末班駛離；太舊的檔案不用
{
  const real = Date.now; let skip = 2e6; Date.now = () => real() + skip;
  const q = async (f) => { skip += 11000; gzAt = Date.now(); gz = file(f); return (await call("/api/plan", { trips: [{ from, to }] }, env)).results[0]; };
  assert.deepEqual((await q((i) => ({ EstimateTime: String(E1[i]), GoBack: "0" }))).buses.map((b) => [b.sec, b.kind]), [[300, "live"], [720, "est"]]);
  assert.equal((await q((i) => ({ EstimateTime: i === 4 ? "600" : "-1", GoBack: "2" }))).buses[0].kind, "sched");
  assert.equal((await q(() => ({ EstimateTime: "-4", GoBack: "2" }))).routes[0].off, true);
  skip += 400000; assert.match((await call("/api/plan", { trips: [{ from, to }] }, env)).error, /連不上/);
  Date.now = real;
}
const ic = await w.fetch(new Request("http://x/icon-180.png"), {}); assert.equal(ic.headers.get("content-type"), "image/png"); assert.ok((await ic.arrayBuffer()).byteLength > 300);
// 從原始公開檔案到查詢結果
{
  const st = (id, r, n, q, lat, g) => `{"Id":${id},"routeId":${r},"nameZh":"${n}","nameEn":"A \\"x\\"","seqNo":${q},"pgp":${q ? '"0"' : "null"},"longitude":"121.5","latitude":"${lat}","goBack":"${g}","address":"a"}`;
  const rt = (id, n, p) => `{"Id":${id},"NId":"01","providerId":1,"providerName":"甲","nameZh":"${n}","nameEn":"${n}","aliasName":"","pathAttributeId":${p},"pathAttributeName":"${n}x"}`;
  const pd = (p, s, q) => `{"id":9,"pathAttributeId":${p},"stopId":${s},"sequenceNo":${q},"type":"0"}`;
  const files = {
    GetStop: [st(1, 70, "起", 0, 25.3, 0), st(2, 70, "中", 1, 25.31, 0), st(3, 70, "迄", 2, 25.35, 0), st(4, 70, "迄", 3, 25.35, 1), st(5, 70, "起", 4, 25.3, 1), st(6, 71, "起", 0, 25.3, 0)],
    GetRoute: [rt(70, "測1", 700), rt(70, "測1", 701), rt(71, "測2", 710)],
    GetPathDetail: [pd(700, 1, 0), pd(700, 2, 1), pd(700, 3, 2), pd(700, 4, 3), pd(700, 5, 4), pd(701, 1, 0), pd(701, 3, 1), pd(710, 6, 0)],
    GetBusData: ['{"BusID":"Z-1","CarType":"1","RouteID":700,"GoBack":"0","DutyStatus":"0","Latitude":"25.3","Longitude":"121.5"}'],
    GetEstimateTime: ['{"RouteID":70,"StopID":1,"EstimateTime":300,"GoBack":"0"}', '{"RouteID":70,"StopID":2,"EstimateTime":400,"GoBack":"0"}', '{"RouteID":70,"StopID":3,"EstimateTime":900,"GoBack":"0"}'],
  };
  globalThis.fetch = async (u) => {
    u = String(u);
    if (u.includes("GetBusSeatEvent")) { const at = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 19).replace("T", " "); return new Response(gzipSync(JSON.stringify({ BusInfo: [{ BusID: "Z-1", RemainingNum: 23, Level: 1, DataTime: at }, { BusID: "Z-2", RemainingNum: 5, Level: 0, DataTime: "2020-01-01 00:00:00" }] }))); }
    const f = Object.keys(files).find((x) => u.includes("ntpcbus/" + x));
    return f ? new Response(gzipSync(`{"BusInfo":[${files[f].join(",")}]}`), { headers: { "last-modified": new Date().toUTCString() } }) : new Response("", { status: 404 });
  };
  // 部署腳本：原始檔 → 小檔案 → 查詢
  const raw = Object.fromEntries([["stops", "GetStop"], ["routes", "GetRoute"], ["paths", "GetPathDetail"]].map(([k, f]) => [k, JSON.parse("[" + files[f].join(",") + "]")]));
  const rows = shapes(raw, "NWT"), packed = pack(rows, places(raw));
  assert.deepEqual(rows.map((x) => [x.u, x.s, x.d, x.n, x.t.map((s) => s[1]).join("")]), [["NWT70", "NWT700", 0, "測1", "起中迄"], ["NWT70", "NWT700", 1, "測1", "迄起"], ["NWT70", "NWT701", 0, "測1", "起迄"], ["NWT71", "NWT710", 0, "測2", "起"]]);
  // 車種：標籤或屬性寫法都讀得到
  const list = cars('<A><Vehicle><PlateNumb>Z-1</PlateNumb><VehicleClass>2</VehicleClass><IsLowFloor>1</IsLowFloor><HasLiftOrRamp>1</HasLiftOrRamp></Vehicle><Vehicle PlateNumb="Z-2" VehicleClass="1" IsLowFloor="0" HasLiftOrRamp="0" /></A>');
  assert.deepEqual(list, ["Z-1\t211", "Z-2\t100"]);
  const e = { ASSETS: store({ ...Object.fromEntries(Object.entries(packed).map(([k, v]) => ["NewTaipei/" + k, v])), "NewTaipei/cars.txt": list.join("\n") + "\n" }) };
  const A = { lat: 25.3, lon: 121.5 }, B = { lat: 25.35, lon: 121.5 };
  assert.equal((await call("/api/near", { lat: 25.3, lon: 121.485 }, e)).stops.length, 0);
  assert.deepEqual((await call("/api/near", { lat: 25.3, lon: 121.4945 }, e)).stops.map((x) => x.name), ["起"]); // 跨格子也找得到
  assert.deepEqual((await call("/api/near", { ...A, kind: "from", other: B }, e)).stops.map((x) => [x.name, x.routes]), [["起", ["測1"]]]);
  const r = (await call("/api/plan", { trips: [{ from: A, to: B }] }, e)).results[0];
  assert.deepEqual([r.buses.length, r.buses[0].route, r.buses[0].board, r.buses[0].alight, r.buses[0].type], [1, "測1", "起", "迄", { size: 2, low: 1, ramp: 1 }]);
  assert.equal(r.routes.length, 1); // 測2 不到下車站
  assert.deepEqual(r.buses[0].seat, { num: 23, level: 1 }); // 車上人數
  assert.equal((await call("/api/stops", { q: "中中" }, e)).stops.length, 0);
  assert.match((await call("/api/stops", { q: "迄迄" }, { ASSETS: (forget(), { fetch: async () => new Response("", { status: 500 }) }) })).error, /出錯/);
}
{ // 六條行程、每個檔案都要讀時，仍低於免費版每次 50 個的上限
  const many = Array.from({ length: 60 }, (_, k) => shape(N, LAT, 0, "NWT" + (3000 + k), "路" + k)), box = {};
  for (const c of ["NewTaipei", "Taipei"]) Object.assign(box, Object.fromEntries(Object.entries(pack(many.map((x) => ({ u: x.RouteUID, s: "", d: 0, n: x.RouteName.Zh_tw, t: x.Stops.map((s) => ["NWT1", s.StopName.Zh_tw, s.StopPosition.PositionLat, s.StopPosition.PositionLon]) })), [])).map(([k, v]) => [c + "/" + k, v])));
  const e = { ASSETS: store(box) }, real = e.ASSETS.fetch; let n = 0;
  e.ASSETS.fetch = (r) => (n++, real(r)); const f = globalThis.fetch; globalThis.fetch = async () => (n++, new Response("", { status: 500 }));
  await call("/api/plan", { trips: Array.from({ length: 6 }, () => ({ from, to })) }, e); globalThis.fetch = f;
  assert.ok(n > 15 && n <= 30, "讀取次數 " + n);
}
console.log("all ok");
