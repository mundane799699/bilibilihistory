import type { NewBilibiliHistory } from "./schema";

const PG_INT_MAX = 2147483647;

const historyTextFields = [
  "business",
  "bvid",
  "title",
  "tag_name",
  "cover",
  "uri",
  "author_name",
] as const;

function parseOptionalString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function parseOptionalSafeInt(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return null;
  const num = Number(value);
  return Number.isSafeInteger(num) ? num : null;
}

function parseOptionalPgInt(value: unknown, min: number): number | null {
  if (value === undefined || value === null || value === "") return null;
  const num = Number(value);
  return Number.isInteger(num) && num >= min && num <= PG_INT_MAX
    ? num
    : null;
}

function parseOptionalBoolean(value: unknown): boolean | null {
  if (typeof value === "boolean") return value;
  if (value === 1) return true;
  if (value === 0) return false;
  return null;
}

export function sanitizeHistoryRecord(
  record: NewBilibiliHistory
): NewBilibiliHistory {
  const sanitized = { ...record };

  for (const field of historyTextFields) {
    const value = sanitized[field];
    if (typeof value === "string") {
      // PostgreSQL text cannot contain NUL, even though JSON accepts it.
      sanitized[field] = value.replace(/\u0000/g, "");
    }
  }

  return sanitized;
}

// Adapter that maps untrusted upload payloads into a validated DB insert row.
export function normalizeUploadedHistoryRecord(
  record: Record<string, unknown>,
  userId: string
): NewBilibiliHistory {
  return {
    id: Number(record.id),
    user_id: userId,
    business: parseOptionalString(record.business),
    bvid: parseOptionalString(record.bvid),
    cid: parseOptionalSafeInt(record.cid),
    title: parseOptionalString(record.title),
    tag_name: parseOptionalString(record.tag_name),
    cover: parseOptionalString(record.cover),
    view_at: parseOptionalSafeInt(record.view_at),
    uri: parseOptionalString(record.uri),
    author_name: parseOptionalString(record.author_name),
    author_mid: parseOptionalSafeInt(record.author_mid),
    timestamp: parseOptionalSafeInt(record.timestamp),
    progress: parseOptionalPgInt(record.progress, -1),
    duration: parseOptionalPgInt(record.duration, 0),
    is_fav: parseOptionalBoolean(record.is_fav),
  };
}
