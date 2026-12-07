const PLACEHOLDER =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="420" height="560"><rect width="100%" height="100%" fill="#dce5dc"/><text x="50%" y="48%" text-anchor="middle" fill="#52705e" font-family="Georgia" font-size="28">КИНОТЕКА</text><text x="50%" y="56%" text-anchor="middle" fill="#718477" font-family="Arial" font-size="13">POSTER</text></svg>',
  );
export function renderMovies(
  container,
  movies,
  favorites,
  onFavorite,
  onDetails,
) {
  const fragment = document.createDocumentFragment();
  movies.forEach((movie) => {
    const card = document.createElement("article");
    card.className = "movie-card";
    card.tabIndex = 0;
    card.setAttribute("aria-label", `Открыть фильм ${movie.title}`);
    const poster = document.createElement("div");
    poster.className = "poster-wrap";
    const image = document.createElement("img");
    image.src = movie.image || PLACEHOLDER;
    image.alt = `Постер фильма «${movie.title}»`;
    image.loading = "lazy";
    image.onerror = () => {
      image.src = PLACEHOLDER;
    };
    poster.append(image);
    const favorite = document.createElement("button");
    favorite.type = "button";
    favorite.className =
      "favorite-button" + (favorites.includes(movie.id) ? " active" : "");
    favorite.textContent = favorites.includes(movie.id) ? "♥" : "♡";
    favorite.setAttribute(
      "aria-label",
      favorites.includes(movie.id)
        ? "Убрать из избранного"
        : "Добавить в избранное",
    );
    favorite.setAttribute("aria-pressed", String(favorites.includes(movie.id)));
    favorite.addEventListener("click", (event) => {
      event.stopPropagation();
      onFavorite(movie);
    });
    poster.append(favorite);
    const info = document.createElement("div");
    info.className = "movie-info";
    const title = document.createElement("h3");
    title.className = "movie-title";
    title.textContent = movie.title;
    const meta = document.createElement("div");
    meta.className = "movie-meta";
    const year = document.createElement("span");
    year.textContent = movie.year ? String(movie.year) : "Год не указан";
    const score = document.createElement("span");
    score.className = "movie-score";
    score.textContent = movie.score ? `★ ${movie.score}/100` : "Без рейтинга";
    meta.append(year, score);
    info.append(title, meta);
    card.append(poster, info);


    card.addEventListener("click", () => onDetails(movie));
    card.addEventListener("keydown", (event) => {
      if (
        (event.key === "Enter" || event.key === " ") &&
        event.target === card
      ) {
        event.preventDefault();
        onDetails(movie);
      }
    });
    fragment.append(card);
  });
  container.replaceChildren(fragment);
}
export function renderEmpty(container, text) {
  const message = document.createElement("p");
  message.className = "empty-state";
  message.textContent = text;
  container.replaceChildren(message);
}
export function renderDetails(container, movie, isFavorite, note = "", onSaveNote = null) {
  container.replaceChildren();

  const layout = document.createElement("div");
  layout.className = "dialog-layout";

  const poster = document.createElement("img");
  poster.className = "dialog-poster";
  poster.src = movie.image || PLACEHOLDER;
  poster.alt = `Постер фильма «${movie.title}»`;

  const copy = document.createElement("div");
  copy.className = "dialog-copy";

  const label = document.createElement("p");
  label.className = "overline";
  label.textContent = "КАРТОЧКА ФИЛЬМА";

  const title = document.createElement("h3");
  title.textContent = movie.title;

  const original = document.createElement("p");
  original.textContent = movie.originalTitle;

  const description = document.createElement("p");
  description.textContent = movie.description;

  const facts = document.createElement("div");
  facts.className = "dialog-facts";
  facts.textContent = `Год: ${movie.year || "не указан"}\nРежиссёр: ${movie.director}\nПродюсер: ${movie.producer}\nРейтинг: ${movie.score || "не указан"}/100`;

  const status = document.createElement("p");
  status.textContent = isFavorite
    ? "♥ Фильм находится в избранном"
    : "♡ Фильм ещё не добавлен в избранное";

  copy.append(label, title, original, description, facts);

  // Заметка доступна только в окне фильма, открытом из избранного.
  if (isFavorite && typeof onSaveNote === "function") {
    const noteSection = document.createElement("section");
    noteSection.className = "dialog-note";

    const noteTitle = document.createElement("h4");
    noteTitle.textContent = "Моя заметка / отзыв";

    const noteForm = document.createElement("form");
    noteForm.className = "note-editor";

    const noteInput = document.createElement("textarea");
    noteInput.className = "dialog-note-input";
    noteInput.rows = 3;
    noteInput.maxLength = 500;
    noteInput.required = true;
    noteInput.placeholder = "Напишите, что вы думаете об этом фильме…";
    noteInput.value = note;
    noteInput.setAttribute("aria-label", `Заметка к фильму ${movie.title}`);

    const noteHint = document.createElement("span");
    noteHint.className = "dialog-note-hint";
    noteHint.textContent = "От 1 до 500 символов";

    const saveButton = document.createElement("button");
    saveButton.type = "submit";
    saveButton.className = "note-save-button";
    saveButton.textContent = "Сохранить";

    noteForm.append(noteInput, noteHint, saveButton);

    const savedNote = document.createElement("div");
    savedNote.className = "saved-note";

    const savedText = document.createElement("p");
    savedText.textContent = note;

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "note-save-button";
    editButton.textContent = "Изменить заметку";

    savedNote.append(savedText, editButton);

    // Если заметка уже есть, сразу показываем её, а поле ввода скрываем.
    noteForm.hidden = Boolean(note);
    savedNote.hidden = !note;

    noteForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const value = noteInput.value.trim();
      const result = onSaveNote(movie, value);

      if (result !== true) {
        noteHint.textContent = value
          ? "Не удалось сохранить заметку. Попробуйте ещё раз."
          : "Введите текст заметки перед сохранением.";
        return;
      }

      // Выводим пользовательский текст только через textContent.
      savedText.textContent = value;
      noteForm.hidden = true;
      savedNote.hidden = false;
    });

    editButton.addEventListener("click", () => {
      noteInput.value = savedText.textContent;
      noteForm.hidden = false;
      savedNote.hidden = true;
      noteInput.focus();
    });

    noteSection.append(noteTitle, noteForm, savedNote);
    copy.append(noteSection);
  }

  copy.append(status);
  layout.append(poster, copy);
  container.append(layout);
}
