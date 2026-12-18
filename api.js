const API_KEY = "84bda4561bab8cd15e21313fb2a0bf16";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_URL = "https://image.tmdb.org/t/p/w500";
const IMG_BIG = "https://image.tmdb.org/t/p/original";
const MAX_PAGES = 500; // TMDB does not serve pages above 500

// TMDB genre id -> the genre names used by your tabs (movies and series)
const GENRES = {
  28: "action", 12: "adventure", 16: "animation", 35: "comedy",
  80: "crime", 10751: "family", 14: "fantasy",
  10759: "action,adventure", 10765: "fantasy"
};

let mediaType = "movie"; // "movie" or "tv"
let currentPage = 1;
let currentQuery = "";
let totalPages = 1;
let scriptLoaded = false;
let requestId = 0; // ignores old responses that arrive late

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* =====================================================
   1. FETCHING: only talks to the API
   ===================================================== */
async function fetchMovies(page = 1, query = "") {
  const url = query
    ? `${BASE_URL}/search/${mediaType}?api_key=${API_KEY}&query=${encodeURIComponent(query)}&page=${page}`
    : `${BASE_URL}/${mediaType}/popular?api_key=${API_KEY}&page=${page}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error("Request failed: " + res.status);
  return res.json(); // { results, total_pages, ... }
}

/* =====================================================
   2. CLEANING: API object -> our movie object
   Same structure for popular AND search:
   { id, title, year, poster, genres }
   ===================================================== */
function cleanMovies(results) {
  return (results || [])
    .filter((m) => m.poster_path)
    .map((m) => ({
      id: m.id,
      title: m.title || m.name || "",
      year: (m.release_date || m.first_air_date || "").slice(0, 4),
      poster: IMG_URL + m.poster_path,
      genres: (m.genre_ids || []).map((id) => GENRES[id]).filter(Boolean).join(",")
    }));
}

/* =====================================================
   3. HTML: only builds and returns the cards HTML
   ===================================================== */
function displayCards(movies) {
  return movies
    .map(
      (movie) => `
        <article class="movie-card" data-genres="${movie.genres}">
          <img src="${movie.poster}" alt="${escapeHtml(movie.title)}">
          <h4>${escapeHtml(movie.title)}</h4>
          <p>${movie.year}</p>
        </article>`
    )
    .join("");
}

/* =====================================================
   4. PUTTING IT TOGETHER
   ===================================================== */
function getMessageBox(row) {
  let box = document.getElementById("message");
  if (!box) {
    box = document.createElement("p");
    box.id = "message";
    box.style.cssText = "text-align:center;margin-top:20px;color:var(--text-muted)";
    row.after(box);
  }
  return box;
}

async function loadMovies() {
  const row = document.querySelector(".movie-row");
  const message = getMessageBox(row);
  const myRequest = ++requestId;
  message.textContent = "";

  try {
    const data = await fetchMovies(currentPage, currentQuery);
    if (myRequest !== requestId) return; // a newer request already started

    totalPages = Math.min(data.total_pages || 1, MAX_PAGES);
    const movies = cleanMovies(data.results);

    // Remove the old static posters
    document.querySelector(".movie-grid")?.replaceChildren();

    row.innerHTML = displayCards(movies);

    if (movies.length === 0) {
      message.textContent = currentQuery
        ? `No results found for "${currentQuery}".`
        : "No movies to show.";
    }
    renderPagination();
  } catch (err) {
    if (myRequest !== requestId) return;
    console.error("TMDB request failed:", err);
    row.innerHTML = "";
    document.querySelector(".pagination").replaceChildren();
    message.textContent = "Could not load movies. Please check your connection and try again.";
  }

  if (!scriptLoaded) {
    // Load script.js only after the cards exist
    scriptLoaded = true;
    const s = document.createElement("script");
    s.src = "script.js";
    document.body.append(s);
  } else if (window.refreshMovies) {
    window.refreshMovies(); // re-add hearts, years and filters for the new cards
  }
}

// ===== SERIES / MOVIES TABS =====
document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const type = link.dataset.type;
    if (!type || type === mediaType) return;
    mediaType = type;
    currentPage = 1;
    document.querySelectorAll(".nav-links a").forEach((a) => a.classList.toggle("active", a === link));
    loadMovies();
  });
});

// ===== PAGES =====
function goToPage(page) {
  currentPage = page;
  loadMovies();
  document.querySelector(".categories").scrollIntoView({ behavior: "smooth" });
}

function renderPagination() {
  const nav = document.querySelector(".pagination");
  nav.replaceChildren();
  if (totalPages <= 1) return;

  const add = (label, page, className = "") => {
    const a = document.createElement("a");
    a.href = "#";
    a.textContent = label;
    if (className) a.className = className;
    a.addEventListener("click", (e) => {
      e.preventDefault();
      goToPage(page);
    });
    nav.append(a);
  };

  // First page, last page, and two pages around the current one
  const pages = new Set([1, totalPages]);
  for (let p = currentPage - 2; p <= currentPage + 2; p++) {
    if (p >= 1 && p <= totalPages) pages.add(p);
  }

  if (currentPage > 1) add("‹", currentPage - 1);
  let previous = 0;
  [...pages].sort((a, b) => a - b).forEach((p) => {
    if (p - previous > 1) {
      const dots = document.createElement("span");
      dots.textContent = "...";
      nav.append(dots);
    }
    add(p, p, p === currentPage ? "current" : "");
    previous = p;
  });
  if (currentPage < totalPages) add("›", currentPage + 1);
}

// ===== SEARCH =====
const searchWrap = document.querySelector(".search-wrap");
const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
let searchTimer;

function runSearch() {
  const query = searchInput.value.trim();
  if (query === currentQuery) return;
  currentQuery = query;
  currentPage = 1;
  loadMovies();
}

if (searchWrap && searchBtn && searchInput) {
  searchBtn.addEventListener("click", () => {
    searchWrap.classList.toggle("open");
    if (searchWrap.classList.contains("open")) searchInput.focus();
  });

  // Search while typing (waits 400 ms after the last key)
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(runSearch, 400);
  });

  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      clearTimeout(searchTimer);
      runSearch();
    }
    if (e.key === "Escape") {
      clearTimeout(searchTimer);
      searchInput.value = "";
      searchWrap.classList.remove("open");
      runSearch();
    }
  });
} else {
  console.error("Search box missing in index.html (.search-wrap, #searchBtn, #searchInput)");
}

// ===== FEATURED: THE NEWEST MOVIE (top of the page) =====
let newest = [];

async function loadFeatured() {
  try {
    const res = await fetch(`${BASE_URL}/movie/now_playing?api_key=${API_KEY}&page=1`);
    if (!res.ok) throw new Error("Request failed: " + res.status);
    const data = await res.json();
    const today = new Date().toISOString().slice(0, 10);

    // Already released, with poster, backdrop and story, newest first
    newest = data.results
      .filter((m) => m.poster_path && m.backdrop_path && m.overview && m.release_date && m.release_date <= today)
      .sort((a, b) => b.release_date.localeCompare(a.release_date));

    if (!newest.length) return;
    renderPremieres();
    await showFeatured(newest[0].id);
  } catch (err) {
    console.error("Featured movie failed, keeping The Martian:", err);
  }
}

async function showFeatured(id) {
  const res = await fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}&append_to_response=videos`);
  if (!res.ok) throw new Error("Request failed: " + res.status);
  const m = await res.json();

  // Background picture of this movie
  if (m.backdrop_path) {
    document.documentElement.style.setProperty("--bg-image", `url("${IMG_BIG + m.backdrop_path}")`);
  }

  const img = document.querySelector(".featured-poster img");
  img.src = IMG_URL + m.poster_path;
  img.alt = m.title + " poster";

  document.querySelector(".movie-info h1").textContent = m.title;
  document.querySelector(".movie-info .year").textContent = (m.release_date || "").slice(0, 4);

  const genres = (m.genres || []).map((g) => g.name).join(", ");
  document.querySelector(".movie-meta").textContent =
    [m.runtime ? m.runtime + " min" : "", genres].filter(Boolean).join(" | ");

  document.querySelector(".rating span:nth-child(2)").textContent = (m.vote_average || 0).toFixed(1);
  document.querySelector(".rating .imdb").textContent = "TMDB";

  // Stop the translation code from putting the old Martian text back
  const description = document.querySelector(".description");
  description.removeAttribute("data-i18n");
  description.textContent = m.overview;

  // Trailer button opens the YouTube trailer
  const trailer = (m.videos?.results || []).find((v) => v.site === "YouTube" && v.type === "Trailer");
  const trailerBtn = document.querySelector(".trailer-btn");
  trailerBtn.disabled = !trailer;
  trailerBtn.onclick = trailer
    ? () => window.open(`https://www.youtube.com/watch?v=${trailer.key}`, "_blank", "noopener")
    : null;

  // Watch button opens the movie page on TMDB
  document.querySelector(".watch-btn").onclick = () =>
    window.open(`https://www.themoviedb.org/movie/${m.id}`, "_blank", "noopener");
}

// The Premieres row shows the next newest movies; click one to feature it
function renderPremieres() {
  const list = document.querySelector(".premiere-list");
  list.replaceChildren();
  newest.slice(0, 6).forEach((m) => {
    const card = document.createElement("div");
    card.className = "premiere-card";

    const img = document.createElement("img");
    img.src = IMG_URL + m.backdrop_path;
    img.alt = "";

    const label = document.createElement("span");
    label.textContent = m.title;

    card.append(img, label);
    card.addEventListener("click", () => {
      showFeatured(m.id).catch(console.error);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    list.append(card);
  });
}

// Show the page once the newest movie and the movie list are ready
const showPage = () => document.body.classList.remove("loading");
Promise.allSettled([loadFeatured(), loadMovies()]).then(showPage);
setTimeout(showPage, 5000); // never stay hidden if TMDB is slow or blocked