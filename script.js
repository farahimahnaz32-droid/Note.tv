// Each entry: [English, German, Farsi]
const words = {
  series: ["Series", "Serien", "سریال‌ها"],
  movies: ["Movies", "Filme", "فیلم‌ها"],
  filter: ["Filter", "Filter", "فیلتر"],
  profile: ["Profile", "Profil", "پروفایل"],
  search: ["Search movies...", "Filme suchen...", "جستجوی فیلم..."],
  trailer: ["View the trailer", "Trailer ansehen", "دیدن تریلر"],
  watch: ["Watch the movie", "Film ansehen", "تماشای فیلم"],
  about: [
    document.querySelector(".description").textContent,
    "Bei einer Marsmission wird der Astronaut Mark Watney nach einem heftigen Sturm für tot gehalten und zurückgelassen. Doch er hat überlebt und muss nun mit knappen Vorräten einen Weg finden, der Erde ein Signal zu senden.",
    "در یک مأموریت به مریخ، فضانورد مارک واتنی پس از طوفانی شدید مرده فرض می‌شود و جا می‌ماند. اما او زنده است و باید با آذوقه‌ای اندک راهی برای خبر دادن به زمین پیدا کند.",
  ],
  premieres: ["Premieres", "Premieren", "تازه‌ها"],
  recent: ["Recently added", "Neu hinzugefügt", "تازه اضافه‌شده"],
  popular: ["Popular", "Beliebt", "محبوب"],
  fantasy: ["Fantasy", "Fantasy", "فانتزی"],
  action: ["Action", "Action", "اکشن"],
  adventure: ["Adventure", "Abenteuer", "ماجراجویی"],
  comedy: ["Comedy", "Komödie", "کمدی"],
  crime: ["Crime", "Krimi", "جنایی"],
  animation: ["Animation", "Animation", "انیمیشن"],
  family: ["Family", "Familie", "خانوادگی"],
  more: ["more", "mehr", "بیشتر"],
  photo: ["Change photo", "Foto ändern", "تغییر عکس"],
  name: ["Name", "Name", "نام"],
  email: ["Email", "E-Mail", "ایمیل"],
  bio: ["About me", "Über mich", "درباره من"],
  language: ["Language", "Sprache", "زبان"],
  appearance: ["Appearance", "Darstellung", "ظاهر"],
  night: ["Night", "Nacht", "شب"],
  day: ["Day", "Tag", "روز"],
  genre: ["Favorite genre", "Lieblingsgenre", "ژانر مورد علاقه"],
  subtitles: ["Subtitle language", "Untertitelsprache", "زبان زیرنویس"],
  notify: [
    "Tell me about new movies",
    "Über neue Filme informieren",
    "خبرم کن از فیلم‌های جدید",
  ],
  watchlist: ["My watchlist", "Meine Merkliste", "لیست تماشای من"],
  empty: [
    "Tap ♡ on a poster to add a movie.",
    "Tippe auf ♡, um einen Film hinzuzufügen.",
    "برای افزودن فیلم روی ♡ بزن.",
  ],
  reset: ["Reset profile", "Profil zurücksetzen", "پاک کردن پروفایل"],
  allYears: ["All years", "Alle Jahre", "همه سال‌ها"],
  year: ["Year", "Jahr", "سال"],
  sort: ["Sort by", "Sortieren", "مرتب‌سازی"],
  original: ["Default", "Standard", "پیش‌فرض"],
  newest: ["Newest", "Neueste", "جدیدترین"],
  oldest: ["Oldest", "Älteste", "قدیمی‌ترین"],
  az: ["A to Z", "A bis Z", "الفبایی"],
  clear: ["Clear filters", "Filter löschen", "حذف فیلترها"],
  none: [
    "No movies match these filters.",
    "Keine Filme gefunden.",
    "فیلمی با این فیلترها پیدا نشد.",
  ],
};

const $ = (id) => document.getElementById(id);
const fields = [
  "name",
  "email",
  "bio",
  "lang",
  "mode",
  "genre",
  "subs",
  "notify",
];
const defaults = {
  name: "",
  email: "",
  bio: "",
  lang: "en",
  mode: "dark",
  genre: "action",
  subs: "en",
  notify: false,
  photo: "",
  list: [],
};

let user = { ...defaults };
try {
  user = { ...user, ...JSON.parse(localStorage.getItem("noteUser")) };
} catch {}

function save() {
  try {
    localStorage.setItem("noteUser", JSON.stringify(user));
  } catch {}
}

function show() {
  const i = ["en", "de", "fa"].indexOf(user.lang);
  document.documentElement.lang = user.lang;
  document.documentElement.dir = user.lang === "fa" ? "rtl" : "ltr";
  document.documentElement.dataset.theme = user.mode;
  $("themeBtn").textContent = user.mode === "dark" ? "☀" : "☾";
  document
    .querySelectorAll("[data-i18n]")
    .forEach((el) => (el.textContent = words[el.dataset.i18n][i]));
  $("searchInput").placeholder = words.search[i];

  fields.forEach((f) => {
    if (f === "notify") $(f).checked = user[f];
    else $(f).value = user[f];
  });

  document.querySelectorAll(".avatar").forEach((a) => {
    a.style.backgroundImage = user.photo ? `url(${user.photo})` : "";
    a.textContent = user.photo ? "" : (user.name[0] || "N").toUpperCase();
  });

  document.querySelectorAll(".save-btn").forEach((b) => {
    const saved = user.list.includes(b.dataset.title);
    b.textContent = saved ? "♥" : "♡";
    b.setAttribute("aria-pressed", saved);
  });

  $("watchlist").replaceChildren(
    ...(user.list.length ? user.list : [words.empty[i]]).map((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      return li;
    }),
  );
}

function update(changes) {
  Object.assign(user, changes);
  save();
  show();
}

// Add a heart button to every poster that does not have one yet
function addHearts() {
  document.querySelectorAll(".movie-card").forEach((card) => {
    if (card.querySelector(".save-btn")) return;
    const btn = document.createElement("button");
    btn.className = "save-btn";
    btn.dataset.title = card.querySelector("h4").textContent;
    btn.setAttribute("aria-label", "Watchlist: " + btn.dataset.title);
    btn.onclick = () => {
      const t = btn.dataset.title;
      update({
        list: user.list.includes(t)
          ? user.list.filter((x) => x !== t)
          : [...user.list, t],
      });
    };
    card.append(btn);
  });
}

$("profileBtn").onclick = () => $("profilePanel").showModal();
$("closeBtn").onclick = () => $("profilePanel").close();
$("themeBtn").onclick = () =>
  update({ mode: user.mode === "dark" ? "light" : "dark" });
$("resetBtn").onclick = () => {
  if (confirm("Reset profile?")) update({ ...defaults });
};

fields.forEach((f) => {
  $(f).onchange = (e) =>
    update({ [f]: f === "notify" ? e.target.checked : e.target.value });
});

// Shrink the chosen photo so it fits in browser storage
$("photo").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const img = await createImageBitmap(file);
  const size = Math.min(img.width, img.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 160;
  canvas
    .getContext("2d")
    .drawImage(
      img,
      (img.width - size) / 2,
      (img.height - size) / 2,
      size,
      size,
      0,
      0,
      160,
      160,
    );
  update({ photo: canvas.toDataURL("image/jpeg", 0.85) });
};

// Gnre tan and filters
// Used only for the old static posters (TMDB movies bring their own genres)
const movieGenres = {
  "Emily in Paris": ["comedy"],
  Barbie: ["comedy", "adventure", "fantasy"],
  "Harry Potter": ["fantasy", "adventure", "family"],
  Hope: ["family"],
  "Breaking Bad": ["crime"],
  "F.R.I.E.N.D.S": ["comedy"],
  "Cabrine Pirates": ["action", "adventure"],
  Avatar: ["action", "adventure", "fantasy"],
  "Captain America: Civil War": ["action", "adventure"],
  "Neighbors 2: Sorority Rising": ["comedy"],
  "The Nice Guys": ["action", "comedy", "crime"],
  "The Jungle Book": ["adventure", "family", "fantasy"],
  "Money Monster": ["crime"],
  "The Darkness": [],
  Zootopia: ["animation", "family", "comedy", "adventure", "crime"],
};

// Put all posters into one grid so filtering leaves no gaps
const movieList = document.querySelector(".movie-row");
const secondGrid = document.querySelector(".movie-grid");
if (secondGrid) {
  movieList.append(...secondGrid.children);
  secondGrid.remove();
}

let cards = [];
const titleOf = (card) => card.querySelector("h4").textContent;
const yearOf = (card) => Number(card.querySelector("p").textContent);
const tabs = [...document.querySelectorAll(".category-links a")];
let activeGenre = "popular"; // "popular" shows every movie

// Build the filter bar under the genre tabs
const filterBar = document.createElement("div");
filterBar.hidden = true;
const boxStyle =
  "padding:7px 10px;border-radius:8px;border:1px solid var(--border);background:var(--surface);color:var(--text)";
filterBar.innerHTML = `
  <div style="display:flex;flex-wrap:wrap;align-items:center;gap:16px;padding:14px 10%;background:var(--panel);font-size:12px">
    <label><span data-i18n="year"></span>
      <select id="yearFilter" style="${boxStyle}"></select>
    </label>
    <label><span data-i18n="sort"></span>
      <select id="sortFilter" style="${boxStyle}">
        <option value="original" data-i18n="original"></option>
        <option value="newest" data-i18n="newest"></option>
        <option value="oldest" data-i18n="oldest"></option>
        <option value="az" data-i18n="az"></option>
      </select>
    </label>
    <button type="button" id="clearFilters" data-i18n="clear" style="${boxStyle};cursor:pointer"></button>
  </div>`;
document.querySelector(".categories").after(filterBar);

const noResults = document.createElement("p");
noResults.dataset.i18n = "none";
noResults.hidden = true;
movieList.after(noResults);

// Fill the year list from the movies that are on the page now
function buildYears() {
  const select = $("yearFilter");
  const keep = select.value || "all";
  const years = [...new Set(cards.map(yearOf))]
    .filter(Boolean)
    .sort((a, b) => b - a);

  const all = document.createElement("option");
  all.value = "all";
  all.dataset.i18n = "allYears";

  select.replaceChildren(
    all,
    ...years.map((y) => {
      const option = document.createElement("option");
      option.textContent = y;
      return option;
    }),
  );
  select.value = years.includes(Number(keep)) ? keep : "all";
}

function applyFilters() {
  const year = $("yearFilter").value;
  const sort = $("sortFilter").value;

  const sorted = [...cards];
  if (sort === "newest") sorted.sort((a, b) => yearOf(b) - yearOf(a));
  if (sort === "oldest") sorted.sort((a, b) => yearOf(a) - yearOf(b));
  if (sort === "az")
    sorted.sort((a, b) => titleOf(a).localeCompare(titleOf(b)));

  sorted.forEach((card) => {
    const genres = card.dataset.genres
      ? card.dataset.genres.split(",")
      : movieGenres[titleOf(card)] || [];
    const genreOk = activeGenre === "popular" || genres.includes(activeGenre);
    const yearOk = year === "all" || yearOf(card) === Number(year);
    card.hidden = !(genreOk && yearOk);
    movieList.append(card);
  });

  noResults.hidden = cards.some((card) => !card.hidden);
}

function setGenre(genre) {
  activeGenre = genre;
  tabs.forEach((tab) =>
    tab.classList.toggle("selected", tab.dataset.i18n === genre),
  );
  applyFilters();
}

tabs.forEach((tab) => {
  tab.addEventListener("click", (e) => {
    e.preventDefault();
    setGenre(tab.dataset.i18n);
  });
});

// Both "Filter" buttons open and close the filter bar
document
  .querySelectorAll('.nav-actions a[data-i18n="filter"], .categories .filter')
  .forEach((button) => {
    button.addEventListener("click", (e) => {
      e.preventDefault();
      filterBar.hidden = !filterBar.hidden;
      if (!filterBar.hidden) filterBar.scrollIntoView({ block: "center" });
    });
  });

$("yearFilter").addEventListener("change", applyFilters);
$("sortFilter").addEventListener("change", applyFilters);
$("clearFilters").addEventListener("click", () => {
  $("yearFilter").value = "all";
  $("sortFilter").value = "original";
  setGenre("popular");
});

// Choosing a favorite genre in the profile also filters the movies
$("genre").addEventListener("change", (e) => setGenre(e.target.value));

// api.js calls this every time new movies (a new page or a search) are on the page
window.refreshMovies = function () {
  cards = [...movieList.children];
  addHearts();
  buildYears();
  applyFilters();
  show();
};

window.refreshMovies();
