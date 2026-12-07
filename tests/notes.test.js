import { describe, it, expect } from "vitest";
import { isNoteValid, normalizeNote } from "../js/notes.js";

describe("Проверка заметок к фильмам", () => {
  it("принимает обычный текст", () => {
    expect(isNoteValid("Мне понравился фильм")).toBe(true);
  });

  it("принимает HTML-подобную строку для безопасного вывода как текста", () => {
    const text = '<img src=x onerror=alert(1)>';
    expect(isNoteValid(text)).toBe(true);
    expect(normalizeNote(text)).toBe(text);
  });

  it("отклоняет заметку длиннее 500 символов", () => {
    expect(isNoteValid("а".repeat(501))).toBe(false);
  });

  it("принимает заметку длиной ровно 500 символов", () => {
    expect(isNoteValid("а".repeat(500))).toBe(true);
  });

  it("отклоняет пустую заметку и строку из пробелов", () => {
    expect(isNoteValid(" ")).toBe(false);
    expect(isNoteValid("\n  ")).toBe(false);
  });

  it("удаляет пробелы по краям", () => {
    expect(normalizeNote("  Хороший фильм  ")).toBe("Хороший фильм");
  });

  it("отклоняет значения, которые не являются строками", () => {
    expect(isNoteValid(null)).toBe(false);
    expect(isNoteValid(123)).toBe(false);
  });
});
