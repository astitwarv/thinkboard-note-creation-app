import ratelimit, { authRatelimit } from "../config/upstash.js";

// builds a rate-limit middleware from a limiter + the message to show when blocked
const makeLimiter = (limiter, message) => async (req, res, next) => {
  try {
    const { success } = await limiter.limit(req.ip);   // one bucket per visitor IP
    if (!success) {
      return res.status(429).json({ message });
    }
    next();
  } catch (error) {
    console.error("Rate limit error", error);
    next(error);
  }
};

const rateLimiter = makeLimiter(ratelimit, "Too many requests, please try again later");
export const authLimiter = makeLimiter(authRatelimit, "Too many attempts. Please wait 15 minutes and try again.");

export default rateLimiter;