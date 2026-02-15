/**
 * FILE OVERVIEW
 * -------------
 * This helper centralizes how we create authentication tokens and attach them
 * to HTTP responses.
 *
 * WHY THIS EXISTS:
 * - Both `registerUser` and `loginUser` need to:
 *   - Generate a JWT that encodes the user's id.
 *   - Store the token in a secure httpOnly cookie.
 *   - Send a JSON response with a consistent shape.
 * - Instead of duplicating that logic in every controller, we keep it here.
 *
 * HOW IT'S USED:
 * - Controllers call `generateToken(user, res, statusCode, message)`.
 * - The function:
 *   1. Signs a JWT with the user's `_id`.
 *   2. Sets a `token` cookie with httpOnly and other options.
 *   3. Sends `{ success, message, user }` to the client.
 */

import jwt from "jsonwebtoken";

export const generateToken = (user, res, statusCode, message) => {
  // Payload is minimal: we only store the user's MongoDB id.
  const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET);

  res
    .status(statusCode)
    .cookie("token", token, {
      // httpOnly prevents client-side JS from reading the cookie (XSS protection)
      httpOnly: true,
      // Token validity: 7 days in milliseconds.
      maxAge: 7 * 24 * 60 * 60 * 1000,
      // "lax" avoids CSRF issues with most navigation-based requests while
      // still allowing same-site requests. For more strict setups, adjust as needed.
      sameSite: "lax",
      // In production behind HTTPS you should set this to true.
      secure: false,
    })
    .json({
      success: true,
      message: `${message}`,
      user,
    });
};

