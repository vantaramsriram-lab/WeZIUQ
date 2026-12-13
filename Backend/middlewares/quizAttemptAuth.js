import jwt from "jsonwebtoken";
import { User } from "../models/user.models.js";

export const authenticateQuizUser = async (req, res, next) => {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Bearer token required" });
  }

  let decoded;
  try {
    decoded = jwt.verify(authorization.slice(7), process.env.JWT_KEY);
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  if (typeof decoded?._id !== "string" || !/^[a-f\d]{24}$/i.test(decoded._id)) {
    return res.status(401).json({ message: "Invalid user ID" });
  }

  try {
    // Quiz attempts only need the account ID for ownership checks.
    const user = await User.exists({ _id: decoded._id });
    if (!user) {
      return res.status(404).json({ message: "User Not Found" });
    }
    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};
