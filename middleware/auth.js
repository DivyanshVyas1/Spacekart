/**
 * FILE OVERVIEW
 * -------------
 * This middleware ensures that a request is coming from an authenticated user.
 *
 * HOW IT WORKS:
 * - Reads the "token" cookie set during login/registration.
 * - Verifies the JWT signature using the server's JWT_SECRET.
 * - Loads the corresponding User document from MongoDB.
 * - Attaches that user to `req.user` so controllers know "who is calling".
 * - If the token is missing or invalid, responds with HTTP 401 and stops the request.
 *
 * Any route that should be private must include `isAuthenticated` in its middleware chain.
 */

import jwt from "jsonwebtoken";
import  User  from "../models/user.js";

export const isAuthenticated = async (req, res, next) => {
    // Read the token that was stored in an httpOnly cookie by generateToken().
    const { token } = req.cookies;

    if (!token) {
        return res.status(401).json({
            sucess: false,
            message: "Login first to access this page",
        });
    }
    
    // Decode and verify the token. If verification fails, an error will be thrown.
    const decode = jwt.verify(token, process.env.JWT_SECRET);

    // Look up the full user document for convenience in controllers.
    req.user = await User.findById(decode._id);

    // Hand off control to the next middleware / controller.
    next();
};

