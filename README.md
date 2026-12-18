# Note.tv

Note.TV is a modern movie and TV series discovery website where users can explore popular films, browse different genres, discover new releases, and save their favorite movies. Built with HTML, CSS, and JavaScript, featuring dynamic movie data powered by the TMDB API, interactive filtering, and a clean, user-friendly interface.

## TMDB API Integration

The app fetches real movie data from the TMDB API. Code is organized in three parts in `api.js`:
`fetchMovies` (data fetching), `cleanMovies` (data cleaning) and `displayCards` (HTML generation).

### Our movie object structure

```js
{ id: 686, title: "The Martian", year: "2015", poster: "https://image.tmdb.org/t/p/w500/abc.jpg", genres: "adventure,comedy" }
```

---

### 1. Popular Movies

**Endpoint:** `https://api.themoviedb.org/3/movie/popular?api_key=YOUR_KEY&page=1`

**Example response structure:**

```json
{
  "page": 1,
  "results": [
    {
      "id": 286217,
      "title": "The Martian",
      "release_date": "2015-09-30",
      "poster_path": "/5BHuvQ6p9kfc091Z8RiFNhCwL4b.jpg",
      "genre_ids": [18, 12, 878],
      "vote_average": 7.7,
      "overview": "..."
    }
  ],
  "total_pages": 500,
  "total_results": 10000
}
```

The movie array is in `results`.

**Transformation example:**

| API data                      | Our movie object                                        |
| ----------------------------- | ------------------------------------------------------- |
| `id: 286217`                  | `id: 286217`                                            |
| `title: "The Martian"`        | `title: "The Martian"`                                  |
| `release_date: "2015-09-30"`  | `year: "2015"`                                          |
| `poster_path: "/5BHuv...jpg"` | `poster: "https://image.tmdb.org/t/p/w500/5BHuv...jpg"` |
| `genre_ids: [12, 35]`         | `genres: "adventure,comedy"`                            |

**Explanation:** The API gives only part of the image path, a full date and genre numbers. `cleanMovies` builds the full poster URL, keeps only the year, converts genre ids into the genre names used by our tabs, and skips movies without a poster.

---

### 2. Search Movies

**Endpoint:** `https://api.themoviedb.org/3/search/movie?api_key=YOUR_KEY&query=batman&page=1`

**Example response structure:** Same as popular movies (`page`, `results`, `total_pages`, `total_results`). The movie array is in `results`, and it is empty (`[]`) when nothing matches.

**Transformation example:** Identical to popular movies:

```js
{ id: 268, title: "Batman", release_date: "1989-06-23", poster_path: "/abc.jpg", genre_ids: [14, 28] }
// becomes
{ id: 268, title: "Batman", year: "1989", poster: "https://image.tmdb.org/t/p/w500/abc.jpg", genres: "fantasy,action" }
```

**Explanation:** Both endpoints return the same response shape, so one `cleanMovies` function and one `displayCards` function handle both. The search term is added with `encodeURIComponent(query)`.

---

### Error and empty handling

- If the request fails (`res.ok` is false or no network), the page shows "Could not load movies."
- If a search has no results, the page shows "No results found for ...".
- Search results replace the movies currently displayed.
