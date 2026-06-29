import express from "express";
import { enrollFace, verifyFace } from "../controllers/recognition.controller.js";
import sdkAuth from "../middleware/sdkAuth.js";
import {
  enrollLimit,
  verifyLimit,
} from "../middleware/rateLimit.js";

const router = express.Router();

router.post("/enroll", sdkAuth, enrollLimit, enrollFace);
router.post("/verify", sdkAuth, verifyLimit, verifyFace);

export default router;