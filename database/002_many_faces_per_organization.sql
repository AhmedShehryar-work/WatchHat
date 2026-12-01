-- Many faces per organization, one face per person.
--
-- `face_id` is the person's face key and is issued by the service itself
-- (`face_records.face_id` defaults to `gen_random_uuid()`), then handed to the
-- client organization. Each enrollment adds one row, so an organization can hold
-- as many faces as it has people.
--
-- This supersedes the one-face-per-organization rule from 001: that unique index
-- is dropped. Replacing a person's face is an UPDATE of the row whose face_id
-- the service issued - it never inserts a second row for that person.
--
-- Safe to run more than once.

DROP INDEX IF EXISTS face_records_organization_id_key;

-- Every query is scoped by organization; keep that path indexed now that a
-- single organization owns many rows.
CREATE INDEX IF NOT EXISTS face_records_organization_id_idx
    ON face_records (organization_id);
