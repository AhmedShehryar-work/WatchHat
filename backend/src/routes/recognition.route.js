import express from "express";
import { enrollFace, updateFace, verifyFace } from "../controllers/recognition.controller.js";
import sdkAuth from "../middleware/sdkAuth.js";
import upload from "../middleware/upload.js";
import { enrollLimit, verifyLimit } from "../middleware/rateLimit.js";

const router = express.Router();

// Enroll one new person. The service issues the faceid.
router.post("/enroll",
    //sdkAuth,
    enrollLimit,
    upload.single("file"), enrollFace
);

// Replace the stored face of a person we already enrolled.
router.put("/faces/:faceId",
    //sdkAuth,
    enrollLimit,
    upload.single("file"), updateFace
);

// Login: read-only comparison against a stored face.
router.post("/verify",
    //sdkAuth,
    verifyLimit,
    upload.single("file"), verifyFace
);

export default router;
