const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  // Get the token from the request header
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Format is "Bearer <token>"

  if (!token) {
    return res.status(401).json({ error: "Access denied. Please log in first." });
  }

  try {
    // Verify the token using the secret from your .env
    const verified = jwt.verify(token, process.env.JWT_SECRET || "supersecret");
    req.user = verified; // This adds your wallet address to the 'req' object
    next(); // Permission granted! Move to the next function.
  } catch (err) {
    res.status(403).json({ error: "Invalid or expired token." });
  }
};

module.exports = verifyToken;