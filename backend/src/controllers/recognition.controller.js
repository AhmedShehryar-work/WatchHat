import fastApi from "../config/FastAPI.js";
import Q from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * POST /recognition/enroll
 * multipart/form-data
 * file
 * orgId
 * plan
 */
export const enrollFace = asyncHandler(async (req, res) => {
    const file = req.file;
    const { orgId } = req.body;

    if (!file) {
        return res.status(400).json({
            success: false,
            message: "Image is required",
        });
    }

    if (!orgId) {
        return res.status(400).json({
            success: false,
            message: "Organization ID is required",
        });
    }

    const formData = new FormData();

    formData.append(
        "file",
        new File([file.buffer], file.originalname, {
            type: file.mimetype,
        })
    );

    let embedding;

    try {
        const { data } = await fastApi.post(
            "/recognition/enroll",
            formData
        );

        if (!data.success) {
            return res.status(400).json(data);
        }

        embedding = data.embedding;
    } catch (err) {
        console.error("FastAPI enroll failed:");
        console.dir(err.response?.data ?? err, { depth: null });

        return res.status(500).json({
            success: false,
            message: "Failed to generate face embedding",
        });
    }

    let record;

    try {
        [record] = await Q`
            INSERT INTO face_records (
                organization_id,
                embedding
            )
            VALUES (
                ${orgId},
                ${ `[${embedding.join(",")}]`}
            )
            RETURNING face_id;
        `;
    } catch (err) {
        console.error("Database insert failed:");
        console.dir(err, { depth: null });

        return res.status(500).json({
            success: false,
            message: "Failed to save face record",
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

    let record;

    try {
        [record] = await Q`
            SELECT embedding
            FROM face_records
            WHERE face_id = ${faceid}
            AND organization_id = ${orgId}
            LIMIT 1;
        `;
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