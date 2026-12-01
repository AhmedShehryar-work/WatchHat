import fastApi from "../config/FastAPI.js";

/** The AI service refused the image (no face, spoof, unreadable). */
export class EmbeddingRejected extends Error {
    constructor(data) {
        super(data?.message || "Face embedding rejected");
        this.name = "EmbeddingRejected";
        this.data = data;
    }
}

/**
 * Ask the AI service for the embedding of an uploaded image.
 *
 * The probe embedding is returned to the caller only; nothing here persists it.
 * Signup stores it, verification compares it in memory and discards it.
 */
export const generateEmbedding = async (file) => {
    const formData = new FormData();

    formData.append(
        "file",
        new File([file.buffer], file.originalname, {
            type: file.mimetype,
        })
    );

    const { data } = await fastApi.post("/recognition/enroll", formData);

    if (!data.success) {
        throw new EmbeddingRejected(data);
    }

    return data.embedding;
};
