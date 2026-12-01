/**
 * Guards the rule that only signup-style writes can store a face, that a new
 * face always gets a service-issued id, and that login never writes.
 *
 * Run with: npm test   (node --test, no extra dependencies)
 */

import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import {
    findEnrolledEmbedding,
    saveEnrolledFace,
    updateEnrolledFace,
} from "../src/db/faceRecords.js";
import { isUuid } from "../src/utils/validation.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = resolve(HERE, "..", "src");
const CONTROLLER = join(SRC, "controllers", "recognition.controller.js");
const ROUTES = join(SRC, "routes", "recognition.route.js");
const REPOSITORY = join(SRC, "db", "faceRecords.js");

const WRITE_KEYWORDS = /\b(INSERT|UPDATE|DELETE|TRUNCATE|MERGE|ALTER|DROP|CREATE)\b/i;

const controllerSource = readFileSync(CONTROLLER, "utf8");

/** Source of one exported handler, without the docblock of the next one. */
const handlerSource = (name) => {
    const start = controllerSource.indexOf(`export const ${name}`);

    assert.ok(start > 0, `${name} handler exists`);

    const nextExport = controllerSource.indexOf("\nexport const ", start + 1);

    let end = nextExport === -1 ? controllerSource.length : nextExport;

    const nextDoc = controllerSource.lastIndexOf("/**", end);

    if (nextDoc > start) end = nextDoc;

    return controllerSource.slice(start, end);
};

/** Minimal stand-in for the postgres.js tagged-template client. */
const createSqlSpy = (rows = []) => {
    const calls = [];

    const sql = (strings, ...values) => {
        calls.push({
            text: strings.join("$").replace(/\s+/g, " ").trim(),
            values,
        });

        return Promise.resolve(rows);
    };

    sql.calls = calls;

    return sql;
};

const walk = (directory) =>
    readdirSync(directory).flatMap((entry) => {
        const full = join(directory, entry);

        return statSync(full).isDirectory() ? walk(full) : [full];
    });

test("login lookup only ever issues a SELECT", async () => {
    const sql = createSqlSpy([{ embedding: "[0.1,0.2]" }]);

    const record = await findEnrolledEmbedding(sql, {
        faceId: "face-1",
        organizationId: "org-1",
    });

    assert.equal(sql.calls.length, 1, "one statement per lookup");

    const [{ text }] = sql.calls;

    assert.match(text, /^SELECT /, "statement starts with SELECT");
    assert.doesNotMatch(text, WRITE_KEYWORDS, "login lookup must not write");
    assert.deepEqual(sql.calls[0].values, ["face-1", "org-1"]);
    assert.deepEqual(record, { embedding: "[0.1,0.2]" });
});

test("login lookup returns null when nothing is enrolled", async () => {
    const sql = createSqlSpy([]);

    assert.equal(
        await findEnrolledEmbedding(sql, { faceId: "f", organizationId: "o" }),
        null,
    );
});

test("enrolling a new person lets the database issue the face_id", async () => {
    const sql = createSqlSpy([{ face_id: "face-1" }]);

    const record = await saveEnrolledFace(sql, {
        organizationId: "org-1",
        embedding: [0.5, 0.25],
    });

    const [{ text, values }] = sql.calls;

    assert.match(
        text,
        /INSERT INTO face_records \( organization_id, embedding \)/,
        "the client never supplies the id",
    );
    assert.doesNotMatch(text, /COALESCE|ON CONFLICT/);
    assert.match(text, /RETURNING face_id/);
    assert.deepEqual(values, ["org-1", "[0.5,0.25]"]);
    assert.deepEqual(record, { face_id: "face-1" });
});

test("updating a face is scoped to its organization and cannot insert", async () => {
    const sql = createSqlSpy([{ face_id: "face-1" }]);

    const record = await updateEnrolledFace(sql, {
        faceId: "face-1",
        organizationId: "org-1",
        embedding: [0.9],
    });

    const [{ text, values }] = sql.calls;

    assert.match(text, /^UPDATE face_records/);
    assert.match(text, /WHERE face_id = \$\s*AND organization_id = \$/);
    assert.doesNotMatch(text, /\bINSERT\b/, "the update path cannot create rows");
    assert.deepEqual(values, ["[0.9]", "face-1", "org-1"]);
    assert.deepEqual(record, { face_id: "face-1" });
});

test("updating a face owned by another organization returns null", async () => {
    const sql = createSqlSpy([]);

    assert.equal(
        await updateEnrolledFace(sql, {
            faceId: "face-of-org-1",
            organizationId: "org-2",
            embedding: [0.5],
        }),
        null,
    );
});

test("both write exports are the only writers", async () => {
    const module = await import("../src/db/faceRecords.js");
    const writers = new Set();

    for (const [name, exported] of Object.entries(module)) {
        if (typeof exported !== "function") continue;

        const sql = createSqlSpy([{}]);

        await exported(sql, {
            organizationId: "org-1",
            faceId: "face-1",
            embedding: [0.1],
        });

        if (sql.calls.some((call) => WRITE_KEYWORDS.test(call.text))) {
            writers.add(name);
        }
    }

    assert.deepEqual([...writers].sort(), [
        "saveEnrolledFace",
        "updateEnrolledFace",
    ]);
});

test("enroll creates a face and never takes an id from the client", () => {
    const enroll = handlerSource("enrollFace");

    assert.match(enroll, /saveEnrolledFace/);
    assert.doesNotMatch(
        enroll,
        /updateEnrolledFace|faceId/,
        "enroll only ever creates a new person",
    );
});

test("the update handler replaces a face and cannot create one", () => {
    const update = handlerSource("updateFace");

    assert.match(update, /updateEnrolledFace/);
    assert.doesNotMatch(update, /saveEnrolledFace/, "update must not insert");
    assert.match(update, /knownFace:\s*true/, "the id comes from the URL");
    assert.match(update, /404/, "unknown or foreign id is not found");
});

test("the write validator reads the face id from the URL", () => {
    assert.match(controllerSource, /req\.params\.faceId/);
    assert.match(controllerSource, /knownFace \? req\.params\.faceId : null/);
});

test("the verify handler never writes and never sees a writer", () => {
    const verify = handlerSource("verifyFace");

    assert.doesNotMatch(
        verify,
        WRITE_KEYWORDS,
        "verifyFace must not contain write statements",
    );
    assert.match(verify, /findEnrolledEmbedding/);
    assert.doesNotMatch(verify, /saveEnrolledFace|updateEnrolledFace/);
});

test("the update route is exposed separately from enroll", () => {
    const routes = readFileSync(ROUTES, "utf8");

    assert.match(routes, /router\.post\(\s*"\/enroll"/);
    assert.match(routes, /router\.put\(\s*"\/faces\/:faceId"/, "dedicated update path");
    assert.match(routes, /router\.post\(\s*"\/verify"/);
});

test("only canonical uuids pass validation", () => {
    assert.equal(isUuid("11111111-2222-3333-4444-555555555555"), true);
    assert.equal(isUuid(" 11111111-2222-3333-4444-555555555555 "), true);
    assert.equal(isUuid("11111111222233334444555555555555"), false);
    assert.equal(isUuid("not-a-uuid"), false);
    assert.equal(isUuid(""), false);
    assert.equal(isUuid(undefined), false);
    assert.equal(isUuid(42), false);
});

test("no module writes to face_records outside the repository", () => {
    const hits = walk(SRC).filter((file) => {
        const source = readFileSync(file, "utf8");

        return /INSERT\s+INTO\s+face_records/i.test(source);
    });

    assert.deepEqual(hits, [REPOSITORY]);
});
