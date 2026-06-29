import jwt from "jsonwebtoken";

/**
 * SDK Auth Middleware
 * Validates JWT issued by /auth/sdk/login
 */
const sdkAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Missing or invalid Authorization header",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Missing token",
      });
    }

    const decoded = jwt.verify(token, process.env.SDK_JWT_SECRET);

    /**
     * Attach org context to request
     */
    req.org = {
      id: decoded.orgId,
      plan: decoded.plan,
    };

    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired SDK token",
    });
  }
};

export default sdkAuth;