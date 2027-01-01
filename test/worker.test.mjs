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
assert.deepEqual(out.stops, [{ board: "上車", route: "847", walk: 0 }]);
// 車輛配對：第一班在 B（剛離站）、第二班在 A；車種查車牌
const sl = direct([{ ...shape(N, LAT), SubRouteUID: "NWT55" }], from, to); sl[0].stops.forEach((x, i) => (x.StopUID = "NWT" + i));
const ev = (o) => ({ RouteID: "55", DutyStatus: "1", GoBack: "0", CarType: "0", Longitude: "121.4", ...o });
const ve = E1.map((t, i) => ({ RouteUID: "R", StopUID: "NWT" + i, StopStatus: 0, EstimateTime: t }));
let vb = plan(sl, ve, Date.now(), [ev({ BusID: "P2", Latitude: "25.1" }), ev({ BusID: "P1", Latitude: "25.088" }), ev({ BusID: "PX", Latitude: "25.001" }), ev({ BusID: "PB", Latitude: "25.085", GoBack: "1" })], { P1: { size: 2, low: 0, ramp: 0 } }).buses;
assert.deepEqual(vb.map((b) => b.bus && [b.bus.plate, b.bus.at, b.bus.left]), [["P1", "B", 3], ["P2", "A", 4]]); assert.equal(vb[0].bus.type.low, 0);
vb = plan(sl, ve, Date.now(), [ev({ BusID: "P1", Latitude: "25.088", GoBack: "1" })], { P1: { size: 1, low: 1 } }).buses; assert.deepEqual([vb[0].bus, vb[0].type.low], [undefined, 1]);
vb = plan(sl, ve, Date.now(), [ev({ BusID: "P1", Latitude: "25.088", GoBack: "1" }), ev({ BusID: "P2", Latitude: "20", GoBack: "1" })], { P1: { low: 1 }, P2: { low: 0 } }).buses; assert.equal(vb[0].type, undefined); // 車種混雜就不標
vb = plan(sl, ve, Date.now(), [ev({ BusID: "P1", Latitude: "25.088", GoBack: "1" }), ev({ BusID: "P2", Latitude: "20", GoBack: "1" })], { P1: { low: 1, ramp: 1 }, P2: { low: 1, ramp: 0 } }).buses; assert.deepEqual([vb[0].type.low, vb[0].type.ramp], [1, undefined]); // 不是每輛都有斜坡就不標輪椅
const mixed = shape(N, LAT); mixed.Stops.reverse();
assert.equal(go([mixed], etas(E1)).buses.length, 2); // 站點順序打亂
assert.equal(go([shape([...N].reverse(), [...LAT].reverse(), 1)], etas(E1, 1)).routes.length, 0); // 反方向
assert.equal(go([shape(N, LAT), shape(N, LAT)], etas(E1)).buses.length, 2); // 附屬路線不重複
assert.equal(go([shape(N, LAT)], etas([])).routes[0].ended, true); assert.equal(go([shape(N, LAT)], etas([])).routes[0].off, false); // 末班已過
const nx = etas([]); nx[4].StopStatus = 1; nx[4].NextBusTime = new Date(Date.now() + 6e5).toISOString();
assert.equal(go([shape(N, LAT)], nx).buses[0].kind, "sched");
assert.equal(groupStops([...shape(N, LAT).Stops, ...shape(N, LAT).Stops]).length, 8);

const call = async (path, body, env) => (await w.fetch(new Request("http://x" + path, { method: "POST", body: JSON.stringify(body) }), env)).json();
assert.match((await call("/api/plan", {}, {})).error, /TDX_CLIENT_ID、TDX_CLIENT_SECRET/);
const env = { TDX_CLIENT_ID: "a", TDX_CLIENT_SECRET: "b", GEOCODER_URL: "https://nominatim.example/search", GEOCODER_UA: "test/1" };
let gz = null, gzAt = Date.now(), urls = [], status = 429;
globalThis.fetch = async (u) => { u = decodeURIComponent(String(u)); if (u.includes("GetBusData")) return new Response("", { status: 500 }); if (u.includes("tcgbusfs")) return gz ? new Response(gz, { headers: { "last-modified": new Date(gzAt).toUTCString() } }) : new Response("", { status: 500 }); if (u.includes("Vehicle/City")) return Response.json([{ PlateNumb: "P1", VehicleClass: 1, IsLowFloor: 1, HasLiftOrRamp: 1 }]); if (u.includes("token")) return Response.json({ access_token: "t", expires_in: 86400 }); urls.push(u);
  if (status !== 200) return new Response("", { status }); if (u.includes("StopOfRoute")) return Response.json([shape(N, LAT)]); if (u.includes("/Stop/")) return Response.json(shape(N, LAT).Stops); return Response.json(etas(E1)); };
assert.match((await call("/api/plan", { trips: [{ from, to }, { from: to, to: from }] }, env)).error, /頻繁/);
status = 200; urls = [];
let j = await call("/api/plan", { trips: [{ from, to }, { from: to, to: from }] }, env);
assert.equal(j.results[0].buses.length, 2); assert.equal(j.results[1].routes.length, 0); assert.equal(urls.length, 3); // 兩條行程：兩縣市站點表 + 一次到站
await call("/api/plan", { trips: [{ from, to }, { from: to, to: from }] }, env); assert.equal(urls.length, 3); // 連按不多查
await call("/api/plan", { trips: [{ from: to, to: from }, { from, to }] }, env); assert.equal(urls.length, 3); // 換順序也不多查
assert.equal((await call("/api/plan", { trips: [{ from, to: from }] }, env)).results[0].near, true);
const lite = await (await w.fetch(new Request("https://t.test/api/next?t=" + [from.lat, from.lon, to.lat, to.lon, 0].join(",")), env)).json(); // 小工具用
assert.ok(lite.trips[0].buses.length > 0 && lite.trips[0].buses.every((b, i, l) => b.at > 0 && b.arrive > b.at && (!i || b.at >= l[i - 1].at)));
assert.equal((await w.fetch(new Request("https://t.test/api/next?t=x"), env)).status, 502);
assert.match((await call("/api/plan", { trips: [{ from: { lat: 1, lon: 1 }, to }] }, env)).error, /位置/);
urls = []; await call("/api/stops", { q: "測試'街 or" }, env); assert.ok(urls.some((u) => u.includes("'測試街or'"))); // 引號會被濾掉
assert.deepEqual(coords("https://www.google.com/maps/place/X/@25.1,121.1,17z/data=!3d25.0138!4d121.4624"), { lat: 25.0138, lon: 121.4624 });
for (const t of ["25.0138, 121.4624", "https://maps.google.com/?q=25.0138,121.4624", "https://www.google.com/maps/search/25.0138,+121.4624"]) assert.deepEqual(coords(t), { lat: 25.0138, lon: 121.4624 }, t);
assert.equal(coords("板橋車站"), null);
const old = globalThis.fetch; let hit = 0;
globalThis.fetch = async () => (hit++, new Response(null, { status: 302, headers: { location: "https://www.google.com/maps?q=25.0138,121.4624" } }));
assert.equal((await call("/api/stops", { q: "看這裡 https://maps.app.goo.gl/abc" }, env)).stops[0].lat, 25.0138);
hit = 0; assert.match((await call("/api/stops", { q: "https://evil.example/x" }, env)).error, /讀不到/); assert.equal(hit, 0); // 不連其他網站
globalThis.fetch = async (u) => { u = String(u); if (u.includes("nominatim")) return Response.json([{ name: "某公園", lat: "25.0", lon: "121.4", display_name: "某公園, 某路, 某區" }]); if (u.includes("/Stop/")) return Response.json(shape(N, LAT).Stops); return old(u); };
j = await call("/api/stops", { q: "某公園" }, env); assert.equal(j.places[0].name, "某公園"); assert.equal(j.stops.length, 8);
j = await call("/api/near", { lat: 25.0, lon: 121.4 }, env); assert.deepEqual(j.stops.map((x) => x.name), ["下車"]);
globalThis.fetch = async (u) => String(u).includes("StopOfRoute") ? Response.json([shape(N, LAT), shape(["上車", "下車B"], [25.06, 25.002], 0, "R2", "596")]) : String(u).includes("Estimated") ? Response.json(etas(E1)) : old(u);
j = await call("/api/near", { lat: 25.0601, lon: 121.4, kind: "from", other: { lat: 25.0005, lon: 121.4 } }, env); assert.deepEqual(j.stops.map((x) => [x.name, x.routes]), [["上車", ["847", "596"]]]);
j = await call("/api/near", { lat: 25.0005, lon: 121.4, kind: "to", other: { lat: 25.0601, lon: 121.4 } }, env); assert.deepEqual(j.stops.map((x) => [x.name, x.routes]), [["下車", ["847"]], ["下車B", ["596"]]]);
j = (await call("/api/plan", { trips: [{ from: { lat: 25.0602, lon: 121.4 }, to: { lat: 25.0005, lon: 121.4, only: ["下車"] } }] }, env)).results[0];
assert.deepEqual([j.routes.map((r) => r.route), j.skipped], [["847"], ["596"]]); // 不停勾選站的路線要提醒
globalThis.fetch = old;
// 用快取時，到站時刻不能跟著往後延
const real = Date.now; const T = real() + 1e6; Date.now = () => T;
const a1 = (await call("/api/plan", { trips: [{ from, to }] }, env)).results[0]; Date.now = () => T + 20000;
const a2 = (await call("/api/plan", { trips: [{ from, to }] }, env)).results[0]; Date.now = real;
assert.equal(a1.buses[0].at, a2.buses[0].at); assert.equal(a2.updated, T);
// 免金鑰資料：編號、狀態、未發車；太舊時改用 TDX
const { gzipSync } = await import("node:zlib");
const S3 = (i) => "NWT" + (100 + i), shp = { ...shape(N, LAT), RouteUID: "NWT847" }; shp.Stops.forEach((x, i) => (x.StopUID = S3(i)));
const base = globalThis.fetch; globalThis.fetch = async (u) => String(u).includes("StopOfRoute/City/NewTaipei") ? Response.json([shp]) : String(u).includes("StopOfRoute") ? Response.json([]) : base(u);
const file = (f) => gzipSync(JSON.stringify({ BusInfo: [{ RouteID: 1, StopID: 104, EstimateTime: "9", GoBack: "0" }, ...N.map((_, i) => ({ RouteID: 847, StopID: 100 + i, ...f(i) }))] }));
const q = (d) => call("/api/plan", { trips: [{ from: { lat: 25.06 + d, lon: 121.4 }, to }] }, env).then((x) => x.results[0]);
gz = file((i) => ({ EstimateTime: String(E1[i]), GoBack: "0" })); urls = [];
j = await q(0.0011); assert.deepEqual(j.buses.map((b) => [b.sec, b.kind]), [[300, "live"], [720, "est"]]); assert.ok(!urls.some((u) => u.includes("Estimated")));
await new Promise((r) => { const real = Date.now; Date.now = () => real() + 11000; gz = file((i) => ({ EstimateTime: i === 4 ? "600" : "-1", GoBack: "2" })); q(0.0011).then((x) => { assert.equal(x.buses[0].kind, "sched"); Date.now = () => real() + 22000; gz = file(() => ({ EstimateTime: "-4", GoBack: "2" })); return q(0.0011); }).then((x) => { assert.equal(x.routes[0].off, true); Date.now = () => real() + 400000; urls = []; return q(0.0011); }).then(() => { assert.ok(urls.some((u) => u.includes("Estimated"))); Date.now = real; r(); }); });
const ic = await w.fetch(new Request("http://x/icon-180.png"), {}); assert.equal(ic.headers.get("content-type"), "image/png"); assert.ok((await ic.arrayBuffer()).byteLength > 300);
console.log("all ok");
