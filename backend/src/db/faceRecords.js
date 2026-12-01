/**
 * The only module allowed to touch the `face_records` table.
 *
 * Keying: `face_id` is issued by this service (`gen_random_uuid()`) when a face
 * is enrolled, and handed back to the client organization. One row is one
 * person's enrolled face, and an organization can hold any number of rows.
 *
 * Rules that keep the table honest:
 *
 * 1. Only the signup handler (`POST /api/recognition/enroll`) writes, through
 *    exactly two operations:
 *      - `saveEnrolledFace`  creates a new person's face and returns the new
 *        `face_id`. The client never chooses that id.
 *      - `updateEnrolledFace` replaces the face of a `face_id` this service
 *        already issued, scoped to the same organization, so one tenant can
 *        never touch another tenant's row. It cannot create rows.
 * 2. `findEnrolledEmbedding` is read-only. It is what the login handler
 *    (`POST /api/recognition/verify`) uses, so a login can never add, change or
 *    delete a stored face - the embedding computed from the login image stays
 *    in memory for the comparison and is then discarded.
 *
 * `test/faceRecords.test.mjs` enforces these invariants.
 */

/** Enroll a new person. The server issues the face_id. */
export const saveEnrolledFace = async (sql, { organizationId, embedding }) => {
    const vector = `[${embedding.join(",")}]`;

    const [record] = await sql`
        INSERT INTO face_records (
            organization_id,
            embedding
        )
        VALUES (
            ${organizationId},
            ${vector}
        )
        RETURNING face_id;
    `;

    return record;
};

/** Replace the face of a person this service already enrolled. Never inserts. */
export const updateEnrolledFace = async (
    sql,
    { faceId, organizationId, embedding },
) => {
    const vector = `[${embedding.join(",")}]`;

    const [record] = await sql`
        UPDATE face_records
        SET embedding = ${vector},
            updated_at = now()
        WHERE face_id = ${faceId}
        AND organization_id = ${organizationId}
        RETURNING face_id;
    `;

    // No row means the face_id does not belong to this organization.
    return record ?? null;
};

/** Read the embedding enrolled for one face of an organization. Never writes. */
export const findEnrolledEmbedding = async (sql, { faceId, organizationId }) => {
    const [record] = await sql`
        SELECT embedding
        FROM face_records
        WHERE face_id = ${faceId}
        AND organization_id = ${organizationId}
        LIMIT 1;
    `;

    return record ?? null;
};
