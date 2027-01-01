export const PAGE = `<!DOCTYPE html>
<html lang="zh-Hant"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="robots" content="noindex">
<meta name="apple-mobile-web-app-title" content="回家公車">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="theme-color" content="#f4f5f2" media="(prefers-color-scheme:light)">
<meta name="theme-color" content="#121714" media="(prefers-color-scheme:dark)">
<link rel="apple-touch-icon" href="/icon-180.png">
<link rel="manifest" href="/manifest.webmanifest">
<title>回家公車</title>
<style>
:root{color-scheme:light dark;--bg:#f4f5f2;--fg:#17211b;--sub:#5d6a62;--line:#d9ded9;--go:#0b6b43;--ongo:#fff;--card:#fff;--warn:#8a4b00}
@media(prefers-color-scheme:dark){:root{--bg:#121714;--fg:#eaf0ec;--sub:#9fada5;--line:#2c3630;--go:#5fd19b;--ongo:#0d1a13;--card:#1a211d;--warn:#f0b26a}}
*{box-sizing:border-box}[hidden]{display:none!important}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.45 system-ui,"PingFang TC","Noto Sans TC",sans-serif}
main{max-width:520px;margin:auto;padding:calc(8px + env(safe-area-inset-top)) 16px calc(96px + env(safe-area-inset-bottom))}
.sub{color:var(--sub);font-size:14px}.note{color:var(--warn);font-size:14px;margin:8px 0}
button,input,select{font:inherit;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:10px;min-height:44px;padding:0 14px}
button.on,button.main{background:var(--go);border-color:var(--go);color:var(--ongo);font-weight:600}
:focus-visible{outline:2px solid var(--go);outline-offset:2px}
.tabs{position:sticky;top:0;z-index:5;display:flex;gap:8px;margin:calc(-8px - env(safe-area-inset-top)) -16px 8px;padding:calc(8px + env(safe-area-inset-top)) 16px 8px;background:var(--bg);border-bottom:1px solid var(--line)}
.pickt{position:relative;flex:1;min-width:0}.pickt select{width:100%;height:48px;padding:0 38px 0 14px;font-weight:700;font-size:17px;text-overflow:ellipsis;-webkit-appearance:none;appearance:none}
.pickt svg{position:absolute;right:13px;top:15px;width:18px;height:18px;pointer-events:none;color:var(--sub)}
.ic{flex:none;width:48px;height:48px;padding:0;display:grid;place-items:center}.ic svg{width:22px;height:22px}.tabs svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.top{background:var(--card);border-radius:14px;padding:16px;margin:12px 0}
.top b{display:block;font-size:32px;line-height:1.25;color:var(--go)}
.row{display:flex;align-items:center;gap:10px;margin:12px 0}.row .grow{flex:1;min-width:0}
.head{margin:2px 0 8px}.head button{flex:none;white-space:nowrap}.grow{flex:1;min-width:0}.route{font-weight:700;line-height:1.35;text-wrap:balance}
#opts{background:var(--card);border-radius:14px;margin:10px 0 4px;padding:0 16px}
#opts summary{min-height:48px;display:flex;align-items:center;gap:8px;cursor:pointer;list-style:none;color:var(--sub);font-size:15px}
#opts summary::-webkit-details-marker{display:none}#opts summary:after{content:"調整";margin-left:auto;color:var(--go);font-weight:600;white-space:nowrap}#opts[open] summary:after{content:"收起"}
#opts button,#opts select,#opts input{background:var(--bg)}#opts button.on{background:var(--go)}#opts[open]{padding-bottom:8px}
.chips .stopped{color:var(--sub)}.wide{grid-column:1/-1}.sub.right{align-self:start;font-variant-numeric:tabular-nums}
.car{display:flex;align-items:center;gap:8px;font-size:14px;margin:4px 0;color:var(--warn)}.car.low{color:var(--go)}.car svg{flex:none}.car .body{fill:currentColor;fill-opacity:.14;stroke:currentColor;stroke-width:2}.car .win{fill:currentColor;opacity:.45}.car .door{fill:var(--card);stroke:currentColor;stroke-width:1.8}.car .step,.car .tire{fill:currentColor}.car .road{stroke:currentColor;stroke-width:1;opacity:.35}.car span{font-weight:600}
.more{min-height:36px;padding:0 12px;font-size:14px;color:var(--sub);justify-self:end}.panel{background:var(--card);border-radius:12px;padding:12px 14px;margin-top:6px}.panel .mini{height:270px;margin-bottom:8px}.panel .full{width:100%;min-height:40px;margin-bottom:8px}.panel{scroll-margin-bottom:110px}
.ways{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 12px}.ways button{padding:6px 4px;line-height:1.3}.ways b{display:block;font-size:18px}.ways button:disabled{opacity:.4}
#mapdlg{width:100vw;max-width:none;height:100dvh;max-height:none;margin:0;padding:0;border-radius:0;overflow:hidden}#mapdlg[open]{display:flex;flex-direction:column}
.mapwrap{position:relative;flex:1;min-height:0;isolation:isolate}#map{position:absolute;inset:0}.cross{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:44px;line-height:1;color:#c0142b;z-index:900;pointer-events:none}
.mapbar{padding:12px 16px calc(12px + env(safe-area-inset-bottom));background:var(--bg)}.mapbar .row{margin:8px 0 0}.mapbar button{min-height:54px;font-size:18px}
.mini{height:320px;border-radius:12px;border:1px solid var(--line);margin:10px 0;isolation:isolate}
.num{background:#fff;color:#0b6b43;border:2px solid #0b6b43;border-radius:50%;font:700 13px/22px system-ui;text-align:center}.num.on{background:#0b6b43;color:#fff}.here{background:#c0142b;border:2px solid #fff;border-radius:50%}
dialog{width:min(420px,calc(100vw - 32px));max-height:85vh;overflow:auto;border:0;border-radius:16px;padding:20px;background:var(--card);color:var(--fg)}dialog::backdrop{background:rgba(0,0,0,.5)}dialog button{background:var(--bg)}dialog button.main{background:var(--go)}dialog ol{list-style:decimal;padding-left:22px}dialog li{margin:6px 0}
#at{width:auto;min-width:104px;text-align:center}
#waynote:empty{display:none}#waynote{margin:-6px 0 12px}#opts .row .sub{display:block}#down,#swap{min-width:58px;text-align:center}#swaprow[hidden]{display:none}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.chips button{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chips button[aria-pressed=false]{opacity:.5;text-decoration:line-through}
ol{list-style:none;margin:0;padding:0}
.bus{display:grid;grid-template-columns:1fr auto;gap:2px 12px;padding:12px 0}.bus.miss{opacity:.45}.bus.sched .t{color:var(--sub);font-weight:500}.notyet{display:inline-block;margin-left:10px;padding:2px 9px;border:1.5px dashed var(--warn);border-radius:99px;color:var(--warn);font-size:14px;font-weight:700;line-height:1.4;vertical-align:middle;white-space:nowrap}
.r,.t{font-size:20px;font-weight:700}.t{text-align:right;font-variant-numeric:tabular-nums}.right{text-align:right}
.gap{display:flex;align-items:center;gap:10px;color:var(--sub);font-size:13px}
.gap:before,.gap:after{content:"";height:1px;background:var(--line);flex:1}
.bar{position:fixed;left:0;right:0;bottom:0;padding:12px 16px calc(12px + env(safe-area-inset-bottom));background:var(--bg);border-top:1px solid var(--line)}
.bar div{display:flex;gap:10px;max-width:488px;margin:auto}.bar button{flex:1;min-height:50px;font-size:17px}
h2{font-size:20px;margin:4px 0 12px}h3{font-size:16px;margin:20px 0 8px}input{width:100%}
.stop{border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin:8px 0;background:var(--card)}.stop.best{border:2px solid var(--go)}
.stop.hit{background:var(--line)}#smap .mini{height:min(56vh,420px)}#smapx{width:100%}.hrow{display:flex;align-items:center;justify-content:space-between;margin-top:20px}.hrow h3{margin:0}.mapopen{display:flex;align-items:center;gap:8px}.nm{display:flex;align-items:center;gap:8px;min-width:0}.pin{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;flex:none}.pin svg{display:block;fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.sub .pin{width:20px;height:20px}.sub .pin svg{width:13px;height:13px}.num.pinned{background:none;border:0}.pinned .pin{width:28px;height:28px;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4)}.cap{position:absolute;top:28px;left:50%;transform:translateX(-50%);padding:0 6px;border-radius:6px;background:rgba(255,255,255,.92);color:#17211b;font:600 12px/18px system-ui;white-space:nowrap}
.stop .n{display:flex;justify-content:space-between;gap:10px;font-weight:700}.stop .n>span:nth-child(2){color:var(--go);white-space:nowrap}
#ends section>button{margin:0 8px 0 0}
.hits .main{text-align:center;margin-top:10px}
.car.guess{opacity:.6}.seat{display:flex;align-items:center;gap:8px;font-size:14px;margin:2px 0;color:var(--go)}.seat svg{flex:none;fill:currentColor}.seat.s1{color:var(--warn)}.seat.s2{color:#c0142b}@media (prefers-color-scheme:dark){.seat.s2{color:#ff8a8a}}
.wc{display:grid;place-items:center;width:26px;height:26px;border-radius:7px;background:#1f5fbf;color:#fff}.wc path{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.wc .f{fill:currentColor}
#empty{display:none}#view.empty #empty{display:block;margin-top:32px}#empty h2{margin:0 0 8px}#view.empty>:not(#tabs):not(#empty):not(.about){display:none}.ic:disabled,#trip:disabled{opacity:.45}
.about{margin-top:24px;color:var(--sub);font-size:13px}.about summary{padding:12px 0;cursor:pointer}.about p{margin:0 0 8px}.about a{color:inherit}
.tick{display:block;width:100%;text-align:left;margin:8px 0;padding:8px 14px}dialog .tick{background:var(--bg)}.tick.pick{border:2px solid var(--go)}
#opts .row:has(#at){flex-wrap:wrap}#opts :has(>#at)>#atlabel{flex:1 0 100%}
.hits .pick{border:2px solid var(--go)}
.hits button{display:block;width:100%;text-align:left;margin:6px 0;padding:8px 14px}
</style></head><body>
<main id="view">
<div class="tabs" id="tabs"><div class="pickt"><select id="trip" aria-label="選行程"></select><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></div>
<button class="ic" id="edit" aria-label="編輯這條行程"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/></svg></button>
<button class="ic" id="addt" aria-label="新增行程"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
<button class="ic" id="sharebtn" aria-label="分享行程"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg></button></div>
<section id="empty"><h2>還沒有行程</h2><p>設定上車和下車的地點，就會列出可以搭的直達公車，還有每班車相差多久。</p>
<div class="row"><button class="main grow" id="first">新增行程</button></div><div class="row"><button class="grow" id="paste">貼上家人分享的連結</button></div></section>
<div class="head"><div class="grow"><div class="route" id="rt"></div><div class="sub" id="upd"></div></div></div>
<div class="sub" id="info" role="status"></div>
<div class="note" id="note" role="status"></div>
<div class="top" id="top" hidden></div>
<details id="opts"><summary id="optsum"></summary>
<div class="row"><label class="grow" for="mode">我現在</label><select id="mode"></select></div>
<div id="where" hidden></div>
<div id="wayrow"><div class="sub" id="waylabel">怎麼去站牌（估計）</div><div class="ways" id="way" role="group" aria-labelledby="waylabel"></div><div class="sub" id="waynote"></div></div>
<div class="row"><span class="grow">預備時間<span class="sub" id="downnote"></span></span><button id="dless" aria-label="預備少一分鐘">−</button><b id="down" aria-live="polite"></b><button id="dmore" aria-label="預備多一分鐘">＋</button></div>
<div class="row" id="swaprow"><span class="grow">轉車時間<span class="sub">捷運下車走到站牌</span></span><button id="sless" aria-label="轉車少一分鐘">−</button><b id="swap" aria-live="polite"></b><button id="smore" aria-label="轉車多一分鐘">＋</button></div>
<div class="row"><span class="grow">一起走<span class="sub">走路時間變 1.5 倍</span></span><button id="kid">小朋友</button><button id="old">長者</button></div>
<div class="row"><label class="grow" for="at" id="atlabel"></label>
<button id="minus" aria-label="早一分鐘">−</button><input id="at" type="time"><button id="plus" aria-label="晚一分鐘">＋</button></div>
<div class="sub">要看的路線（按一下關閉或打開）</div>
<div class="chips" id="chips"></div>
</details>
<ol id="list"></ol>
<section id="stops"></section>
<div class="bar"><div><button id="loc">更新位置</button><button class="main" id="go">更新班次</button></div></div>
<details class="about"><summary>資料來源與免責</summary>
<p>非官方個人專案。到站時間、擁擠程度和無障礙資訊只供參考，可能有誤；需要輪椅服務請先向客運公司確認。</p>
<p>公車動態：臺北市公共運輸處、新北市政府交通局，依<a href="https://data.gov.tw/license" target="_blank" rel="noopener">政府資料開放授權條款</a>使用。地圖：內政部國土測繪中心。地點搜尋：© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> 貢獻者。地圖程式：Leaflet。</p><p id="fresh"></p></details>
</main>
<main id="form" hidden>
<h2 id="ftitle"></h2>
<label for="fname">名稱</label><input id="fname" maxlength="12" placeholder="例如：回家、上班">
<div id="ends"></div>
<div class="note" id="fnote" role="status"></div>
<div class="row"><button class="main grow" id="save">儲存</button><button id="cancel">取消</button></div>
<button id="del">刪除這條行程</button>
</main>
<dialog id="mapdlg" aria-label="在地圖上選位置"><div class="mapwrap"><div id="map"></div><div class="cross" aria-hidden="true">＋</div></div>
<div class="mapbar"><div class="sub" id="maperr" role="status"></div><div class="sub">拖動地圖，讓紅色十字對準位置</div>
<div class="row"><button id="mapno">取消</button><button class="main grow" id="mapuse">用這個位置</button></div></div></dialog>
<dialog id="share" aria-labelledby="sharet"><h2 id="sharet"></h2><div id="shareb"></div></dialog>
<dialog id="smap" aria-labelledby="smapt"><h2 id="smapt">附近的上車站</h2><div id="smapb"></div><button class="main" id="smapx" type="button">關閉</button></dialog>
<dialog id="perm" aria-labelledby="permt">
<h2 id="permt">請開啟定位</h2>
<p>開啟後才能自動找最近的上車點。先按「再試一次」，有跳出詢問就選<strong>允許</strong>。</p>
<div id="permhow"></div>
<div class="row"><button class="main grow" id="permgo">再試一次</button></div>
<div class="row"><button class="grow" id="permno">先不用，自己輸入位置</button></div>
</dialog>
<script>
var KEY='home-bus-v2',S=null;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!Array.isArray(S.trips))S={cur:0,trips:[],v:3}; // 沒有預設行程，由使用者自己新增
var data=null,cache={},err='',warn='',busy=false,info='',locSeq=0,seq=0,draft=null,editing=-1;
function $(i){return document.getElementById(i)}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function store(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function trip(){return S.trips[S.cur]||S.trips[S.cur=0]}
function none(){return !S.trips.length}
function hm(t){var d=new Date(t);return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
function mins(ms){return Math.round(ms/60000)}
var KIND={live:'即時',est:'依車輛位置推算',sched:'表定時間，可能會變',turn:'由對向的車推算，假設在頭站停 5 分鐘'};
function soon(b){return b.kind==='sched'||b.kind==='turn'}
function notYet(b,box){if(soon(b))box.appendChild(el('span','notyet','未發車'));return box}
function wait(b){var m=Math.floor((b.at-Date.now())/60000);return m<1?(soon(b)?'表定已到':'即將進站'):(b.kind==='turn'?'約 ':'')+m+' 分鐘'}
function post(path,body,again){
  return fetch(path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})
   .then(function(r){
     // 免費主機偶爾超過運算上限（503，不是 JSON）。已做完的部分有存起來，再試就能接著做
     if(r.status===503&&(again||0)<3)return new Promise(function(ok){setTimeout(ok,700)}).then(function(){return post(path,body,(again||0)+1)});
     return r.json().catch(function(){throw new Error('伺服器忙線中，請稍後再試')})
   },function(){throw new Error('連不上網路')})
   .then(function(j){if(j.error)throw new Error(j.error);return j});
}
// 定位被拒時的說明。網頁不能自己重開被拒絕的權限，只能重新詢問或教使用者去設定
var booting=true;
function askPerm(e,state){
  var skip=false;try{skip=localStorage.getItem('home-bus-noperm')==='1'}catch(x){}
  if($('share').open)return; // 正在看分享內容時不打斷
  if(booting&&skip)return; // 按過「先不用」，開啟網頁時就不再跳
  var ua=navigator.userAgent,ios=/iPhone|iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),chrome=/CriOS/.test(ua),safari=ios&&/Version\\/.*Safari/.test(ua),app=chrome?'Chrome':'Safari 網站 Safari Websites';
  var sys=['打開 iPhone 的「設定 Settings」→「隱私權與安全性 Privacy & Security」→「定位服務 Location Services」，確認最上面已開啟。','同一頁往下找「'+app+'」，選「使用 App 期間 While Using」，並打開「準確位置 Precise Location」。'];
  var site='按網址列左邊的圖示 →「網站設定」→「位置」，選「允許」。',steps,why='沒有跳出詢問的話，請到設定打開：';
  if(ios&&!chrome&&!safari){why='你可能是在其他 App 裡打開這個網頁，那裡常常拿不到定位。';steps=['按分享或選單，選「在 Safari 中打開」。','跳出詢問時選「允許」。']}
  else if(ios&&state==='granted'){why='這個網站已經允許，是 iPhone 的系統設定擋住了：';steps=sys.concat('回到這裡，會自動再試一次。')}
  else if(ios)steps=sys.concat(chrome?[]:[site],'回到這裡，會自動再試一次。');
  else if(/Android/.test(ua))steps=['確認手機的「定位」已開啟。','按網址列左邊的圖示 →「權限」→「位置」，選「允許」。','重新整理這個網頁。'];
  else steps=['按網址列左邊的圖示，把「位置」改成「允許」。','重新整理這個網頁。'];
  var H=$('permhow');H.textContent='';H.appendChild(el('p','sub',why));
  var o=el('ol');steps.forEach(function(x){o.appendChild(el('li','',x))});H.appendChild(o);
  H.appendChild(el('p','sub','診斷：'+(state||'未知')+'／'+e.code+'／'+(e.message||'無訊息')));
  if(!$('perm').open)$('perm').showModal();
}
function ask(high){return new Promise(function(ok,no){navigator.geolocation.getCurrentPosition(ok,no,{enableHighAccuracy:high,timeout:12000,maximumAge:high?0:30000})})}
function locate(){
  if(!navigator.geolocation)return Promise.reject(new Error('這個瀏覽器不支援定位'));
  return ask(true).catch(function(){
    // iPhone 有時第一次會誤報，稍等再用較寬鬆的方式試一次
    return new Promise(function(r){setTimeout(r,600)}).then(function(){return ask(false)});
  }).then(function(p){
    if($('perm').open)$('perm').close();
    return {lat:p.coords.latitude,lon:p.coords.longitude,acc:Math.round(p.coords.accuracy),speed:p.coords.speed||0};
  },function(e){
    var er=new Error(e.code===1?'沒有定位權限':'暫時定位不到');er.denied=e.code===1;
    if(!er.denied)throw er;
    var q=navigator.permissions&&navigator.permissions.query?navigator.permissions.query({name:'geolocation'}).then(function(s){return s.state},function(){return ''}):Promise.resolve('');
    return q.then(function(st){askPerm(e,st);throw er});
  });
}
function dist(a,b){var y=(a.lat-b.lat)*111320,x=(a.lon-b.lon)*111320*Math.cos(a.lat*Math.PI/180);return Math.sqrt(x*x+y*y)}
// 板南線：站名、緯度、經度、到下一站約幾分鐘（含停站，估計值）
var BL=[['頂埔',24.9602,121.4205,3],['永寧',24.9668,121.4362,2.5],['土城',24.9731,121.4443,2.5],['海山',24.9853,121.4488,3],['亞東醫院',24.9985,121.4525,2.5],['府中',25.0084,121.4592,2],['板橋',25.0138,121.4624,2],['新埔',25.023,121.4681,2],['江子翠',25.03,121.4724,4],['龍山寺',25.0353,121.5002,2.5],['西門',25.0421,121.5083,2.5],['台北車站',25.0462,121.517,2],['善導寺',25.0448,121.5233,2],['忠孝新生',25.0423,121.5329,2.5],['忠孝復興',25.0416,121.5438,1.5],['忠孝敦化',25.0415,121.5511,1.5],['國父紀念館',25.0413,121.5578,1.5],['市政府',25.0411,121.5652,2],['永春',25.0408,121.5762,2],['後山埤',25.045,121.5825,2.5],['昆陽',25.0505,121.593,2.5],['南港',25.0521,121.6068,2.5],['南港展覽館',25.0553,121.6177,0]]
 .map(function(x){return {name:x[0],lat:x[1],lon:x[2],next:x[3]}});
var EXIT=3,PLATFORM=4; // 出站走到站牌；進站加等車
var mode='auto',manual=false,P=null,arrive=null; // arrive：{at,how} 預計到上車站的時間
// 走路快慢：和小朋友或長者一起走就乘倍數（兩個都選取較慢的）；每部手機各自記住
var SLOW={kid:1.5,old:1.5};
function pace(){var s=S.slow||{};return Math.max(1,s.kid?SLOW.kid:1,s.old?SLOW.old:1)}
function wk(m){return m?Math.max(1,Math.round(m*pace())):0}
// 從起點走到站牌；開車是直接開到站牌，不用再走
function leg(m){return arrive&&!arrive.mine&&arrive.how==='car'?0:wk(m)}
function footMin(m){return m*1.3/75*pace()}
// 預備時間：每條行程各自設定；走路、捷運、開車都算，已在捷運上或站牌就不算
function downMin(t){return !t.down||mode!=='auto'||(arrive&&arrive.mine)?0:t.down}
// 轉車時間：捷運下車走到站牌，每條行程各自設定
function swapMin(to){var t=S.trips.filter(function(x){return x.from===to})[0];return t&&t.swap!=null?t.swap:EXIT}
function station(p,max){var b=-1,d=max;BL.forEach(function(s,i){var m=dist(p,s);if(m<=d){d=m;b=i}});return b}
function ride(a,b){var t=0;for(var i=Math.min(a,b);i<Math.max(a,b);i++)t+=BL[i].next;return t}
var way='auto',auto=true; // auto：由定位決定用哪條行程
var WAY={walk:'走路',mrt:'捷運',car:'開車'};
// 從現在的位置到某個上車點，各種方式約幾分鐘
function ways(to){
  var onTrain=mode!=='auto'&&mode!=='here',o=onTrain?BL[mode]:P,w={};
  if(!o)return w;
  var m=dist(o,to),end=station(to,500),st=onTrain?+mode:station(o,1000);
  w.walk=footMin(m)<1?0:footMin(m)+(onTrain?swapMin(to):0);
  if(end>=0&&st>=0&&(onTrain||st!==end))w.mrt=(onTrain||o.speed>6?0:footMin(dist(o,BL[st]))+PLATFORM)+ride(st,end)+swapMin(to);
  w.car=m*1.4/330+2; // 市區約時速 20 公里，加上下車；直接開到站牌
  return w;
}
function lead(to,by){
  if(mode==='here')return {min:0,how:''};
  var w=ways(to),onTrain=mode!=='auto';
  if(by==null||by==='auto'||w[by]==null)by=w.mrt!=null&&(onTrain||w.walk==null||w.mrt<w.walk)?'mrt':onTrain&&by==null?null:w.walk!=null?'walk':null;
  return by?{min:w[by],how:by}:null;
}
// GPS 不行時，用站名、座標或 Google Maps 連結指定位置
function askWhere(){
  var W=$('where');W.textContent='';W.hidden=false;$('mode').value='manual';$('opts').open=true;
  W.appendChild(finder('我的位置',function(s){P={lat:s.lat,lon:s.lon,acc:0,speed:0};mode='auto';manual=true;W.hidden=true;$('opts').open=false;info='';choose();setArrive();load(P)}));
}
function choose(){
  auto=true;way='auto';
  if(mode==='here')return;
  var best=-1,d=Infinity;
  S.trips.forEach(function(t,i){var l=t.from&&lead(t.from);if(!l)return;if(l.min<d-0.01||(Math.abs(l.min-d)<=0.01&&i===S.cur)){d=l.min;best=i}});
  if(d>60&&P&&mode==='auto'){var n=S.trips[S.cur].from?S.trips.findIndex(function(t){return !t.from}):S.cur;if(n>=0)best=n}
  if(best>=0&&best!==S.cur){S.cur=best;data=cache[best]||null;store()}
}
// 估計到站時間；使用者改過就以使用者的為準，直到位置、行程或方式改變
function setArrive(){if(none())return;var t=trip(),l=t.from&&lead(t.from,way);arrive={at:Date.now()+(l?l.min:0)*60000,how:l?l.how:'',min:l?Math.round(l.min):0,known:!!l}}
function shift(at){arrive={at:Math.max(at,Date.now()),how:'',min:0,mine:true};draw()}
function nearest(){
  if(none())return draw();
  auto=true;way='auto';mode='auto';manual=false;$('mode').value='auto';$('where').hidden=true;
  // 先顯示目前行程的班次，不用等定位；定位到了再決定要不要換行程
  var me=++locSeq;info='定位中…';setArrive();
  if(trip().from){if(!fresh())load();else draw()}else{busy=true;draw()}
  locate().then(function(p){
    if(me!==locSeq)return;
    P=p;info='';choose();setArrive();
    if(fresh()){show();if(p.acc>250){warn='定位誤差約 '+p.acc+' 公尺，到站時間可能不準';draw()}}else load(p);
  },function(e){
    if(me!==locSeq)return;
    info='';P=null;setArrive();askWhere();
    var m=e.message+'。可以在下面輸入位置，或選剛過的捷運站';
    if(trip().from&&(busy||fresh())){warn=m;draw()}else load(null,m);
  });
}
function load(here,why){
  if(none())return draw();
  var cur=S.cur,t=trip(),me=++seq;busy=true;err='';warn='';draw();
  (t.from?Promise.resolve(null):here?Promise.resolve(here):why?Promise.reject(new Error(why)):locate()).then(function(p){
    var acc=(p||here||{}).acc;
    if(me===seq){if(why)warn=why;else if(here&&acc>250)warn='定位誤差約 '+acc+' 公尺，上車站可能不準'}
    var ids=[cur];S.trips.forEach(function(x,i){if(i!==cur&&x.from&&ids.length<6)ids.push(i)});
    return post('/api/plan',{trips:ids.map(function(i){var x=S.trips[i],f=x.from||p;return {from:{lat:f.lat,lon:f.lon,only:f.only},to:{lat:x.to.lat,lon:x.to.lon,only:x.to.only},r:x.r,here:!x.from}})})
     .then(function(j){if(me===seq){cache={};ids.forEach(function(i,k){cache[i]=j.results[k];cache[i].got=Date.now()});data=cache[S.cur]||null;if((j.lost||[]).length)warn=j.lost.join('、')+'的到站時間暫時拿不到，下面只有其他路線'}});
  }).catch(function(e){if(me===seq)err=e.message})
  .then(function(){if(me===seq){busy=false;draw()}});
}
function pick(i){locSeq++;auto=false;way='auto';S.cur=i;info='';store();setArrive();show()}
// 一次更新會拿到所有行程；10 秒內的資料直接用，不再查詢
var FRESH=10000;
function fresh(){var c=cache[S.cur];return trip().from&&c&&Date.now()-c.got<FRESH}
function show(){data=cache[S.cur]||null;if(data&&Date.now()-data.got<FRESH){seq++;busy=false;err=warn='';draw()}else load()}
function home(b){return b.at+b.ride*1000+wk(b.walk2)*60000}
var tripSig='';
function drawTrips(){
  var T=$('trip'),opts=[['auto',none()?'還沒有行程':'自動'+(auto?'・'+trip().name:'')]].concat(S.trips.map(function(x,i){return [String(i),x.name]})),sig=JSON.stringify(opts);
  // 沒變就不重建，免得選單開著時被關掉
  if(sig!==tripSig){tripSig=sig;T.textContent='';opts.forEach(function(o){var x=el('option','',o[1]);x.value=o[0];T.appendChild(x)})}
  var v=auto?'auto':String(S.cur);if(T.value!==v)T.value=v;
}
$('trip').onchange=function(){if(this.value==='auto')nearest();else pick(+this.value)};
$('addt').onclick=$('first').onclick=function(){openForm(-1)};
$('paste').onclick=function(){openShare()};
$('sharebtn').onclick=function(){openShare()};
function draw(){
  drawTrips();$('view').classList.toggle('empty',none());$('trip').disabled=$('edit').disabled=none();
  if(none())return;
  var t=trip();
  drawArrive(t);$('go').textContent=busy?'更新中…':'更新班次';$('go').disabled=$('loc').disabled=busy;
  $('rt').textContent=(t.from?t.from.name:'現在位置')+' → '+t.to.name;$('upd').textContent=data?hm(data.updated)+' 更新':'';
  $('note').textContent=err?err+(data?'（下面是舊資料）':''):warn;$('info').textContent=info;
  var top=$('top'),L=$('list'),C=$('chips');top.textContent='';L.textContent='';C.textContent='';top.hidden=!data;$('stops').textContent='';
  if(!data)return;
  data.routes.forEach(function(r){
    var on=t.off.indexOf(r.route)<0,b=el('button','',r.route+(r.off?' 今日停駛':''));if(r.off)b.className='stopped';b.setAttribute('aria-pressed',on);
    b.onclick=function(){if(on)t.off.push(r.route);else t.off.splice(t.off.indexOf(r.route),1);store();draw()};C.appendChild(b);
  });
  var now=Date.now(),bs=data.buses.filter(function(b){return b.at>now-30000&&t.off.indexOf(b.route)<0});
  var down=downMin(t),base=shown(),later=arrive&&arrive.at>now+60000;
  function can(b){return b.at>=base+leg(b.walk)*60000}
  var ok=bs.filter(can).sort(function(a,b){return home(a)-home(b)||a.walk-b.walk}),f=ok[0];
  // 算到建議的那一站；沒有趕得上的車就算最近的一站
  var goal=f||(data.stops||[]).slice().sort(function(a,b){return a.walk-b.walk})[0];
  bestWalk=goal?goal.walk:0;bestStop=goal?goal.board:'';drawWays(t);
  if(f){
    top.appendChild(el('div','sub',later?'你到站後，最快的一班':down?'現在開始準備，最快的一班':'最快到的一班'));
    top.appendChild(notYet(f,el('b','',f.route+'　'+wait(f))));
    top.appendChild(el('div','',(down&&!later?'預備 '+down+' 分鐘，':'')+(leg(f.walk)?'走 '+leg(f.walk)+' 分鐘到':'')+f.board+'，'+hm(f.at)+' 上車'+(later?'，到站後約等 '+Math.max(0,mins(f.at-base-leg(f.walk)*60000))+' 分鐘':'')));
    top.appendChild(el('div','','到'+f.alight+'下車，約 '+hm(home(f))+' 到達'));
    if(f.seat)top.appendChild(seatTag(f.seat));
    if(f.type)top.appendChild(carTag(f.type));
    var n=bs.filter(function(b){return !b.alt&&can(b)&&b.at>=f.at&&!(b.route===f.route&&Math.abs(home(b)-home(f))<60000)})[0];
    if(n)top.appendChild(el('div','sub',mins(n.at-f.at)<1?'差不多同時還有 '+n.route:'錯過的話，再等 '+mins(n.at-f.at)+' 分鐘有 '+n.route));
  }else{
    var on=data.routes.filter(function(r){return t.off.indexOf(r.route)<0});
    top.appendChild(el('div','',data.near?'你已經在目的地附近了':!data.routes.length?(data.skipped&&data.skipped.length?'你選的車站之間沒有直達車':'附近沒有直達公車'):!on.length?'路線都被你關掉了，按路線號碼可以打開':
      on.every(function(r){return r.ended})?'今天的末班車已過':'目前查不到趕得上的車'+(arrive&&arrive.at>now+900000?'，快到站時再更新一次':'')));
  }
  drawStops(t,bs,ok,can);
  if(data.skipped&&data.skipped.length)L.appendChild(el('li','sub','附近還有直達車，但不停你選的車站：'+data.skipped.join('、')));
  bs=bs.filter(function(b){return !b.alt});
  bs.forEach(function(b,i){
    if(i)L.appendChild(el('li','gap',mins(b.at-bs[i-1].at)<1?'幾乎同時':'相差 '+mins(b.at-bs[i-1].at)+' 分鐘'));
    var li=el('li','bus'+(can(b)?'':' miss')+(soon(b)?' sched':'')),same=bs.slice(i+1).filter(function(x){return x.route===b.route})[0];
    li.appendChild(notYet(b,el('div','r',b.route)));li.appendChild(el('div','t',wait(b)));
    var bd=el('div','sub'+(many()?' nm':''));if(many())bd.appendChild(glyph('stop',hue(b.board)));bd.appendChild(el('span','',b.board+(leg(b.walk)?'（走 '+leg(b.walk)+' 分鐘）':'')+' → '+b.alight));li.appendChild(bd);li.appendChild(el('div','sub right',hm(b.at)));
    // 沒有真實人數時（新北市管的公車），只用跟前一班的間隔推測
    var g=i?(b.at-bs[i-1].at)/60000:null,c=b.seat||g==null||bs[i-1].board!==b.board?'':g<=3?'推測較空':g>=20?'推測較多人':'';
    li.appendChild(el('div','sub wide',[KIND[b.kind],same?'下一班 '+b.route+' 隔 '+mins(same.at-b.at)+' 分鐘':'',c].filter(Boolean).join('・')));
    if(b.seat)li.appendChild(seatTag(b.seat));
    if(b.type)li.appendChild(carTag(b.type));
    else if(b.maybe)li.appendChild(carTag(b.maybe,'多半'));
    if(b.bus){
      var id=b.route+b.bus.plate,more=el('button','more',openBus===id?'收起':'車在哪');more.setAttribute('aria-expanded',openBus===id);
      if(!b.type&&!b.maybe)li.appendChild(el('span'));
      more.onclick=function(){openBus=openBus===id?'':id;panel=null;wholeWay=false;draw();
        var q=openBus&&document.querySelector('.panel');if(q)q.scrollIntoView({block:'center',behavior:'smooth'})};li.appendChild(more);
      if(openBus===id)li.appendChild(busPanel(b));
    }
    L.appendChild(li);
  });
}
// 附近有兩個以上的上車站時，逐站比較並標出建議
// 車形：低地板門口貼地；有階梯的車身較高、門口畫出階梯；中小型車身較短
function carIcon(t){
  var w=t.size>1?42:60,y=t.low?6:2,h=t.low?22:18,r=t.low?4:5.5,cy=31-r,x,g='';
  g+='<rect x="2" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" class="body"/>';
  for(x=7;x+9<w-10;x+=12)g+='<rect x="'+x+'" y="'+(y+4)+'" width="9" height="7" rx="1.5" class="win"/>';
  g+='<rect x="'+(w-10)+'" y="'+(y+4)+'" width="8" height="'+(h-4)+'" class="door"/>';
  if(!t.low)g+='<path d="M'+(w-10)+' '+(y+h)+'h12v4h5v4h5v3h-22z" class="step"/>';
  g+='<circle cx="13" cy="'+cy+'" r="'+r+'" class="tire"/><circle cx="'+(w-20)+'" cy="'+cy+'" r="'+r+'" class="tire"/><path d="M0 32h76" class="road"/>';
  return '<svg viewBox="0 0 76 34" width="76" height="34" aria-hidden="true">'+g+'</svg>';
}
// 車上人數：三個人形，越擠亮越多個
function seatTag(s){
  var e=el('div','wide seat s'+s.level),g='';
  for(var i=0;i<3;i++)g+='<g transform="translate('+i*13+' 0)"'+(i>s.level?' opacity=".25"':'')+'><circle cx="6" cy="4.5" r="3"/><path d="M1 16c0-4.5 2-7 5-7s5 2.5 5 7z"/></g>';
  e.innerHTML='<svg viewBox="0 0 38 17" width="38" height="17" aria-hidden="true">'+g+'</svg>';
  e.appendChild(el('span','',['舒適','中等','擁擠'][s.level]+'・車上約 '+s.num+' 人'));return e;
}
function carText(t){return (t.low?'無階梯':'有階梯')+(t.size===2?'・中型車':t.size===3?'・小型車':'')}
function carTag(t,pre){var e=el('div','car'+(t.low?' low':'')+(pre?' guess':''));e.innerHTML=carIcon(t);e.appendChild(el('span','',(pre||'')+carText(t)));
  // 有斜坡、升降設備，或車種是低地板（公車網也這樣標）
  if(t.ramp||t.chair){var w=el('span','wc');w.setAttribute('role','img');w.setAttribute('aria-label',t.ramp?'有斜坡或升降設備，輪椅可上':'無障礙公車（低地板）');w.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="10" cy="3.6" r="2.1" class="f"/><path d="M10 7.5v7h6.5l2.5 5.5h2M10 10.5h5.5M7.2 11.6a5.2 5.2 0 1 0 7 7"/></svg>';e.appendChild(w)}
  return e}
var wholeWay=false,openBus='',panel=null; // 展開中的班次；同一份資料重畫時沿用面板，地圖才不會閃
function busPanel(b){
  var key=openBus+'|'+data.updated;if(panel&&panel.key===key)return panel.el;
  var v=b.bus,d=el('div','wide panel');
  d.appendChild(el('div','',(v.guess?'可能是這輛：':'')+(v.wait?'在頭站 '+v.at+' 等發車，離你 '+v.left+' 站':v.back?'還在對向，'+v.at+' 附近，折返後再 '+v.left+' 站到':v.left?'在 '+v.at+' 附近，還有 '+v.left+' 站':b.at-data.updated>120000?'在 '+v.at+' 附近，等發車':'已經到你的站附近')+(v.t?'（'+v.t+' 的位置）':'')));
  d.appendChild(el('div','sub','車牌 '+v.plate+(v.type&&v.type.ramp!=null?(v.type.ramp?'・有斜坡或升降設備':'・沒有斜坡設備'):'')));
  if(v.lat&&v.blat){miniMap(d,[{name:'公車',lat:v.lat,lon:v.lon,icon:'bus',color:'#1f5fbf',cap:b.route,tap:function(){}},{name:b.board,lat:v.blat,lon:v.blon,icon:'stop',color:hue(b.board),cap:b.board,tap:function(){}}].concat(v.path&&v.ride>1?[{name:b.alight,lat:v.path[v.path.length-1][0],lon:v.path[v.path.length-1][1],icon:'flag',color:'#4a5550',cap:b.alight,tap:function(){}}]:[]),null,v);var tip=el('div','sub','實線是車到你的站，虛線是你搭的路段。線是站牌相連，不是實際道路。按「更新班次」車會跟著動');v.drawn=function(){tip.textContent='實線是車到你的站，虛線是你搭的路段。按「更新班次」車會跟著動'};d.appendChild(tip)}
  panel={key:key,el:d};return d;
}
function drawStops(t,bs,ok,can){
  var by={},order=[];
  (data.stops||[]).forEach(function(x){
    if(t.off.indexOf(x.route)>=0)return;
    if(!by[x.board]){by[x.board]={name:x.board,walk:x.walk,routes:[],at:[]};order.push(by[x.board])}
    var g=by[x.board];g.walk=Math.min(g.walk,x.walk);if(g.routes.indexOf(x.route)<0)g.routes.push(x.route);
    // 同名的站可能有幾支站牌，離得夠遠就分開標
    if(x.lat&&!g.at.some(function(q){return dist(q,x)<25}))g.at.push({lat:x.lat,lon:x.lon});
  });
  if(!order.length)return;
  var B=$('stops'),best=ok[0]&&ok[0].board;var H=el('div','hrow'),mb=mapBtn(t,order);H.appendChild(el('h3','','附近的上車站'));if(mb)H.appendChild(mb);B.appendChild(H);
  order.sort(function(a,b){return (b.name===best)-(a.name===best)||a.walk-b.walk});
  order.forEach(function(g,i){
    var c=bs.filter(function(b){return b.board===g.name&&can(b)}),d=el('div','stop'+(g.name===best?' best':'')),n=el('div','n');
    d.setAttribute('data-stop',g.name);var nm=el('span','nm');nm.appendChild(glyph('stop',hue(g.name)));nm.appendChild(el('span','',g.name));n.appendChild(nm);if(g.name===best&&order.length>1)n.appendChild(el('span','','建議去這站'));d.appendChild(n);
    d.appendChild(el('div','sub',(leg(g.walk)?'走 '+leg(g.walk)+' 分鐘':g.walk?'直接開車到站牌':'就在旁邊')+'・'+g.routes.join('、')));
    var f=c.slice().sort(function(a,b){return home(a)-home(b)})[0];
    d.appendChild(el('div','',f?'趕得上：'+c.slice(0,3).map(function(b){return b.route+' '+hm(b.at)+(soon(b)?'（未發車）':'')}).join('、'):'目前沒有趕得上的車'));
    if(f)d.appendChild(el('div','sub','最快 '+hm(home(f))+' 到達'+(g.name!==best?'，比建議的晚 '+Math.max(0,mins(home(f)-home(ok[0])))+' 分鐘':'')));
    B.appendChild(d);
  });
}
// 每個上車站一個顏色，清單、卡片、地圖都一樣
var HUE=['#0b6b43','#6b3fc4','#b4480a','#b01e68','#0b6a86','#5b5f12'];
var GLYPH={stop:'<rect x="5" y="2.5" width="14" height="10" rx="2"/><path d="M12 12.5V22M8.5 22h7M8.5 7.5h7"/>',bus:'<rect x="5" y="4" width="14" height="13" rx="2"/><path d="M5 11h14M8 17v3M16 17v3"/>',home:'<path d="M4 11l8-7 8 7M6 10v10h12V10"/>',me:'<circle cx="12" cy="7" r="3.5"/><path d="M5 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5"/>',flag:'<path d="M6 21V4c4-2 7 2 12 0v9c-5 2-8-2-12 0"/>'};
function glyph(k,color){var e=el('span','pin');e.style.background=color;e.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">'+GLYPH[k]+'</svg>';return e}
function hue(board){var n=[];(data&&data.stops||[]).forEach(function(x){if(n.indexOf(x.board)<0)n.push(x.board)});return HUE[Math.max(0,n.indexOf(board))%HUE.length]}
function many(){var s=data&&data.stops||[];return s.some(function(x){return x.board!==s[0].board})}
// 附近上車站的地圖：按了才彈出
function mapBtn(t,order){
  if(!order.some(function(g){return g.at.length}))return null;
  var b=el('button','mapopen');b.type='button';b.appendChild(glyph('stop','#0b6b43'));b.appendChild(el('span','','看地圖'));
  b.onclick=function(){stopMap(t,order)};return b;
}
function stopMap(t,order){
  var L=[],o=t.from,D=$('smap'),B=$('smapb');
  order.forEach(function(g){g.at.forEach(function(q){L.push({name:g.name,cap:g.name,lat:q.lat,lon:q.lon,icon:'stop',color:hue(g.name),tap:function(){
    D.close();var c=document.querySelector('[data-stop="'+CSS.escape(g.name)+'"]');if(!c)return;c.scrollIntoView({block:'center',behavior:'smooth'});c.classList.add('hit');setTimeout(function(){c.classList.remove('hit')},1500);
  }})})});
  // 你離得遠（還在路上）就不標，不然地圖會縮得太小
  var near=P&&L.some(function(x){return dist(P,x)<1200});
  if(o&&!L.some(function(x){return dist(o,x)<40})&&!(near&&dist(P,o)<150))L.push({name:o.name,cap:'設定的起點',lat:o.lat,lon:o.lon,icon:'home',color:'#4a5550',tap:function(){}});
  if(near)L.push({name:'你',cap:'你',lat:P.lat,lon:P.lon,icon:'me',color:'#c0142b',tap:function(){}});
  B.textContent='';if(!D.open)D.showModal();
  miniMap(B,L);
  B.appendChild(el('p','sub',(near?'':P?'你離這裡較遠，所以沒有標出。':'還沒有你的定位，所以沒有標出。')+'點站牌看那一站的車'));
}
// ---- 編輯行程 ----
function openForm(i){
  locSeq++;info='';
  editing=i;draft=i<0?{name:'',from:null,to:null,off:[]}:JSON.parse(JSON.stringify(S.trips[i]));
  $('ftitle').textContent=i<0?'新增行程':'編輯行程';$('fname').value=draft.name;$('fnote').textContent='';
  $('del').hidden=i<0;$('view').hidden=true;$('form').hidden=false;ends();scrollTo(0,0);
}
function closeForm(){$('form').hidden=true;$('view').hidden=false;draw()}
function ends(){var E=$('ends');E.textContent='';E.appendChild(end('from','上車'));E.appendChild(end('to','下車'))}
function end(k,title){
  var box=el('section'),v=draft[k];
  box.appendChild(el('h3','',title+'：'+(v?v.name:k==='from'?'現在位置':'還沒選')));
  if(k==='from'&&v){var n=el('button','','改用現在位置');n.onclick=function(){draft.from=null;ends()};box.appendChild(n)}
  if(k==='to'){var h=el('button','','用我現在的位置');h.onclick=function(){
    h.disabled=true;h.textContent='定位中…';
    locate().then(function(p){draft.to={name:'自訂地點',lat:p.lat,lon:p.lon};$('fnote').textContent=p.acc>100?'定位誤差約 '+p.acc+' 公尺':'';ends()},function(e){$('fnote').textContent=e.message;ends()});
  };box.appendChild(h)}
  var fd=finder(title,function(s){draft[k]={name:s.name,lat:s.lat,lon:s.lon};if(s.only)draft[k].only=s.only;delete draft.r;ends()},v||draft.from||draft.to,{k:k,other:function(){return draft[k==='from'?'to':'from']}});
  if(v){var c=el('button','','改選附近車站');c.type='button';c.onclick=function(){fd.near({name:v.name,lat:v.lat,lon:v.lon},(v.only||[]).slice())};box.appendChild(c)}
  box.appendChild(fd);return box;
}
// near=true：選了地點後，再列出附近公車站讓使用者挑
function finder(title,finish,start,near){
  var box=el('div'),f=el('form','row'),q=el('input','grow'),b=el('button','','搜尋'),hits=el('div','hits');
  q.placeholder='地點、站名或 Google Maps 連結';q.setAttribute('aria-label',title+'：地點、站名或 Google Maps 連結');q.enterKeyHint='search';
  function item(name,sub,go,cls){var x=el('button',cls||'',name);x.type='button';if(sub)x.appendChild(el('div','sub',sub));x.onclick=go;hits.appendChild(x)}
  function done(p,pre){
    if(!near)return finish(p);
    var sel=pre||[],other=near.other(),verb=near.k==='from'?'上車':'下車';
    hits.textContent='';hits.appendChild(el('h3','','選'+verb+'的車站（可選多個）'));
    var w=el('div','sub','找附近車站中…');hits.appendChild(w);
    post('/api/near',{lat:p.lat,lon:p.lon,kind:near.k,other:other?{lat:other.lat,lon:other.lon,only:other.only}:null}).then(function(j){
      w.textContent=!j.stops.length?(j.direct?'附近 600 公尺內沒有直達車站，請換地方或改另一端':'附近 600 公尺內沒有公車站')
        :j.direct?'不是每班車都停每一站。下面只列有直達車的站，和會停的路線。':'不是每班車都停每一站。先選好另一端，再回來就會顯示哪些車會停。';
      sel=sel.filter(function(n){return j.stops.some(function(s){return s.name===n})});
      var btns=[],paint=function(){};
      if(j.stops.length)paint=miniMap(hits,j.stops.map(function(s,i){return {name:s.name,lat:s.lat,lon:s.lon,on:function(){return sel.indexOf(s.name)>=0},tap:function(){btns[i].click()}}}),p);
      if(j.stops.length)hits.appendChild(el('div','sub','紅點是你選的位置，點編號也可以勾選'));
      j.stops.forEach(function(s,si){
        var x=el('button','',''),t=el('span');x.type='button';x.appendChild(t);
        function mark(){var on=sel.indexOf(s.name)>=0;x.className=on?'pick':'';x.setAttribute('aria-pressed',on);t.textContent=(on?'☑ ':'☐ ')+(si+1)+'. '+s.name}
        x.appendChild(el('div','sub',(s.walk?'走 '+s.walk+' 分鐘':'就在旁邊')+(s.routes.length?'・'+s.routes.join('、'):'')));
        x.onclick=function(){var i=sel.indexOf(s.name);if(i<0)sel.push(s.name);else sel.splice(i,1);mark();label();paint()};mark();btns.push(x);hits.appendChild(x);
      });
      var use=el('button','main','');use.type='button';hits.appendChild(use);
      function label(){use.textContent=sel.length?'用選取的 '+sel.length+' 站':'不指定，自動比較附近所有站';use.setAttribute('data-sel',sel.length?1:0)}label();
      use.onclick=function(){finish(sel.length?{name:sel.length>2?sel[0]+'等 '+sel.length+' 站':sel.join('、'),lat:p.lat,lon:p.lon,only:sel}:p)};
    }).catch(function(e){w.textContent=e.message});
  }
  box.near=done;
  f.onsubmit=function(ev){ev.preventDefault();hits.textContent='搜尋中…';
    post('/api/stops',{q:q.value}).then(function(j){
      var P2=j.places||[];
      if(j.stops.length===1&&j.stops[0].name==='地圖位置')return done(j.stops[0]);
      hits.textContent=j.stops.length||P2.length?'':'找不到，換個關鍵字，或用 Google Maps 找';
      var all=j.stops.map(function(x){return {name:x.name,addr:x.addr,lat:x.lat,lon:x.lon,tap:function(){done(x,[x.name])}}})
        .concat(P2.map(function(x){return {name:x.name,addr:x.addr,lat:x.lat,lon:x.lon,tap:function(){done(x)}}}));
      if(all.length)miniMap(hits,all);
      all.forEach(function(x,i){
        if(i===0&&j.stops.length)hits.appendChild(el('h3','','公車站'));
        if(i===j.stops.length)hits.appendChild(el('h3','','地點'));
        item((i+1)+'. '+x.name,x.addr,x.tap);
      });
      if(P2.length)hits.appendChild(el('div','sub','地點資料 © OpenStreetMap 貢獻者'));
    }).catch(function(e){hits.textContent=e.message})};
  f.appendChild(q);f.appendChild(b);box.appendChild(f);
  var mb=el('button','','在地圖上選');mb.type='button';mb.onclick=function(){mapPick(start,done)};
  var gm=el('button','','用 Google Maps 找');gm.type='button';
  gm.onclick=function(){window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q.value||'公車站'),'_blank','noopener');hits.textContent='找到後按「分享」→「複製連結」，回來貼到上面的欄位再按搜尋'};
  var tools=el('div','chips');tools.appendChild(mb);tools.appendChild(gm);box.appendChild(tools);box.appendChild(hits);return box;
}
// 拖動地圖，讓中央的十字對準位置。圖資：內政部國土測繪中心
var leaf=null,CDN='https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet';
function loadLeaf(){
  return leaf=leaf||new Promise(function(ok,no){
    var c=el('link');c.rel='stylesheet';c.href=CDN+'.css';c.integrity='sha384-sHL9NAb7lN7rfvG5lfHpm643Xkcjzp4jFvuavGOndn6pjVqS6ny56CAt3nsEVT4H';c.crossOrigin='anonymous';document.head.appendChild(c);
    var j=el('script');j.src=CDN+'.js';j.integrity='sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH';j.crossOrigin='anonymous';j.onload=ok;
    j.onerror=function(){leaf=null;no(new Error('地圖載入失敗，請再試一次'))};document.head.appendChild(j);
  });
}
var TILE='https://wmts.nlsc.gov.tw/wmts/EMAP/default/GoogleMapsCompatible/{z}/{y}/{x}';
function tiles(M){L.tileLayer(TILE,{maxZoom:19,attribution:'內政部國土測繪中心'}).addTo(M)}
var picker=null;
function mapPick(start,done){
  var D=$('mapdlg'),use=$('mapuse');use.disabled=true;$('maperr').textContent='';D.showModal();
  loadLeaf().then(function(){
    if(!D.open)return;
    var c=start||P||{lat:25.0478,lon:121.517}; // 台北車站
    if(!picker){picker=L.map($('map'));tiles(picker)}
    picker.invalidateSize();picker.setView([c.lat,c.lon],17);use.disabled=false;
    use.onclick=function(){var p=picker.getCenter();D.close();done({name:'地圖位置',lat:p.lat,lon:p.lng})};
  },function(e){$('maperr').textContent=e.message});
}
// 清單上方的小地圖：編號對應清單，點編號等於點那一項。不能拖動，才不會卡住頁面捲動
function pinned(x){var e=el('div');e.appendChild(glyph(x.icon,x.color));e.appendChild(el('span','cap',x.cap));return e}
// 實際道路：讀路線檔，切出「車到你的站」和「你搭的路段」。拿不到就回傳 null，改用站牌相連
var roads={};
function roadFile(f){return roads[f]=roads[f]||fetch(f).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){
  var y=0,x=0,o=[];for(var i=0;i<j.p.length;i+=2)o.push([(y+=j.p[i])/1e5,(x+=j.p[i+1])/1e5]);return {p:o,s:j.s}}).catch(function(){delete roads[f];return null})}
function roadOf(v){
  if(!v||!v.road)return Promise.resolve(null);
  var job=Promise.all(v.road.map(function(q){return roadFile(q[0])})).then(function(js){
    if(js.some(function(j){return !j}))return null;
    var cut=v.road.map(function(q,i){return js[i].p.slice(js[i].s[q[1]],js[i].s[q[2]]+1)}),ride=cut.pop(),go=[].concat.apply([],cut);
    // 從車的位置接上道路：在車前後各一站之間，找最近的一段
    var q=v.road[0],j=js[0],a=j.s[Math.max(0,q[1]-1)],b=j.s[Math.min(j.s.length-1,Math.min(q[2],q[1]+2))],end=j.s[q[2]],k=Math.cos(v.lat*Math.PI/180),d=1/0,at=-1,hit=null;
    for(var i=a;i<b;i++){
      var A=j.p[i],B=j.p[i+1],dy=B[0]-A[0],dx=(B[1]-A[1])*k,n=dx*dx+dy*dy,t=n?Math.max(0,Math.min(1,((v.lat-A[0])*dy+(v.lon-A[1])*k*dx)/n)):0,py=A[0]+t*dy,px=A[1]+t*(B[1]-A[1]),e=Math.hypot(v.lat-py,(v.lon-px)*k);
      if(e<d){d=e;at=i;hit=[py,px]}
    }
    if(hit&&d*111320<150&&at<=end)go=[hit].concat(j.p.slice(at+1,end+1),[].concat.apply([],cut.slice(1)));
    return {go:[[v.lat,v.lon]].concat(go),ride:ride};
  });
  return Promise.race([job,new Promise(function(ok){setTimeout(ok,4000,null)})]).catch(function(){return null});
}
function miniMap(box,list,center,way){
  var m=el('div','mini');box.appendChild(m);var marks=[];
  function paint(){marks.forEach(function(k,i){var e=k.getElement();if(e)e.classList.toggle('on',!!(list[i].on&&list[i].on()))})}
  Promise.all([loadLeaf(),roadOf(way)]).then(function(got){
    if(!m.isConnected)return;
    var road=got[1],M=L.map(m,{dragging:false,touchZoom:false,scrollWheelZoom:false,doubleClickZoom:false,boxZoom:false,keyboard:false,zoomControl:false,zoomSnap:0});tiles(M);
    var pts=list.map(function(x){return [x.lat,x.lon]});if(center)pts.push([center.lat,center.lon]);
    if(way&&way.path){
      var cut=way.path.length-way.ride,go=[[way.lat,way.lon]].concat(way.path.slice(way.path.length-way.ride>0?1:0,cut+1)),ride=way.path.slice(cut);if(road){go=road.go;ride=road.ride;if(way.drawn)way.drawn()}pts=pts.concat(way.path,go,ride);
      L.polyline(ride,{color:'#0b6b43',weight:4,opacity:.55,dashArray:'2 8',interactive:false}).addTo(M);
      L.polyline(go,{color:'#0b6b43',weight:5,opacity:.85,interactive:false}).addTo(M);
      way.path.forEach(function(q){L.circleMarker(q,{radius:3,color:'#0b6b43',weight:1.5,fillColor:'#fff',fillOpacity:1,interactive:false}).addTo(M)});
    }
    if(way&&way.path){
      // 先對準車和你的站；按鈕切換看全程
      var near=[[way.lat,way.lon],[way.blat,way.blon]].concat(way.path.slice(0,way.path.length-way.ride+1),road?road.go:[]),sw=el('button','full','看全程');
      function fit(){M.fitBounds(wholeWay?pts:near,{paddingTopLeft:[48,26],paddingBottomRight:[48,50],maxZoom:16,animate:false});sw.textContent=wholeWay?'看車的位置':'看全程'}
      sw.type='button';sw.onclick=function(){wholeWay=!wholeWay;fit()};m.parentNode.insertBefore(sw,m.nextSibling);fit();
    }else M.fitBounds(pts,list[0].icon?{paddingTopLeft:[56,26],paddingBottomRight:[56,56],maxZoom:17}:{padding:[22,22],maxZoom:17});
    if(center)L.marker([center.lat,center.lon],{interactive:false,keyboard:false,icon:L.divIcon({className:'here',iconSize:[16,16]})}).addTo(M);
    list.forEach(function(x,i){var k=L.marker([x.lat,x.lon],{title:x.name,icon:x.icon?L.divIcon({className:'num pinned',html:pinned(x),iconSize:[28,28]}):L.divIcon({className:'num',html:String(i+1),iconSize:[26,26]}),zIndexOffset:-i}).addTo(M);k.on('click',x.tap);marks.push(k)});
    paint();
  },function(){m.remove()});
  return paint;
}
$('smapx').onclick=function(){$('smap').close()};
$('save').onclick=function(){
  // 勾了車站但沒按「用選取的」就存檔，也算數
  for(var u;(u=document.querySelector('#ends [data-sel="1"]'));)u.click();
  if(!draft.to){$('fnote').textContent='請先選下車的地方';return}
  draft.name=$('fname').value.trim()||'到'+draft.to.name;
  if(editing<0){S.trips.push(draft);S.cur=S.trips.length-1}else{S.trips[editing]=draft;S.cur=editing}
  info='';store();data=null;cache={};setArrive();closeForm();load();
};
$('cancel').onclick=closeForm;
$('del').onclick=function(){if(confirm('刪除「'+S.trips[editing].name+'」？')){S.trips.splice(editing,1);S.cur=0;info='';store();data=null;cache={};setArrive();closeForm();load()}};
$('edit').onclick=function(){openForm(S.cur)};$('go').onclick=function(){if(fresh())show();else load(manual?P:null)};$('loc').onclick=nearest;
function shown(){return Math.max(Date.now(),arrive?arrive.at:0)+downMin(trip())*60000}
function drawArrive(t){
  if(!arrive)setArrive();
  var s=S.slow||{},who=[s.kid?'小朋友':'',s.old?'長者':''].filter(Boolean).join('、'),down=downMin(t);
  var off=(down?'・預備 '+down+' 分鐘':'')+(who?'・和'+who+'走':'')+(t.off.length?'・已關 '+t.off.join('、'):'');
  ['kid','old'].forEach(function(k){$(k).setAttribute('aria-pressed',!!s[k]);$(k).className=s[k]?'on':''});
  $('down').textContent=(t.down||0)+' 分鐘';$('dless').disabled=!t.down;$('dmore').disabled=t.down>=20;
  $('downnote').textContent=t.down&&!down?(arrive.mine?'你已自己改時間，這次不加':mode==='here'?'已在站牌，這次不加':'已在捷運上，這次不加'):'下樓、穿鞋等，怎麼去都會加';
  var sw=t.from?swapMin(t.from):0;$('swaprow').hidden=!t.from||station(t.from,500)<0;$('swap').textContent=sw+' 分鐘';$('sless').disabled=sw<=0;$('smore').disabled=sw>=20;
  $('optsum').textContent=(!t.from?hm(shown())+' 出發':arrive.mine?hm(shown())+' 到起點（已改）':mode==='here'?'已在上車站':arrive.known?(arrive.min?WAY[arrive.how]+'約 '+arrive.min+' 分鐘，'+hm(shown())+' 到起點':'你在起點附近'):info?'等待定位':'還不知道你在哪，點這裡設定')+off;
  $('atlabel').textContent=t.from?(arrive.mine?'到起點時間（已改）':down&&!arrive.min?'預備後出發時間':arrive.known?'預計到起點時間':'到起點時間（未定位）'):'出發時間';
  if(document.activeElement!==$('at'))$('at').value=hm(shown());
  drawWays(t);
}
// 三種方式各要幾分鐘：到起點，再加上從起點走到建議的站牌
var bestWalk=0,bestStop='';
function drawWays(t){
  $('waylabel').textContent='怎麼去'+(bestStop?'「'+bestStop+'」站牌':'站牌')+'（估計）';
  var W=$('way'),w=t.from&&mode!=='here'?ways(t.from):{};$('wayrow').hidden=!Object.keys(w).length;
  $('waynote').textContent=w.mrt!=null||!Object.keys(w).length?'':station(t.from,500)<0?'捷運不能選：起點附近沒有板南線車站':'捷運不能選：你附近沒有其他板南線車站';
  W.textContent='';
  ['walk','mrt','car'].forEach(function(k){
    var on=!arrive.mine&&arrive.how===k,b=el('button',on?'on':'',WAY[k]);b.appendChild(el('b','',w[k]==null?'—':Math.round(w[k])+(k==='car'?0:wk(bestWalk))+' 分鐘'));
    b.disabled=w[k]==null;b.setAttribute('aria-pressed',on);b.onclick=function(){way=k;setArrive();draw()};W.appendChild(b)});
}
$('at').onchange=function(){
  var m=this.value.split(':');if(m.length<2)return;
  var d=new Date();d.setHours(+m[0],+m[1],0,0);
  if(d.getTime()<Date.now()-43200000)d.setDate(d.getDate()+1); // 過了午夜
  this.blur();shift(d.getTime());
};
function setDown(n){var t=trip();t.down=Math.min(20,Math.max(0,(t.down||0)+n));store();draw()}
function setSwap(n){var t=trip();t.swap=Math.min(20,Math.max(0,swapMin(t.from)+n));store();if(!arrive.mine)setArrive();draw()}
$('sless').onclick=function(){setSwap(-1)};$('smore').onclick=function(){setSwap(1)};
$('dless').onclick=function(){setDown(-1)};$('dmore').onclick=function(){setDown(1)};
['kid','old'].forEach(function(k){$(k).onclick=function(){S.slow=S.slow||{};S.slow[k]=!S.slow[k];store();if(!arrive.mine)setArrive();draw()}});
$('minus').onclick=function(){shift(shown()-60000)};$('plus').onclick=function(){shift(shown()+60000)};
(function(){var m=$('mode');function o(v,t,p){var x=el('option','',t);x.value=v;p.appendChild(x)}
 o('auto','依定位',m);o('manual','自己輸入位置',m);o('here','已在站牌',m);var g=el('optgroup');g.label='在捷運上，剛過';BL.forEach(function(s,i){o(String(i),s.name,g)});m.appendChild(g);
 m.onchange=function(){locSeq++;info='';if(m.value==='auto')return nearest();if(m.value==='manual')return askWhere();$('where').hidden=true;mode=m.value;info='';choose();setArrive();show()}})();
// ---- 分享行程 ----
// 內容放在網址 # 後面，只在兩支手機之間傳，不會送到伺服器
function packPt(p){return p?[p.name,+p.lat.toFixed(5),+p.lon.toFixed(5),p.only||0]:0}
function pack(list){
  var j=JSON.stringify([1,list.map(function(t){return [t.name,packPt(t.from),packPt(t.to),t.r||0,t.off||[]]})]);
  var b='';new TextEncoder().encode(j).forEach(function(c){b+=String.fromCharCode(c)});
  return btoa(b).replace(/[+]/g,'-').replace(/[/]/g,'_').replace(/=+$/,'');
}
function str(x,n){return typeof x==='string'?x.slice(0,n):''}
function strs(a){return Array.isArray(a)?a.filter(function(x){return typeof x==='string'}).slice(0,12).map(function(x){return x.slice(0,40)}):[]}
function unpackPt(a){
  if(!Array.isArray(a))return null;
  var la=Number(a[1]),lo=Number(a[2]);if(!(la>21&&la<26.5&&lo>118&&lo<123))throw 0;
  var p={name:str(a[0],40)||'地點',lat:la,lon:lo},o=strs(a[3]);if(o.length)p.only=o;return p;
}
function unpack(text){
  var m=/#t=([A-Za-z0-9_-]+)/.exec(text);if(!m)return null;
  try{
    var b=atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
    var j=JSON.parse(new TextDecoder().decode(u));if(j[0]!==1||!Array.isArray(j[1]))return null;
    var out=j[1].slice(0,20).map(function(x){
      var t={name:str(x[0],12)||'行程',from:unpackPt(x[1]),to:unpackPt(x[2]),off:strs(x[4])};
      if(!t.to)throw 0;if(x[3]>=100&&x[3]<=600)t.r=Number(x[3]);return t});
    return out.length?out:null;
  }catch(e){return null}
}
function same(a,b){return JSON.stringify([packPt(a.from),packPt(a.to)])===JSON.stringify([packPt(b.from),packPt(b.to)])}
function desc(t){return (t.from?t.from.name:'現在位置')+' → '+t.to.name}
// 可勾選的行程清單；changed 在勾選改變時呼叫
function checkList(box,list,on,note,changed){
  list.forEach(function(t,i){
    var x=el('button','tick'),n=el('span');x.type='button';x.appendChild(n);x.appendChild(el('div','sub',desc(t)+(note&&note(t)?'・'+note(t):'')));
    function mark(){n.textContent=(on[i]?'☑ ':'☐ ')+t.name;x.className='tick'+(on[i]?' pick':'');x.setAttribute('aria-pressed',!!on[i])}
    x.onclick=function(){on[i]=!on[i];mark();changed()};mark();box.appendChild(x);
  });
}
function picked(list,on){return list.filter(function(t,i){return on[i]})}
function shareRow(main,no){var r=el('div','row');main.className='main grow';r.appendChild(main);r.appendChild(no);return r}
function closeBtn(t){var c=el('button','',t);c.onclick=function(){$('share').close()};return c}
function openShare(){
  var B=$('shareb'),on=S.trips.map(function(){return true}),go=el('button'),msg=el('div','note');B.textContent='';msg.setAttribute('role','status');
  $('sharet').textContent='分享行程';
  B.appendChild(el('div','sub',none()?'還沒有行程可以分享':'勾選要分享的，會合成一條連結'));
  function label(){var n=picked(S.trips,on).length;go.textContent=n?'分享 '+n+' 條':'請先勾選';go.disabled=!n}
  checkList(B,S.trips,on,null,label);label();
  go.onclick=function(){
    // openExternalBrowser：讓 LINE 用 Safari 打開，行程才會存在對的地方
    var url=location.origin+'/?openExternalBrowser=1#t='+pack(picked(S.trips,on));
    function copy(){return navigator.clipboard.writeText(url).then(function(){msg.textContent='已複製連結，貼給家人就可以'},function(){prompt('複製這條連結',url)})}
    if(!navigator.share)return copy();
    navigator.share({title:'回家公車',text:'公車行程：'+picked(S.trips,on).map(function(t){return t.name}).join('、'),url:url}).then(function(){$('share').close()},function(e){if(e.name!=='AbortError')copy()});
  };
  B.appendChild(shareRow(go,closeBtn('關閉')));B.appendChild(msg);
  B.appendChild(el('div','sub','連結裡有站牌和地點的座標，只傳給信任的人。'));
  B.appendChild(el('h3','','收到別人的連結？'));
  var f=el('form','row'),q=el('input','grow'),b=el('button','','加入');q.placeholder='貼上分享連結';q.setAttribute('aria-label','貼上分享連結');f.appendChild(q);f.appendChild(b);B.appendChild(f);
  var bad=el('div','note');bad.setAttribute('role','status');B.appendChild(bad);
  f.onsubmit=function(ev){ev.preventDefault();var l=unpack(q.value);if(l)openImport(l);else bad.textContent='讀不到行程，請確認複製了完整的連結'};
  if(!$('share').open)$('share').showModal();
}
function openImport(list){
  function had(t){return S.trips.some(function(x){return same(x,t)})}
  var B=$('shareb'),on=list.map(function(t){return !had(t)}),go=el('button');B.textContent='';
  $('sharet').textContent='加入分享的行程';
  B.appendChild(el('div','sub','不會動到你原有的行程'));
  function label(){var n=picked(list,on).length;go.textContent=n?'加入 '+n+' 條':'請先勾選';go.disabled=!n}
  checkList(B,list,on,function(t){return had(t)?'你已經有了':''},label);label();
  go.onclick=function(){
    var first=S.trips.length;
    picked(list,on).forEach(function(t){
      var base=t.name,n=2;while(S.trips.some(function(x){return x.name===t.name}))t.name=base.slice(0,10)+' '+n++;
      S.trips.push(t)});
    store();cache={};$('share').close();pick(first);
  };
  B.appendChild(shareRow(go,closeBtn('不用了')));
  if(!$('share').open)$('share').showModal();
}
function readLink(){
  if(location.hash.indexOf('#t=')!==0)return;
  var l=unpack(location.hash);history.replaceState(null,'','/');
  if(l)openImport(l);else{$('sharet').textContent='連結不完整';$('shareb').textContent='';$('shareb').appendChild(el('p','','讀不到裡面的行程，請對方再分享一次。'));$('shareb').appendChild(closeBtn('關閉'));$('share').showModal()}
}
window.addEventListener('hashchange',readLink);
// 展開時才讀路線資料的日期
document.querySelector('details.about').addEventListener('toggle',function(){
  if(!this.open||$('fresh').textContent)return;
  fetch('/meta.json').then(function(r){return r.json()}).then(function(j){var d=new Date(j.at);$('fresh').textContent='路線和站牌資料：'+(d.getMonth()+1)+' 月 '+d.getDate()+' 日 '+hm(d.getTime())+' 更新，每半天一次。到站時間和車輛位置是即時的。'}).catch(function(){});
});
$('mapno').onclick=function(){$('mapdlg').close()};
$('permgo').onclick=function(){$('perm').close();booting=false;try{localStorage.removeItem('home-bus-noperm')}catch(e){}nearest()};
$('permno').onclick=function(){$('perm').close();try{localStorage.setItem('home-bus-noperm','1')}catch(e){}};
document.addEventListener('click',function(){booting=false},true);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&$('perm').open&&!busy)nearest()});
readLink();nearest();setInterval(function(){if(!busy&&!$('view').hidden)draw()},15000);
</script></body></html>`;
