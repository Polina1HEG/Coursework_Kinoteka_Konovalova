import { fetchMovies, getDemoMovies } from "./api.js";
import { loadFavorites, saveFavorites, loadNotes, saveNotes } from "./storage.js";
import { isNoteValid, normalizeNote } from "./notes.js";
import { renderMovies, renderEmpty, renderDetails } from "./ui.js";

const $ = (selector) => document.querySelector(selector);
const searchInput = $("#search-input");
const sortSelect = $("#sort-select");
const genreSelect = $("#genre-select");
const resetButton = $("#reset-button");
const grid = $("#movie-grid");
const favoritesGrid = $("#favorites-grid");
const statusArea = $("#status-area");
const resultCount = $("#result-count");
const favoritesCount = $("#favorites-count");
const favoritesNavCount = $("#favorites-nav-count");
const favoritesNav = $("#favorites-nav");
const favoritesSection = $("#favorites-section");
const showMoreButton = $("#show-more");
const dialog = $("#movie-dialog");
const dialogContent = $("#dialog-content");

let movies = [];
let favorites = loadFavorites();
let notes = loadNotes();
let visibleLimit = 8;
let searchTimer = null;
let requestController = null;

function updateCounters() {
  favoritesCount.textContent = `${favorites.length} фильмов`;
  favoritesNavCount.textContent = String(favorites.length);
}

function getFilteredMovies() {
  const query = searchInput.value.trim().toLocaleLowerCase("ru");
  const category = genreSelect.value;
  let result = movies.filter(
    (movie) =>
      (movie.title.toLocaleLowerCase("ru").includes(query) ||
        movie.originalTitle.toLocaleLowerCase("ru").includes(query)) &&
      (category === "all" || movie.category === category),
  );

  result = [...result];
  const sort = sortSelect.value;
  if (sort === "title-asc") result.sort((a, b) => a.title.localeCompare(b.title, "ru"));
  if (sort === "title-desc") result.sort((a, b) => b.title.localeCompare(a.title, "ru"));
  if (sort === "year-asc") result.sort((a, b) => a.year - b.year);
  if (sort === "year-desc") result.sort((a, b) => b.year - a.year);
  if (sort === "score-desc") result.sort((a, b) => b.score - a.score);
  return result;
}

function toggleFavorite(movie) {
  favorites = favorites.includes(movie.id)
    ? favorites.filter((id) => id !== movie.id)
    : [...favorites, movie.id];
  saveFavorites(favorites);
  updateCounters();
  updateCatalog();
  updateFavorites();
}

function saveMovieNote(movie, value) {
  if (!isNoteValid(value)) return false;

  const note = normalizeNote(value);
  const previousNotes = { ...notes };
  notes[movie.id] = note;

  if (!saveNotes(notes)) {
    notes = previousNotes;
    return false;
  }
  return true;
}

function openDetails(movie) {
  const isFavorite = favorites.includes(movie.id);
  renderDetails(
    dialogContent,
    movie,
    isFavorite,
    notes[movie.id] || "",
    saveMovieNote,
  );
  if (!dialog.open) dialog.showModal();
}

function updateCatalog() {
  const filtered = getFilteredMovies();
  renderMovies(grid, filtered.slice(0, visibleLimit), favorites, toggleFavorite, openDetails);
  resultCount.textContent = `Найдено: ${filtered.length}`;
  showMoreButton.hidden = filtered.length <= visibleLimit;
  if (!filtered.length) {
    grid.classList.add("is-empty");
    renderEmpty(grid, "По вашему запросу ничего не найдено. Измените поиск или сбросьте фильтры.");
  } else {
    grid.classList.remove("is-empty");
}
}

function updateFavorites() {
  const items = movies.filter((movie) => favorites.includes(movie.id));
  if (items.length) {
    renderMovies(favoritesGrid, items, favorites, toggleFavorite, openDetails);
  } else {
    renderEmpty(favoritesGrid, "Пока ничего не сохранено. Нажмите ♥ на карточке фильма.");
  }
}

function fillCategories() {
  const categories = [...new Set(movies.map((movie) => movie.category).filter(Boolean))];
  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    genreSelect.append(option);
  });
}

async function init() {
  statusArea.replaceChildren();
  const loading = document.createElement("div");
  loading.className = "loading";
  loading.textContent = "Загружаем фильмы из API...";
  statusArea.append(loading);

  if (requestController) requestController.abort();
  requestController = new AbortController();

  try {
    // Тестовый режим сохраняется: параметр ?testError имитирует сбой API.
    if (new URLSearchParams(location.search).has("testError")) {
      throw new Error("Тестовая ошибка подключения к API");
    }

    movies = await fetchMovies(requestController.signal);
    statusArea.replaceChildren();
  } catch (error) {
    if (error.name === "AbortError") return;

    console.error("Ошибка загрузки каталога:", error);
    movies = getDemoMovies();

    const notice = document.createElement("div");
    notice.className = "notice";
    const message = document.createElement("p");
    message.textContent =
      "Не удалось подключиться к серверу. Сейчас отображается демонстрационная подборка фильмов.";

    const retry = document.createElement("button");
    retry.className = "secondary-button";
    retry.type = "button";
    retry.textContent = "Повторить загрузку";
    retry.addEventListener("click", () => {
      // При тестовом запуске убираем ?testError, чтобы повторная попытка
      // действительно обратилась к API.
      const currentUrl = new URL(location.href);
      currentUrl.searchParams.delete("testError");
      history.replaceState(null, "", currentUrl);
      init();
    });

    notice.append(message, retry);
    statusArea.replaceChildren(notice);
  }

  const valid = new Set(movies.map((movie) => movie.id));
  favorites = favorites.filter((id) => valid.has(id));
  saveFavorites(favorites);

  genreSelect.replaceChildren();
  const defaultOption = document.createElement("option");
  defaultOption.value = "all";
  defaultOption.textContent = "Все категории";
  genreSelect.append(defaultOption);
  fillCategories();

  updateCounters();
  updateCatalog();
  updateFavorites();
}

// Debounce: обновление каталога происходит после паузы в наборе текста.
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    visibleLimit = 8;
    updateCatalog();
  }, 180);
});

sortSelect.addEventListener("change", updateCatalog);
genreSelect.addEventListener("change", () => {
  visibleLimit = 8;
  updateCatalog();
});

resetButton.addEventListener("click", () => {
  searchInput.value = "";
  sortSelect.value = "title-asc";
  genreSelect.value = "all";
  visibleLimit = 8;
  updateCatalog();
});

showMoreButton.addEventListener("click", () => {
  visibleLimit += 8;
  updateCatalog();
});

favoritesNav.addEventListener("click", () => {
  favoritesSection.scrollIntoView({ behavior: "smooth" });
});

$("#dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

updateCounters();
init();
