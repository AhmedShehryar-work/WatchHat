# WatchHat AI Service

FastAPI service for face detection, face recognition and antispoof (liveness)
checks. Runs on port `5500` by default and is called by `backend/`.

## Setup

```bash
python -m venv .venv
.venv/Scripts/activate          # Windows
pip install -r requirements.txt
```

### Models

`models/` is gitignored, so weights are provisioned locally:

| Path | Purpose |
|---|---|
| `models/insightface/models/buffalo_l/` | face detection + recognition (auto-downloaded by insightface on first run) |
| `models/spoof/minifasnet_v2.pth` | antispoof weights, fetched with the script below |

```bash
python scripts/fetch_spoof_model.py
```

The antispoof weights come from the official
[MiniFASNetV2 checkpoint](https://github.com/minivision-ai/Silent-Face-Anti-Spoofing)
(`resources/anti_spoof_models/2.7_80x80_MiniFASNetV2.pth`).

> **Do not replace these with an `.onnx`.** The upstream project publishes
> PyTorch checkpoints only; a hand-made export silently changes preprocessing
> assumptions. `models/spoof/minifasnet_v2.onnx` is a leftover export kept for
> reference and is **not** loaded by the service.

## Run

```bash
uvicorn app.main:app --reload --port 5500
```

## Endpoints

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/health` | – | `{"status": "ok"}` |
| POST | `/recognition/enroll` | `file` | bbox, embedding, `live_score` |
| POST | `/recognition/verify` | `file`, `embedding_json` | similarity, matched, `live_score` |
| POST | `/spoof/check` | `file` | `is_live`, `live_score`, `spoof_score`, `threshold`, `class_probabilities` |

## Antispoof notes

* The model was trained on **raw 0–255 pixel values** (the upstream
  `ToTensor` deliberately does *not* divide by 255) and on a non-square crop
  expanded by `scale` from the detector bbox. Both are reproduced in
  `app/services/spoof.py`.
* Class index **1 is `live`**; 0 and 2 are the spoof types. Reading index 0 as
  "live" makes every face report as a spoof.

## Verify

```bash
python tests/verify_spoof.py
python tests/verify_recognition.py
```

`verify_spoof.py` asserts that real faces are accepted (`live >= 0.5`, mean
`>= 0.85`), that a simulated screen replay is rejected, and that non-face
frames are refused.

`verify_recognition.py` asserts the signup/login split: signup returns the
embedding to store, login returns only `similarity` / `matched` / `live_score`
with no embedding and writes no files. The AI service has no database access at
all - only `backend/` persists a face, and only on signup.

Both exit non-zero on failure.

## Configuration

Environment variables (or `ai-service/.env`):

| Variable | Default | Meaning |
|---|---|---|
| `LIVENESS_THRESHOLD` | `0.5` | minimum live probability to accept a face |
| `FACE_MATCH_THRESHOLD` | `0.65` | minimum cosine similarity for a verification match |
| `SPOOF_MODEL_PATH` | `models/spoof/minifasnet_v2.pth` | antispoof checkpoint |
| `CORS_ORIGINS` | `5173`, `5500` on localhost/127.0.0.1 | allowed origins |
