/** Shared request validation helpers. */

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** True for a canonical uuid string of any version. */
export const isUuid = (value) =>
    typeof value === "string" && UUID_PATTERN.test(value.trim());
