# home-bus 公車時差

選一條行程，就列出可以搭的直達公車、還要等幾分鐘，以及**每班車之間差多久**。適用臺北市與新北市公車。

非官方個人專案，時間只供參考。使用前請看[免責聲明](DISCLAIMER.md)。

## 功能

- 多條行程，依現在位置自動選最近的上車點
- 走路／捷運／開車到站時間估計，只看趕得上的車
- 有無階梯、斜坡或升降設備；點開看車在哪
- 一條連結分享多個行程；可加入手機主畫面

沒有預設行程，第一次打開時自己新增。行程只存在手機瀏覽器。查詢時，位置會送到你架設的 Worker，在裡面直接比對路線，不會再送給別人。用地點搜尋時，輸入的文字會送到你設定的地點搜尋服務。顯示地圖時，瀏覽器會直接連到國土測繪中心和 jsDelivr。頁尾的 TDX 標章由 TDX 網站載入。

## 自己架設

1. Fork 這個 repo，在 Cloudflare Workers 連接並部署。**不用申請金鑰就能用**，路線、站牌、到站時間和車輛位置都來自雙北的公開檔案。路線和站牌在部署時下載整理（`scripts/build-data.mjs`）；下載不完整就停止部署，網站繼續用上一版。
2. （可選）在 [TDX](https://tdx.transportdata.tw/register) 註冊，取得自己的 Client Id 和 Client Secret。有金鑰時，會標出斜坡、升降設備和中小型車，公開的到站檔案故障時也有備援。
3. 有申請的話，在 Worker 的 Settings → Build → Variables and secrets 加入 `TDX_CLIENT_ID`、`TDX_CLIENT_SECRET`（類型選 Secret）。**不要把金鑰寫進 repo。**
4. `wrangler.toml` 的地點搜尋設定是原作者自己網站用的。先看 [NOTICE.md](NOTICE.md) 的規定，再把 `GEOCODER_UA` 換成自己的；不用就把 `GEOCODER_URL` 和 `GEOCODER_UA` 都留空。

5. 路線資料每半天更新一次：`.github/workflows/refresh.yml` 會改日期檔並推送，讓 Cloudflare 重新部署。Fork 後要到 Actions 頁面按一次啟用。

測試：`npm test`

## 授權

程式碼以 [MIT](LICENSE) 授權。公車資料、地圖和其他服務不在 MIT 範圍內，見 [NOTICE.md](NOTICE.md)。

本專案的程式大部分由 AI（Claude）依作者的需求撰寫。
