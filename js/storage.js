const STORAGE_KEY = "kinoteka_favorites_v1";
export function loadFavorites() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn("Не удалось прочитать избранное:", error);
    return [];
  }
}
export function saveFavorites(favorites) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    return true;
  } catch (error) {
    console.error("Не удалось сохранить избранное:", error);
    return false;
  }
}

const NOTES_KEY = "kinoteka_movie_notes_v1";

export function loadNotes() {
  try {
    const saved = localStorage.getItem(NOTES_KEY);
    if (!saved) return {};
    const parsed = JSON.parse(saved);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch (error) {
    console.warn("Не удалось прочитать заметки:", error);
    return {};
  }
}

export function saveNotes(notes) {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    return true;
  } catch (error) {
    console.error("Не удалось сохранить заметки:", error);
    return false;
  }
}
