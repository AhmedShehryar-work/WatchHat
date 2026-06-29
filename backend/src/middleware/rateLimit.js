import { RateLimiterMemory } from "rate-limiter-flexible";

/**
 * Basic fallback limiter (MVP version)
 * Later upgrade to Redis store
 */

const createLimiter = (points, duration) =>
  new RateLimiterMemory({
    points,      // number of requests
    duration,    // per seconds
  });

/**
 * Different limits per endpoint
 */
const enrollLimiter = createLimiter(1000, 60); // 1000 req/min
const verifyLimiter = createLimiter(1000, 60); // 1000 req/min

export const enrollLimit = async (req, res, next) => {
  try {
    const key = req.org?.id || req.ip;

    await enrollLimiter.consume(key);
    next();
  } catch (err) {
    return res.status(429).json({
      success: false,
      message: "Too many enroll requests. Slow down.",
    });
  }
};

export const verifyLimit = async (req, res, next) => {
  try {
    const key = req.org?.id || req.ip;

    await verifyLimiter.consume(key);
    next();
  } catch (err) {
    return res.status(429).json({
      success: false,
      message: "Too many verify requests. Slow down.",
    });
  }
};