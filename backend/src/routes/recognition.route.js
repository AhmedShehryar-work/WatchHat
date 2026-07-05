import express from "express";
import {enrollFace, verifyFace} from "../controllers/recognition.controller.js";
import sdkAuth from "../middleware/sdkAuth.js";
import upload from "../middleware/upload.js";
import {enrollLimit, verifyLimit} from "../middleware/rateLimit.js";

const router = express.Router();

router.post("/enroll",
    //sdkAuth,
    enrollLimit,
    upload.single("file"), enrollFace
);

router.post("/verify",
    //sdkAuth,
    verifyLimit,
    upload.single("file"), verifyFace
);

export default router;