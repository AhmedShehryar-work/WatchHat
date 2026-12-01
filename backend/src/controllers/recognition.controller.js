import fastApi from "../config/FastAPI.js";
import Q from "../config/db.js";
import {
    saveEnrolledFace,
    updateEnrolledFace,
    findEnrolledEmbedding,
} from "../db/faceRecords.js";
import { EmbeddingRejected, generateEmbedding } from "../services/aiService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { isUuid } from "../utils/validation.js";

/** Shared validation for the two write routes. */
const validateWriteRequest = (req, res, { knownFace = false }) => {
    const { orgId } = req.body;
    const faceId = knownFace ? req.params.faceId : null;

    if (!req.file) {
        res.status(400).json({
            success: false,
            message: "Image is required",
        });

        return null;
    }

    if (!orgId) {
        res.status(400).json({
            success: false,
            message: "Organization ID is required",
        });

        return null;
    }

    if (!isUuid(orgId)) {
        res.status(400).json({
            success: false,
            message: "Organization ID must be a uuid",
        });

        return null;
    }

    if (knownFace && !isUuid(faceId)) {
        res.status(400).json({
            success: false,
            message: "Face ID must be a uuid",
        });

        return null;
    }

    return { orgId, faceId };
};

/** Ask the AI service for the embedding, mapping rejections to 400. */
const getEmbedding = async (req, res) => {
    try {
        return await generateEmbedding(req.file);
    } catch (err) {
        if (err instanceof EmbeddingRejected) {
            res.status(400).json(err.data);
            return null;
        }

        console.error("FastAPI enroll failed:");
        console.dir(err.response?.data ?? err, { depth: null });

        res.status(500).json({
            success: false,
            message: "Failed to generate face embedding",
        });

        return null;
    }
};

const writeFailed = (res, err) => {
    console.error("Database write failed:");
    console.dir(err, { depth: null });

    return res.status(500).json({
        success: false,
        message: "Failed to save face record",
    });
};

/**
 * POST /recognition/enroll
 * multipart/form-data
 * file
 * orgId
 * plan
 *
 * Enrolls one new person. The service issues the `faceid`; use
 * PUT /recognition/faces/:faceId to replace that person's face later.
 */
export const enrollFace = asyncHandler(async (req, res) => {
    const input = validateWriteRequest(req, res, { knownFace: false });

    if (!input) return;

    const embedding = await getEmbedding(req, res);

    if (!embedding) return;

    let record;

    try {
        record = await saveEnrolledFace(Q, {
            organizationId: input.orgId,
            embedding,
        });
    } catch (err) {
        return writeFailed(res, err);
    }

    return res.status(200).json({
        success: true,
        faceid: record.face_id,
    });
});

/**
 * PUT /recognition/faces/:faceId
 * multipart/form-data
 * file
 * orgId
 * plan
 *
 * Replaces the stored face of a person this service already enrolled. The
 * `faceId` comes from the URL and must belong to the same organization.
 */
export const updateFace = asyncHandler(async (req, res) => {
    const input = validateWriteRequest(req, res, { knownFace: true });

    if (!input) return;

    const embedding = await getEmbedding(req, res);

    if (!embedding) return;

    let record;

    try {
        record = await updateEnrolledFace(Q, {
            faceId: input.faceId,
            organizationId: input.orgId,
            embedding,
        });
    } catch (err) {
        return writeFailed(res, err);
    }

    if (!record) {
        return res.status(404).json({
            success: false,
            message: "Face ID not found for this organization",
        });
    }

    return res.status(200).json({
        success: true,
        faceid: record.face_id,
    });
});

/**
 * POST /recognition/verify
 * multipart/form-data
 * file
 * faceid
 * orgId
 * plan
 *
 * Login. Read-only: the embedding computed from this image is compared in
 * memory and never stored.
 */
export const verifyFace = asyncHandler(async (req, res) => {
    const file = req.file;
    const { faceid, orgId } = req.body;

    if (!file || !faceid || !orgId) {
        return res.status(400).json({
            success: false,
            message: "Image, Face ID and Organization ID are required",
        });
    }

    if (!isUuid(orgId) || !isUuid(faceid)) {
        return res.status(400).json({
            success: false,
            message: "Organization ID and Face ID must be uuids",
        });
    }

    let record;

    try {
        record = await findEnrolledEmbedding(Q, {
            faceId: faceid,
            organizationId: orgId,
        });
    } catch (err) {
        console.error("Database lookup failed:");
        console.dir(err, { depth: null });

        return res.status(500).json({
            success: false,
            message: "Database lookup failed",
        });
    }

    if (!record) {
        return res.status(404).json({
            success: false,
            message: "Face record not found",
        });
    }

    const formData = new FormData();

    formData.append(
        "file",
        new File([file.buffer], file.originalname, {
            type: file.mimetype,
        })
    );

    formData.append(
        "embedding_json",
        record.embedding
    );

    try {
        const response = await fastApi.post(
            "/recognition/verify",
            formData
        );

        if (!response.data.success) {
            return res.status(400).json(response.data);
        }

        return res.status(200).json(response.data);
    } catch (err) {
        console.error("FastAPI verify failed:");
        console.dir(err.response?.data ?? err, { depth: null });

        return res.status(500).json({
            success: false,
            message: "Face verification failed",
        });
    }
});
