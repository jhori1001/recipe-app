// 記事が0件のときに静的書き出し用に作ったダミーページ（/_none/）を out/ から取り除く（npm run build の後に自動実行）
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../out/column");
function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const p = path.join(dir, d.name);
    if (d.name === "_none") fs.rmSync(p, { recursive: true, force: true });
    else walk(p);
  }
}
walk(out);
