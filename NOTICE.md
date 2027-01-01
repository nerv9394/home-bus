# 資料來源與第三方授權

[LICENSE](LICENSE)（MIT）只涵蓋本專案的程式碼與圖示，**不涵蓋**下列資料、地圖與服務。它們各有自己的條款，架設前請自己看過最新版本。

| 來源 | 用途 | 條款與標示 |
|---|---|---|
| 臺北市、新北市公車動態資料（`tcgbusfs.blob.core.windows.net`） | 到站時間、車輛位置、路線與站牌 | 政府資料開放授權條款－第 1 版 <https://data.gov.tw/license>。提供機關：臺北市公共運輸處、新北市政府交通局 |
| 交通部 TDX 運輸資料流通服務平臺 | 車籍（車型、升降設備）；到站時間備援 | <https://tdx.transportdata.tw/term>。須標示「資料介接『交通部TDX平臺』」，並依平臺說明加上標章。標章由官方網址載入，權利屬於交通部，不在 MIT 範圍內。可不用；要用的話，每個架設者用自己的金鑰 |
| 內政部國土測繪中心 臺灣通用電子地圖（WMTS） | 地圖底圖 | 標示「內政部國土測繪中心」。大量或商業使用前，請先向該中心確認使用規定 |
| OpenStreetMap Nominatim | 地點名稱搜尋（可關閉） | 資料 © OpenStreetMap contributors，ODbL <https://www.openstreetmap.org/copyright>。服務規定見下 |
| Leaflet 1.9.4（由 jsDelivr 載入） | 顯示地圖 | BSD-2-Clause © Volodymyr Agafonkin、CloudMade <https://github.com/Leaflet/Leaflet/blob/v1.9.4/LICENSE> |

## 政府開放資料顯名聲明

- 臺北市公共運輸處、新北市政府交通局　公車預估到站時間、定時車機資訊、站牌、路線、附屬路線與路線對應資訊（依使用當時版本）
- 此開放資料依政府資料開放授權條款 (Open Government Data License) 進行公眾釋出，使用者於遵守本條款各項規定之前提下，得利用之。
- 政府資料開放授權條款：<https://data.gov.tw/license>

## 使用 Nominatim 之前

公用的 `nominatim.openstreetmap.org` 靠捐贈的伺服器運作。開啟前請先看完[使用規定](https://operations.osmfoundation.org/policies/nominatim/)並自己決定是否採用。重點：

- 整個服務（所有使用者加起來）每秒最多 1 次
- User-Agent 要能認出是你的服務（設定 `GEOCODER_UA`）
- 要標示來源、要快取，不可做邊打字邊搜尋的自動完成
- 對方要求時，要能馬上換掉或停用（改 `GEOCODER_URL`，留空就是關閉）

## 名稱與商標

文中的機關、公司、路線和產品名稱只用來說明用途，權利屬於各自的所有人。
