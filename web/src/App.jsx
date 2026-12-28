import { useEffect, useMemo, useRef, useState } from "react";
import movies from "./movies.json";
import { encode, loadModel, similarity } from "./embedder.js";
import StarMap from "./StarMap.jsx";

const REPO = "https://github.com/jonathannicolasdev/embeddings-movie-recommender";
const START = Math.max(0, movies.findIndex((m) => m.title === "The Godfather"));

export default function App() {
  const model = useRef(null);
  const latestSearch = useRef(0);
  const [vectors, setVectors] = useState(null);
  const [progress, setProgress] = useState(0);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // What sits in the middle: a movie (by index) or the visitor's own words.
  const [selected, setSelected] = useState(START);
  const [idea, setIdea] = useState(null); // { text, vector }
  const [text, setText] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchFailed, setSearchFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadFailed(false);
    setProgress(0);
    (async () => {
      try {
        const loaded = await loadModel((p) => active && setProgress(p));
        const encoded = await encode(loaded, movies.map((m) => m.description));
        if (!active) return;
        model.current = loaded;
        setVectors(encoded);
      } catch (error) {
        console.error(error);
        if (active) setLoadFailed(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [attempt]);

  const scores = useMemo(() => {
    if (!vectors) return null;
    const query = idea ? idea.vector : vectors[selected];
    return vectors.map((v) => similarity(query, v));
  }, [vectors, idea, selected]);

  const matches = scores
    ? movies
        .map((movie, i) => ({ ...movie, i, score: scores[i] }))
        .filter((m) => m.i !== selected)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
    : [];

  function selectMovie(i) {
    latestSearch.current += 1; // ignore a search that is still running
    setSearching(false);
    setSearchFailed(false);
    setIdea(null);
    setSelected(i);
  }

  async function search(event) {
    event.preventDefault();
    const query = text.trim();
    if (!query || !vectors) return;
    const id = ++latestSearch.current;
    setSearching(true);
    setSearchFailed(false);
    try {
      const [vector] = await encode(model.current, [query]);
      if (id !== latestSearch.current) return;
      setIdea({ text: query, vector });
      setSelected(null);
    } catch (error) {
      console.error(error);
      if (id === latestSearch.current) setSearchFailed(true);
    }
    if (id === latestSearch.current) setSearching(false);
  }

  const percent = Math.round(progress * 100);

  return (
    <main>
      <section className="panel">
        <h1>What kind of story are you in the mood for?</h1>

        <form onSubmit={search}>
          <label htmlFor="idea">Describe it in your own words</label>
          <textarea
            id="idea"
            rows="2"
            maxLength="300"
            placeholder="Robots who start to feel human"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) search(e);
            }}
          />
          <button type="submit" disabled={!vectors || !text.trim() || searching}>
            {searching ? "Finding matches" : "Find matches"}
          </button>
          {searchFailed && <p role="alert">That search didn't work. Try again.</p>}
        </form>

        <label htmlFor="movie">Or start from a movie</label>
        <select
          id="movie"
          value={selected ?? ""}
          disabled={!vectors}
          onChange={(e) => selectMovie(Number(e.target.value))}
        >
          <option value="" disabled>Choose a movie</option>
          {movies.map((m, i) => (
            <option key={m.title} value={i}>{m.title}</option>
          ))}
        </select>

        <div className="results" aria-live="polite">
          {vectors && (
            <>
              <h2>{idea ? "Closest to your idea" : `Closest to ${movies[selected].title}`}</h2>
              <ol>
                {matches.map((m) => (
                  <li key={m.i}>
                    <button type="button" onClick={() => selectMovie(m.i)}>
                      <strong>{m.title}</strong>
                      <span className="score">{m.score.toFixed(2)}</span>
                      <span className="description">{m.description}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </>
          )}
          {!vectors && loadFailed && (
            <div role="alert">
              <p>The language model didn't download. Check your connection, then try again.</p>
              <button type="button" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
            </div>
          )}
        </div>
        {!vectors && !loadFailed && (
          <div className="loading">
            <label htmlFor="download">
              {progress < 1 ? "Downloading the language model" : "Reading the movie descriptions"}
            </label>
            <progress id="download" max="100" value={percent} />
            <p>About 30 MB the first time. Your browser usually keeps it after that.</p>
          </div>
        )}
      </section>

      <section className={scores ? "sky" : "sky waiting"}>
        <StarMap
          movies={movies}
          scores={scores}
          selected={vectors ? selected : null}
          centerLabel={idea ? "Your idea" : movies[selected]?.title}
          onSelect={selectMovie}
        />
        <p className="key">
          Closer to the middle means a more similar story. Direction doesn't mean anything. Select
          a movie to put it in the middle.
        </p>
      </section>

      <footer>
        <p>What you type stays in your browser.</p>
        <a href={`${REPO}/blob/main/embeddings.ipynb`}>See the notebook behind this</a>
        <a href={REPO}>View the code on GitHub</a>
      </footer>
    </main>
  );
}
