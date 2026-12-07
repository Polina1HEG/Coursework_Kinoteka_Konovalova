// Небольшие чистые функции для проверки заметок.
export const MAX_NOTE_LENGTH = 500;

export function isNoteValid(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= MAX_NOTE_LENGTH
  );
}

export function normalizeNote(value) {
  return String(value).trim();
}
