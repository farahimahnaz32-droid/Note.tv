// Loads popular movies from TMDB (themoviedb.org). Runs after script.js.
const TMDB_TOKEN = "PASTE_YOUR_READ_ACCESS_TOKEN_HERE";

// TMDB genre numbers -> the names of your genre tabs
const tmdbGenres = {
  28: "action", 12: "adventure", 16: "animation", 35: "comedy",
  80: "crime", 10751: "family", 14: "fantasy"
};

function makeCard(movie) {
  const card = document.createElement("article");
  card.className = "movie-card";

  const img = document.createElement("img");
  img.src = "https://image.tmdb.org/t/p/w500" + movie.poster_path;
  img.alt = movie.title;

  const title = document.createElement("h4");
  title.textContent = movie.title;

  const year = document.createElement("p");
  year.textContent = (movie.release_date || "").slice(0, 4);

  card.append(img, title, year);
  movieGenres[movie.title] = movie.genre_ids.map((id) => tmdbGenres[id]).filter(Boolean);
  addHeart(card);
  return card;
}

async function loadMovies() {
  if (TMDB_TOKEN.startsWith("PASTE")) return; // no token yet: keep your own posters

  const language = { en: "en-US", de: "de-DE", fa: "fa-IR" }[user.lang];

  try {
    const response = await fetch(
      `https://api.themoviedb.org/3/movie/popular?language=${language}&page=1`,
      { headers: { Authorization: `Bearer ${TMDB_TOKEN}`, accept: "application/json" } }
    );
    if (!response.ok) throw new Error("TMDB error " + response.status);
    const data = await response.json();

    cards = data.results.filter((m) => m.poster_path).map(makeCard);
    movieList.replaceChildren(...cards);

    // Update the year list in the filter bar
    const select = $("yearFilter");
    const years = [...new Set(cards.map(yearOf))].filter(Boolean).sort((a, b) => b - a);
    select.length = 1; // keep "All years"
    years.forEach((y) => select.add(new Option(y, y)));

    // TMDB asks sites to show this credit
    const credit = document.createElement("p");
    credit.textContent = "This product uses the TMDB API but is not endorsed or certified by TMDB.";
    credit.style.cssText = "margin-top:24px;text-align:center;font-size:11px;color:var(--text-muted)";
    document.querySelector(".movie-section").append(credit);

    applyFilters();
    show();
  } catch (error) {
    console.error("Could not load movies:", error);
  }
}

loadMovies();