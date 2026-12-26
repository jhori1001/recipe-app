/**
 * schemas/*.json を設定ファイル（config/）から生成する。
 * タイプコードの列挙を設定ファイルと常に一致させるため、手で編集せずこのスクリプトで再生成する。
 *   npx tsx scripts/build-schemas.ts
 */
import fs from "node:fs";
import path from "node:path";
import { MBTI_CODES } from "../config/mbti";
import { LOVE_TYPES } from "../config/loveTypes";
import { ARTICLE_STATUSES, NOTE_STATUSES, NOTE_DEFAULT_PRICE, CONTENT_SCHEMA_VERSION } from "../config/status";

const root = path.resolve(__dirname, "..");
const strList = (min: number, max: number, maxLen: number, desc: string) => ({
  type: "array",
  description: desc,
  minItems: min,
  maxItems: max,
  items: { type: "string", minLength: 2, maxLength: maxLen },
});

const typeSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://koi-type-lab.local/schemas/type.schema.json",
  title: "TypeContent",
  description: `MBTI×ラブタイプ 1組み合わせ分の分析データ（content/types/{slug}.json）。仕様バージョン ${CONTENT_SCHEMA_VERSION}`,
  type: "object",
  additionalProperties: false,
  required: ["id", "slug", "mbti", "loveTypeCode", "loveTypeName", "status", "updatedAt", "contentVersion"],
  properties: {
    $schema: { type: "string" },
    schemaVersion: { type: "string", pattern: "^\\d+\\.\\d+\\.\\d+$", description: "準拠するデータ仕様バージョン" },
    id: { type: "string", pattern: "^[A-Z]{4}-[A-Z]{4}$", description: "例: ENFP-LCRO" },
    slug: { type: "string", pattern: "^[a-z]{4}-[a-z]{4}$", description: "例: enfp-lcro" },
    mbti: { type: "string", enum: [...MBTI_CODES] },
    loveTypeCode: { type: "string", enum: LOVE_TYPES.map((t) => t.code) },
    loveTypeName: { type: "string", enum: LOVE_TYPES.map((t) => t.name) },
    title: { type: "string", minLength: 8, maxLength: 40, description: "ページタイトル（検索結果にも表示）" },
    description: { type: "string", minLength: 50, maxLength: 160, description: "meta description・一覧の説明文" },
    catchCopy: { type: "string", minLength: 6, maxLength: 40, description: "タイプのキャッチコピー" },
    summary: { type: "string", minLength: 80, maxLength: 400, description: "性格の概要（未設定時は description を表示）" },
    imagePath: { type: "string", pattern: "^/images/types/[a-z0-9\\-]+\\.(webp|png|jpg|jpeg)$" },
    imageAlt: { type: "string", maxLength: 80 },
    selfArticlePath: { type: "string", pattern: "^content/articles/self/[a-z0-9\\-]+\\.md$" },
    partnerArticlePath: { type: "string", pattern: "^content/articles/partner/[a-z0-9\\-]+\\.md$" },
    coreTraits: strList(3, 6, 30, "性格のキーワード"),
    relationshipValues: strList(3, 6, 40, "恋愛で大切にする価値観"),
    strengths: strList(3, 6, 40, "恋愛における長所"),
    challenges: strList(3, 6, 40, "恋愛でつまずきやすい点"),
    communicationTraits: strList(3, 6, 40, "コミュニケーションの特徴"),
    compatibilityHints: strList(2, 5, 80, "相性分析結果に表示するヒント"),
    relatedSlugs: { type: "array", maxItems: 6, items: { type: "string", pattern: "^[a-z]{4}-[a-z]{4}$" } },
    noteUrl: { type: ["string", "null"] },
    noteTitle: { type: ["string", "null"], maxLength: 80 },
    notePrice: { type: ["integer", "null"], minimum: 100, maximum: 50000 },
    noteStatus: { type: "string", enum: [...NOTE_STATUSES], default: "unproduced" },
    status: { type: "string", enum: [...ARTICLE_STATUSES] },
    isSample: { type: "boolean", default: false, description: "開発確認用サンプル（常に noindex）" },
    updatedAt: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
    contentVersion: { type: "string", pattern: "^\\d+\\.\\d+\\.\\d+$" },
  },
  allOf: [
    {
      if: { properties: { status: { enum: ["produced", "reviewed", "published"] } } },
      then: {
        required: ["title", "description", "catchCopy", "coreTraits", "relationshipValues", "strengths", "challenges", "communicationTraits", "compatibilityHints"],
      },
    },
    {
      if: { properties: { noteStatus: { enum: ["url_registered", "published"] } }, required: ["noteStatus"] },
      then: {
        required: ["noteUrl", "noteTitle", "notePrice"],
        properties: { noteUrl: { type: "string" }, noteTitle: { type: "string", minLength: 4 }, notePrice: { type: "integer" } },
      },
    },
  ],
};

const articleSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://koi-type-lab.local/schemas/article-frontmatter.schema.json",
  title: "ArticleFrontmatter",
  description: "無料分析記事 Markdown（content/articles/{self|partner}/{slug}.md）の先頭 YAML",
  type: "object",
  additionalProperties: false,
  required: ["id", "mode", "contentVersion", "updatedAt"],
  properties: {
    id: { type: "string", pattern: "^[A-Z]{4}-[A-Z]{4}$" },
    mode: { type: "string", enum: ["self", "partner"] },
    contentVersion: { type: "string", pattern: "^\\d+\\.\\d+\\.\\d+$" },
    updatedAt: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
    title: { type: "string", maxLength: 60, description: "任意。記事見出し（未設定時は自動）" },
    author: { type: "string", maxLength: 40 },
  },
};

const textMap = { type: "object", additionalProperties: { type: "string", minLength: 10 } };
const axesSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://koi-type-lab.local/schemas/compatibility-axes.schema.json",
  title: "CompatibilityAxes",
  type: "object",
  required: ["schemaVersion", "contentVersion", "updatedAt", "axes"],
  properties: {
    schemaVersion: { type: "string" }, contentVersion: { type: "string" }, updatedAt: { type: "string" }, note: { type: "string" },
    axes: {
      type: "object",
      additionalProperties: false,
      required: ["mbti_energy", "mbti_perception", "mbti_judgement", "mbti_lifestyle", "love_lead", "love_cuddle", "love_passion", "love_outlook"],
      patternProperties: {
        "^(mbti|love)_[a-z]+$": {
          type: "object",
          required: ["same", "sameCaution", "different", "deep"],
          properties: {
            same: textMap,
            sameCaution: { type: "string", minLength: 10 },
            different: { type: "object", required: ["understanding", "hint"], properties: { understanding: { type: "string" }, hint: { type: "string" } } },
            // 深掘り文。different は「あなた」側の極ごとに書き分ける
            deep: { type: "object", required: ["same", "different"], additionalProperties: false, properties: { same: textMap, different: textMap } },
          },
        },
      },
    },
  },
};

const scenesSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://koi-type-lab.local/schemas/compatibility-scenes.schema.json",
  title: "CompatibilityScenes",
  type: "object",
  required: ["schemaVersion", "contentVersion", "updatedAt", "scenes", "sameAll"],
  properties: {
    schemaVersion: { type: "string" }, contentVersion: { type: "string" }, updatedAt: { type: "string" }, note: { type: "string" },
    scenes: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "title", "axes", "whenDifferent", "hint"],
        properties: {
          id: { type: "string", pattern: "^[a-z0-9\\-]+$" },
          title: { type: "string" },
          axes: { type: "array", minItems: 1, items: { type: "string", enum: ["mbti_energy", "mbti_perception", "mbti_judgement", "mbti_lifestyle", "love_lead", "love_cuddle", "love_passion", "love_outlook"] } },
          whenDifferent: { type: "string", minLength: 10 },
          hint: { type: "string", minLength: 10 },
        },
      },
    },
    sameAll: { type: "object", required: ["title", "text", "hint"] },
  },
};

const detailedSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://koi-type-lab.local/schemas/compatibility-detailed.schema.json",
  title: "CompatibilityDetailed",
  type: "object",
  required: ["schemaVersion", "contentVersion", "updatedAt", "items", "unanswered", "guessNote"],
  properties: {
    schemaVersion: { type: "string" }, contentVersion: { type: "string" }, updatedAt: { type: "string" }, note: { type: "string" },
    items: {
      type: "object",
      additionalProperties: false,
      required: ["values", "conversation", "distance", "affection", "frequency"],
      patternProperties: { "^[a-z]+$": { type: "object", required: ["close", "middle", "far"], additionalProperties: false, properties: { close: { type: "string" }, middle: { type: "string" }, far: { type: "string" } } } },
    },
    unanswered: { type: "string" }, guessNote: { type: "string" },
  },
};

const notesSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://koi-type-lab.local/schemas/notes.schema.json",
  title: "NotesRegistry",
  description: "有料note記事の管理データ（content/notes/notes.json）。256件を固有ID（例: ENFP_LCRO）で管理する",
  type: "object",
  additionalProperties: false,
  required: ["schemaVersion", "updatedAt", "items"],
  properties: {
    $schema: { type: "string" },
    schemaVersion: { type: "string", pattern: "^\\d+\\.\\d+\\.\\d+$" },
    updatedAt: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
    note: { type: "string" },
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "mbti", "loveType", "title", "url", "price", "status", "urlVerified"],
        properties: {
          id: { type: "string", pattern: "^[A-Z]{4}_[A-Z]{4}$", description: "固有ID（例: ENFP_LCRO）" },
          mbti: { type: "string", enum: [...MBTI_CODES] },
          loveType: { type: "string", enum: LOVE_TYPES.map((t) => t.code), description: "ラブタイプのコード（例: LCRO）" },
          loveTypeName: { type: "string", enum: LOVE_TYPES.map((t) => t.name), description: "任意。ラブタイプ名（確認用）" },
          title: { type: ["string", "null"], maxLength: 80, description: "note記事タイトル" },
          url: { type: ["string", "null"], description: "note公開URL（https://note.com/ユーザー名/n/記事ID）" },
          price: { type: "integer", minimum: 100, maximum: 50000, default: NOTE_DEFAULT_PRICE, description: "販売価格（円）" },
          status: { type: "string", enum: [...NOTE_STATUSES], description: "公開ステータス" },
          urlVerified: { type: "boolean", description: "URLを開いて記事・価格を確認済みか（true のときだけ購入ボタンを表示）" },
          verifiedAt: { type: ["string", "null"], pattern: "^\\d{4}-\\d{2}-\\d{2}$", description: "任意。URLを確認した日" },
          memo: { type: "string", maxLength: 200, description: "任意。管理用メモ（サイトには表示しない）" },
        },
      },
    },
  },
};

const out = {
  "type.schema.json": typeSchema,
  "article-frontmatter.schema.json": articleSchema,
  "compatibility-axes.schema.json": axesSchema,
  "compatibility-scenes.schema.json": scenesSchema,
  "compatibility-detailed.schema.json": detailedSchema,
  "notes.schema.json": notesSchema,
};
for (const [name, schema] of Object.entries(out)) {
  fs.writeFileSync(path.join(root, "schemas", name), JSON.stringify(schema, null, 2) + "\n");
  console.log("wrote schemas/" + name);
}
