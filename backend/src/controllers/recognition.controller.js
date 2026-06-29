import fastApi from "../config/fastapi.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * POST /recognition/enroll
 * body: image
 */
export const enrollFace = asyncHandler(async (req, res) => {
  const { image } = req.body;

  if (!image) {
    return res.status(400).json({
      success: false,
      message: "Image is required",
    });
  }

  const response = await fastApi.post("/recognition/enroll", {
    image,
    orgId: req.orgId, // from sdk auth middleware later
  });

  return res.status(200).json(response.data);
});

/**
 * POST /recognition/verify
 * body: image, uuid
 */
export const verifyFace = asyncHandler(async (req, res) => {
  const { image, uuid } = req.body;

  if (!image || !uuid) {
    return res.status(400).json({
      success: false,
      message: "Image and UUID are required",
    });
  }

  const response = await fastApi.post("/recognition/verify", {
    image,
    uuid,
    orgId: req.orgId,
  });

  return res.status(200).json(response.data);
});