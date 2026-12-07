const API_URL = "https://ghibliapi.vercel.app/films";

export async function fetchMovies(signal) {
  const response = await fetch(API_URL, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Ошибка сервера: ${response.status}`);
  
  }
  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("Сервер вернул неожиданный формат данных.");
  }

  return data.map((film) => ({
    id: film.id,
    title: film.title || "Без названия",
    originalTitle: film.original_title || "",
    description: film.description || "Описание отсутствует.",
    director: film.director || "Не указан",
    producer: film.producer || "Не указан",
    year: Number(film.release_date) || 0,
    score: Number(film.rt_score) || 0,
    image: film.image || "",
    banner: film.movie_banner || "",
    category: "Анимация",
  }));
}

export function getDemoMovies() {
  return [
    {
      id: "demo-1",
      title: "Унесённые призраками",
      originalTitle: "千と千尋の神隠し",
      description:
        "Девочка Тихиро попадает в загадочный мир духов и пытается спасти родителей.",
      director: "Хаяо Миядзаки",
      producer: "Тосио Судзуки",
      year: 2001,
      score: 97,
      image: "",
      category: "Анимация",
    },
    {
      id: "demo-2",
      title: "Мой сосед Тоторо",
      originalTitle: "となりのトトロ",
      description: "Две сестры знакомятся с удивительными лесными существами.",
      director: "Хаяо Миядзаки",
      producer: "Тосио Судзуки",
      year: 1988,
      score: 93,
      image: "",
      category: "Анимация",
    },
    {
      id: "demo-3",
      title: "Ходячий замок",
      originalTitle: "ハウルの動く城",
      description:
        "Софи встречает загадочного волшебника Хаула и отправляется в путешествие.",
      director: "Хаяо Миядзаки",
      producer: "Тосио Судзуки",
      year: 2004,
      score: 87,
      image: "",
      category: "Анимация",
    },
    {
      id: "demo-4",
      title: "Ведьмина служба доставки",
      originalTitle: "魔女の宅急便",
      description:
        "Юная ведьма Кики начинает самостоятельную жизнь в приморском городе.",
      director: "Хаяо Миядзаки",
      producer: "Хаяо Миядзаки",
      year: 1989,
      score: 96,
      image: "",
      category: "Анимация",
    },
  ];
}
