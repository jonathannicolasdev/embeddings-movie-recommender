<p align="center">
  <img src="banner.svg" alt="Movie Recommender: finding films by meaning, with text embeddings" width="100%">
</p>

<p align="center">
  <a href="https://colab.research.google.com/github/jonathannicolasdev/embeddings-movie-recommender/blob/main/embeddings.ipynb"><img src="https://colab.research.google.com/assets/colab-badge.svg" alt="Open in Colab"></a>
  <img src="https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white" alt="Python 3.11+">
  <img src="https://img.shields.io/badge/Jupyter-Notebook-F37626?logo=jupyter&logoColor=white" alt="Jupyter Notebook">
  <img src="https://img.shields.io/badge/GPU-not_needed-2ea44f" alt="No GPU needed">
</p>

<h3 align="center">Pick one of 16 movies. It finds the ones with the most similar story.</h3>

<p align="center">
  <a href="https://jonathannicolasdev.github.io/embeddings-movie-recommender/"><b>🌌 Try the live app</b></a> ·
  <a href="embeddings.ipynb"><b>📓 View the notebook</b></a> ·
  <a href="#-run-it-yourself"><b>🚀 Run it yourself</b></a> ·
  <a href="#-how-it-works"><b>🧠 How it works</b></a>
</p>

---

## 🍿 See it in action

```python
recommend("The Godfather")
```

| | Recommendation | Similarity | |
|:-:|---|:-:|---|
| 🥇 | **Parasite** | 0.511 | 🟪🟪🟪🟪🟪⬜⬜⬜⬜⬜ |
| 🥈 | **Goodfellas** | 0.383 | 🟪🟪🟪🟪⬜⬜⬜⬜⬜⬜ |
| 🥉 | **Get Out** | 0.310 | 🟪🟪🟪⬜⬜⬜⬜⬜⬜⬜ |

It has no genres, ratings or viewing history. It only compares what each one-line description **means**.

## 🌌 The web app

**[Try it live](https://jonathannicolasdev.github.io/embeddings-movie-recommender/)**: describe a story in your own words, or pick a movie, and see the matches on a star map. The closer a movie is to the middle, the more similar its story.

It's built with React and runs the notebook's model **inside your browser** using Transformers.js. There's no server, and what you type stays on your device. It uses a compressed version of the model, so scores can differ slightly from the notebook.

## 🧠 How it works

```mermaid
flowchart LR
    A["🎬 16 movie<br/>descriptions"] --> B["🤖 Embedding<br/>model"]
    B --> C["🔢 384 numbers<br/>per movie"]
    D["❤️ A movie<br/>you like"] --> E["📐 Cosine<br/>similarity"]
    C --> E
    E --> F["🍿 Top 3<br/>matches"]
    style B fill:#6d4aff,color:#fff,stroke:#6d4aff
    style E fill:#c2185b,color:#fff,stroke:#c2185b
    style F fill:#ffd166,color:#222,stroke:#ffd166
```

An embedding model turns text into a list of numbers. Texts with similar meanings get similar numbers, so comparing meaning becomes comparing numbers.

## 🐶 The model that missed the word "not"

The notebook starts with a smaller test: which sentence best matches **"What animals make good pets?"**

| Sentence | Similarity |
|---|:-:|
| 🐶 Dogs are **not** loyal and friendly domestic animals | **0.482** |
| 🐱 Cats are independent and curious creatures | 0.395 |
| 🌌 The Milky Way contains over 200 billion stars | 0.003 |

The top match says dogs are *not* friendly.

> [!NOTE]
> Embeddings are good at spotting **topic** and often miss **negation**. A high score means "about the same thing", not "agrees with you".

## 🚀 Run it yourself

**In your browser:** click the **Open in Colab** badge at the top of this page.

**On your computer** (macOS or Linux, Python 3.11+):

```bash
git clone https://github.com/jonathannicolasdev/embeddings-movie-recommender.git
cd embeddings-movie-recommender
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
jupyter lab embeddings.ipynb
```

Skip the first cell, then run the rest in order. The first run downloads the model (about 91 MB).

**The web app** (Node.js 22.12 or newer):

```bash
cd web
npm install
npm run dev
```

Changed the movies in the notebook? Run `python3 scripts/sync_movies.py` from the project folder to copy them into the app.

<details>
<summary><b>Using an Intel Mac?</b></summary>
<br>

Current PyTorch releases don't support Intel Macs, so use the Colab option instead.

</details>

## 🛠️ Built with

[Sentence Transformers](https://www.sbert.net/) · [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) · [JupyterLab](https://jupyter.org/) · [React](https://react.dev/) · [Vite](https://vite.dev/) · [Transformers.js](https://huggingface.co/docs/transformers.js)

---

<p align="center">Made by <a href="https://github.com/jonathannicolasdev"><b>Jonathan Nicolas</b></a></p>
