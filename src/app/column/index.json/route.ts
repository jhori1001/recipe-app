import { getColumnSummaries } from "@/lib/columns/loader";

export const dynamic = "force-static";

/** コラム一覧の絞り込み・検索用の索引（ビルド時に静的ファイルとして書き出す） */
export function GET() {
  return Response.json({ generatedAt: new Date().toISOString(), items: getColumnSummaries() });
}
