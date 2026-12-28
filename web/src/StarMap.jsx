const W = 800;
const H = 620;
const CENTER = { x: W / 2, y: H / 2 };
const RINGS = [0.6, 0.4, 0.2, 0];

// Similarity decides how far out a movie sits: 0.7 or more is innermost, 0 or less is the edge.
function distance(score) {
  const t = 1 - Math.min(Math.max(score, 0), 0.7) / 0.7;
  return 0.22 + 0.78 * t;
}
const radii = (score) => ({ rx: 330 * distance(score), ry: 262 * distance(score) });

const overlap = (a, b) =>
  Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1)) *
  Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));

// Try each side of a dot and keep the label where it covers the least.
function placeLabels(nodes) {
  const taken = nodes.map((n) => ({ x1: n.x - 11, x2: n.x + 11, y1: n.y - 11, y2: n.y + 11 }));
  taken.push({ x1: CENTER.x - 95, x2: CENTER.x + 95, y1: CENTER.y - 24, y2: CENTER.y + 50 });
  return nodes.map((n) => {
    const w = n.title.length * (n.rank < 3 ? 10 : 8.4) + 6;
    const options = [
      { dx: 16, dy: 5, anchor: "start", x1: n.x + 14, x2: n.x + 14 + w },
      { dx: -16, dy: 5, anchor: "end", x1: n.x - 14 - w, x2: n.x - 14 },
      { dx: 0, dy: -17, anchor: "middle", x1: n.x - w / 2, x2: n.x + w / 2 },
      { dx: 0, dy: 28, anchor: "middle", x1: n.x - w / 2, x2: n.x + w / 2 },
    ].map((o) => ({ ...o, y1: n.y + o.dy - 15, y2: n.y + o.dy + 5 }));
    const cost = (o) =>
      taken.reduce((sum, box) => sum + overlap(o, box), 0) +
      (o.x1 < 0 || o.x2 > W ? 5000 : 0);
    const best = options.reduce((a, b) => (cost(b) < cost(a) ? b : a));
    taken.push(best);
    return { ...n, label: best };
  });
}

export default function StarMap({ movies, scores, selected, centerLabel, onSelect }) {
  const order = scores
    ? movies.map((_, i) => i).filter((i) => i !== selected).sort((a, b) => scores[b] - scores[a])
    : [];

  const nodes = movies
    .map((movie, i) => {
      // Each movie keeps its own direction, so only its distance changes.
      const angle = ((i * 7) % movies.length) * ((2 * Math.PI) / movies.length) + 0.2;
      const { rx, ry } = radii(scores ? scores[i] : 0);
      const center = i === selected;
      return {
        i,
        title: movie.title,
        rank: scores ? order.indexOf(i) : 99,
        x: center ? CENTER.x : CENTER.x + rx * Math.cos(angle),
        y: center ? CENTER.y : CENTER.y + ry * Math.sin(angle),
      };
    })
    .filter((n) => n.i !== selected);
  const placed = placeLabels([...nodes].sort((a, b) => a.rank - b.rank)).sort((a, b) => a.i - b.i);

  return (
    <svg className="map" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Map of movies by similarity">
      {RINGS.map((score) => {
        const { rx, ry } = radii(score);
        return (
          <g key={score} aria-hidden="true">
            <ellipse className="ring" cx={CENTER.x} cy={CENTER.y} rx={rx} ry={ry} />
            <text className="ring-label" x={CENTER.x} y={CENTER.y + ry + 5} textAnchor="middle">
              {score.toFixed(1)}
            </text>
          </g>
        );
      })}

      {placed.map((n) => (
        <g
          key={n.i}
          className={n.rank < 3 ? "star near" : "star"}
          style={{ transform: `translate(${n.x}px, ${n.y}px)` }}
          role="button"
          tabIndex={scores ? 0 : -1}
          aria-disabled={!scores}
          aria-label={scores ? `${n.title}, similarity ${scores[n.i].toFixed(2)}` : n.title}
          onClick={() => scores && onSelect(n.i)}
          onKeyDown={(e) => {
            if (scores && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              onSelect(n.i);
            }
          }}
        >
          <circle className="hit" r="24" />
          <circle className="dot" r={n.rank < 3 ? 11 : 7} />
          <text x={n.label.dx} y={n.label.dy} textAnchor={n.label.anchor}>
            {n.title}
          </text>
        </g>
      ))}

      {scores && (
        <g className="sun" transform={`translate(${CENTER.x} ${CENTER.y})`} aria-hidden="true">
          <circle r="17" />
          <text y="42" textAnchor="middle">{centerLabel}</text>
        </g>
      )}
    </svg>
  );
}
