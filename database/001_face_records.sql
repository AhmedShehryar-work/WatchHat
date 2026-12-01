-- face_records: one enrolled face per person, many faces per organization.
--
-- `face_id` is issued by the service (`DEFAULT gen_random_uuid()`) when a face is
-- enrolled and returned to the calling organization. The client never chooses
-- it; to replace a person's face it sends back the id it was given.
--
-- Only POST /api/recognition/enroll writes here, through
-- backend/src/db/faceRecords.js:
--   * saveEnrolledFace   - INSERT, issues a new face_id (new person)
--   * updateEnrolledFace - UPDATE by (face_id, organization_id), cannot insert
-- POST /api/recognition/verify (login) reads the stored embedding and never
-- stores the embedding computed from the login image.
--
-- `organization_id` references organizations(id) ON DELETE CASCADE, so removing
-- an organization also removes its stored faces.
--
-- NOTE: the original one-face-per-organization rule (the unique index on
-- organization_id) is removed by 002_many_faces_per_organization.sql. Apply both
-- files, in order.
--
-- Safe to run more than once.

CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS organizations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS face_records (
    face_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL,
    embedding vector NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT face_records_organization_id_fkey
        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
);
