// 部署腳本和 Worker 共用：地圖格子（約 2 公里見方）和路線分檔
export const tile = (lat, lon) => Math.floor(lat * 50) + "_" + Math.floor(lon * 50);
export const bucket = (uid) => [...uid].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7) % 8;
