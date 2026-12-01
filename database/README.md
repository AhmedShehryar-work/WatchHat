# Database

Schema for the WatchHat Postgres database. Apply files in order:

```bash
psql "$DATABASE_URI" -f database/001_face_records.sql
psql "$DATABASE_URI" -f database/002_many_faces_per_organization.sql
```

Both files are idempotent, so re-running them is safe.

| File | Purpose |
|---|---|
| `001_face_records.sql` | `organizations` + `face_records` (pgvector embedding, FK with `ON DELETE CASCADE`) |
| `002_many_faces_per_organization.sql` | drops the one-face-per-organization unique index, indexes `organization_id` |

## Face records

`face_records` holds one enrolled face per person; an organization can hold any
number of faces.

* `face_id` (uuid) **is issued by the service** (`DEFAULT gen_random_uuid()`) and
  returned by `POST /api/recognition/enroll`. The client organization never
  chooses it - it stores the id it was given so it can reference that person.
* **Written only by signup**, through `backend/src/db/faceRecords.js`:
  * `saveEnrolledFace` - `INSERT` from `POST /api/recognition/enroll`, issues a
    new `face_id` for a new person.
  * `updateEnrolledFace` - `UPDATE ... WHERE face_id AND organization_id` from
    `PUT /api/recognition/faces/:faceId`, so re-enrolling replaces that person's
    face and cannot create a row or touch another organization's row.
* **Never written by login** (`POST /api/recognition/verify`). The embedding
  computed from the login image exists in memory for the cosine comparison and
  is then discarded.
* `organization_id` references `organizations(id) ON DELETE CASCADE`, so
  removing an organization also removes its stored faces.

The AI service itself is stateless: it never touches a database or writes
embeddings to disk.
