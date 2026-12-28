"""Copy the movie list from the notebook into the web app.

Run from the project folder after editing `items` in the notebook:
    python3 scripts/sync_movies.py
"""
import ast
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NOTEBOOK = ROOT / "embeddings.ipynb"
OUTPUT = ROOT / "web" / "src" / "movies.json"


def find_items(notebook):
    for cell in notebook["cells"]:
        source = "".join(cell["source"])
        if cell["cell_type"] != "code" or "items" not in source:
            continue
        try:
            tree = ast.parse(source)
        except SyntaxError:  # cells with commands such as !pip
            continue
        for node in tree.body:
            if isinstance(node, ast.Assign) and any(
                isinstance(t, ast.Name) and t.id == "items" for t in node.targets
            ):
                return ast.literal_eval(node.value)
    raise SystemExit("Could not find the `items` dictionary in the notebook.")


items = find_items(json.loads(NOTEBOOK.read_text(encoding="utf-8")))
movies = [{"title": t, "description": d} for t, d in items.items()]
OUTPUT.write_text(json.dumps(movies, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"Wrote {len(movies)} movies to {OUTPUT.relative_to(ROOT)}")
