import type { PublishingBlock } from "@/modules/publishing/api/content.client";

type BlockType = PublishingBlock["type"];
type BlockData = Record<string, unknown>;

/** A block type whose data is a few texts. A list is typed with one item per line. */
export interface TextFieldSpec {
  key: string;
  input: "line" | "lines" | "list";
  required: boolean;
}

export const textFields: Partial<Record<BlockType, readonly TextFieldSpec[]>> = {
  text: [{ key: "text", input: "lines", required: true }],
  callout: [{ key: "heading", input: "line", required: true }, { key: "body", input: "lines", required: true }],
  answer: [{ key: "question", input: "line", required: false }, { key: "answer", input: "lines", required: true }],
  steps: [{ key: "title", input: "line", required: false }, { key: "steps", input: "list", required: true }],
};

export interface ComparisonRow { label: string; values: string[] }
export interface ComparisonData { title: string; columns: string[]; rows: ComparisonRow[] }

export function emptyBlock(type: BlockType): PublishingBlock {
  const data: Record<BlockType, BlockData> = {
    text: { text: "" },
    image: { asset_id: "", alt: "" },
    callout: { heading: "", body: "" },
    answer: { question: "", answer: "" },
    steps: { steps: [] },
    comparison: { columns: ["", ""], rows: [{ label: "", values: ["", ""] }] },
  };
  return { type, data: data[type] };
}

/** Whether the form shows all of the data. Anything else is edited as JSON, so that nothing is lost silently. */
export function fitsForm(block: PublishingBlock): boolean {
  if (block.type === "comparison") return comparisonOf(block.data) !== undefined;
  if (block.type === "image") {
    return hasOnly(block.data, ["asset_id", "alt", "caption", "width", "height"]) &&
      ["asset_id", "alt", "caption"].every((key) => optional(block.data[key], isText)) &&
      ["width", "height"].every((key) => optional(block.data[key], (value) => typeof value === "number"));
  }
  const fields = textFields[block.type] ?? [];
  return hasOnly(block.data, fields.map((field) => field.key)) && fields.every((field) =>
    optional(block.data[field.key], field.input === "list" ? isListOfLines : isText));
}

export function comparisonOf(data: BlockData): ComparisonData | undefined {
  const { title = "", columns = [], rows = [] } = data;
  if (!hasOnly(data, ["title", "columns", "rows"]) || !isText(title) || !isTextList(columns) || !Array.isArray(rows)) return undefined;
  const parsed: ComparisonRow[] = [];
  for (const row of rows as unknown[]) {
    if (!isRecord(row) || !hasOnly(row, ["label", "values"]) || !isText(row.label) || !isTextList(row.values)) return undefined;
    if (row.values.length !== columns.length) return undefined;
    parsed.push({ label: row.label, values: row.values });
  }
  return { title, columns, rows: parsed };
}

/** Empty optional texts are left out of the saved data. */
export function withField(data: BlockData, key: string, value: unknown, required: boolean): BlockData {
  const next = { ...data, [key]: value };
  if (!required && value === "") delete next[key];
  return next;
}

function hasOnly(data: BlockData, keys: readonly string[]): boolean {
  return Object.keys(data).every((key) => keys.includes(key));
}

function optional(value: unknown, check: (value: unknown) => boolean): boolean {
  return value === undefined || check(value);
}

function isText(value: unknown): value is string {
  return typeof value === "string";
}

function isTextList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isText);
}

function isListOfLines(value: unknown): boolean {
  return isTextList(value) && value.every((item) => !item.includes("\n"));
}

function isRecord(value: unknown): value is BlockData {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
