import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import compression from "compression";
import morgan from "morgan";
import dotenv from "dotenv";

import recognitionRoutes from "./routes/recognition.route.js";

dotenv.config();

const app = express();

/**
 * Security layer
 */
app.use(helmet({
    contentSecurityPolicy: {
      useDefaults: true, // start with Helmet defaults
      directives: {
        "default-src": ["'self'"],         // allow resources only from your own domain
        "script-src": ["'self'"],          // only allow JS from your server/bundle
        "style-src": ["'self'", "'unsafe-inline'"], // allow CSS from your server; inline styles if needed
        "img-src": ["'self'", "data:"],    // allow images from server + base64 images
        "connect-src": ["'self'", "http://localhost:5500", "http://localhost:5000", "http://localhost:3000"], // allow API calls to your backend
        "font-src": ["'self'"],             // allow fonts from your server
        "object-src": ["'none'"],           // disable object/embed tags
        "frame-ancestors": ["'none'"],     // prevent clickjacking
      },
    },
  }));



/**
 * Core middlewares
 */
app.use(express.json({ limit: "10mb" })); // important for images
app.use(cookieParser());
app.use(compression());
app.use(morgan("dev"));

/**
 * CORS (SDK will hit this from server-side apps)
 */
app.use(
  cors({
    origin: "http://localhost:5173", // change later
    credentials: true,
  })
);

/**
 * Routes
 */
app.use("/api/recognition", recognitionRoutes);

/**
 * Health check
 */
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

export default app;