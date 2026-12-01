# Backend

Express API that fronts the AI service (`ai-service/`).

```bash
npm install
npm run dev     # nodemon, port from PORT or 5000
npm test        # node --test, no extra dependencies
```

Environment (`.env`): `PORT`, `DATABASE_URI`, `JWT_SECRET`, optional
`AI_SERVICE_URL` (default `http://localhost:5500`).

## Routes

| Method | Path | Body | Writes to Postgres |
|---|---|---|---|
| POST | `/api/recognition/enroll` | `file`, `orgId` | **yes** - inserts one new person |
| PUT | `/api/recognition/faces/:faceId` | `file`, `orgId` | **yes** - updates that person's row |
| POST | `/api/recognition/verify` | `file`, `faceid`, `orgId` | **no** |
| GET | `/health` | - | no |

`enroll` creates a person and returns the `faceid` the service issued; store it
against that person. To replace that person's face, call
`PUT /api/recognition/faces/<faceid>` with the same `orgId` - it updates the row
and never inserts, so an organization accumulates one row per person. An id that
does not belong to the organization answers `404`.

Enrollment never replaces other people's rows: two `enroll` calls with the same
`orgId` produce two rows with two different `faceid` values.

## Face persistence rule

Only signup stores a face. `verify` reads the enrolled embedding, sends it to
the AI service for an in-memory comparison, and returns the result; the probe
embedding from the login image is never written anywhere.

All `face_records` SQL lives in `src/db/faceRecords.js`:

* `saveEnrolledFace` - `INSERT`, issues the `face_id`.
* `updateEnrolledFace` - `UPDATE` scoped to `(face_id, organization_id)`.
* `findEnrolledEmbedding` - read-only.

Routes call exactly one of them: `POST /enroll` -> `saveEnrolledFace`,
`PUT /faces/:faceId` -> `updateEnrolledFace`, `POST /verify` ->
`findEnrolledEmbedding`.

`test/faceRecords.test.mjs` fails if a write statement appears on the login
path, if `INSERT INTO face_records` appears outside that module, if the insert
starts accepting a client-chosen id, or if a third writing export is added.
