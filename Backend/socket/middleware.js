const jwt = require("jsonwebtoken");

/**
 * Socket.IO authentication middleware
 * - Verifies JWT sent via socket.handshake.auth.token
 * - Attaches socket.user = { id, isPremium }
 */
function socketAuth(io) {
  io.use((socket, next) => {
    try {
      /* ------------------ 1. Get token ------------------ */
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication error: No token provided"));
      }

      /* ------------------ 2. Verify token ------------------ */
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      /* ------------------ 3. Validate payload ------------------ */
      if (!decoded || !decoded.id) {
        return next(
          new Error("Authentication error: Invalid token payload")
        );
      }

      /* ------------------ 4. Attach user to socket ------------------ */
      socket.user = {
        id: decoded.id,
        isPremium: decoded.isPremium || false,
      };

      /* ------------------ 5. Allow connection ------------------ */
      next();
    } catch (error) {
      console.error("Socket Auth Error:", error.message);
      return next(new Error("Authentication error"));
    }
  });
}

module.exports = socketAuth;
