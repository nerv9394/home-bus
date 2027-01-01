// 部署時把 Build 區的金鑰存成 Worker 執行用的 Secret。
// 值只經由 stdin 傳給 wrangler，不寫入檔案，也不印出來。
import { spawnSync } from "node:child_process";

const secrets = {};
for (const k of ["TDX_CLIENT_ID", "TDX_CLIENT_SECRET"]) {
  const v = (process.env[k] || "").trim();
  if (v) secrets[k] = v;
}
const n = Object.keys(secrets).length;
if (n < 2) {
  console.log(`Build 區只有 ${n} 個 TDX 金鑰，略過同步`);
} else {
  const r = spawnSync("npx", ["--yes", "wrangler", "secret", "bulk"], {
    input: JSON.stringify(secrets),
    stdio: ["pipe", "inherit", "inherit"],
  });
  if (r.status !== 0) {
    console.error("金鑰同步失敗，請看上面的 wrangler 訊息");
    process.exit(1);
  }
}
