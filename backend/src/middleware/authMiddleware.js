import jwt from "jsonwebtoken";

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ message: "No token provided. Access denied." });
    }

    const token = authHeader.startsWith("Bearer ") 
      ? authHeader.split(" ")[1] 
      : authHeader;

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.userId = decoded.id;
    next();
  } catch (error) {
    const message = error.name === "TokenExpiredError" 
      ? "Token expired. Please login again." 
      : "Invalid token. Unauthorized access.";
    res.status(401).json({ message });
  }
};

export default authMiddleware;