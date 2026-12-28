# Text Embeddings and a Mini Movie Recommender

A beginner-friendly notebook that turns text into vectors, compares texts by meaning, and uses that to recommend movies. It runs locally on a laptop, with no GPU or API key needed.

**[Open the notebook](embeddings.ipynb)**

## How it works

```mermaid
flowchart LR
    A[Movie descriptions] --> B[Embedding model<br/>all-MiniLM-L6-v2]
    B --> C[One vector per movie<br/>384 numbers each]
    D[A movie you like] --> E[Cosine similarity]
    C --> E
    E --> F[Top 3 matches]
```

An embedding model converts text into a fixed-length list of numbers. Texts with similar meanings get similar numbers, so comparing meaning becomes comparing vectors.

## Part 1: Comparing sentences

Each sentence is scored against the question **"What animals make good pets?"**

| Sentence about | Similarity |
|---|---|
| Dogs | 0.482 |
| Cats | 0.395 |
| The Milky Way | 0.003 |

The dog sentence actually says dogs are *not* loyal and friendly, but it still scores highest. Embeddings capture topic well and often miss negation.

## Part 2: Recommending movies

The recommender embeds 16 one-line movie descriptions, then ranks them by similarity to a movie you choose.

```python
recommend("The Godfather")
```

| Recommendation | Similarity |
|---|---|
| Parasite | 0.511 |
| Goodfellas | 0.383 |
| Get Out | 0.310 |

## Run it yourself

You need Python 3.11 or newer. These commands are for macOS and Linux. Run them from this project's folder:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
jupyter lab embeddings.ipynb
```

Skip the first cell, since the packages are already installed, then run the rest in order. The first run downloads the model (about 91 MB).

**Intel Macs:** current PyTorch releases don't support them, so the newest package versions won't install.

## Limitations

- Recommendations depend only on the short descriptions, not on genre, ratings or viewing history.
- With 16 movies, some matches are loose. Low scores mean "closest available", not "similar".

## Built with

- [Sentence Transformers](https://www.sbert.net/)
- [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2)
- [JupyterLab](https://jupyter.org/)
