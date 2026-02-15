/**
 * FILE OVERVIEW
 * -------------
 * This controller file contains all user-related HTTP handlers:
 * - registerUser: create a new user account.
 * - loginUser: authenticate an existing user and issue a token.
 * - getMyProfile: return the currently logged-in user's data.
 * - logoutUser: clear the auth cookie.
 * - becomeHost: upgrade a regular user to a "host" role.
 *
 * These functions are used by routes in `API/routes/user.js`.
 */

import User from "../models/user.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/feature.js";

/**
 * REGISTER
 * -------
 * POST /users/register
 *
 * Creates a new user document and immediately logs them in by issuing a token.
 * Steps:
 * 1. Check if an account with the same email already exists.
 * 2. Hash the plaintext password using bcrypt.
 * 3. Insert a new User document.
 * 4. Call generateToken to set a cookie and send response.
 */
export const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      phone,
      password: hashedPassword
    });

    generateToken(user, res, 201, "User registered successfully");
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * LOGIN
 * -----
 * POST /users/login
 *
 * Validates user credentials and returns a signed-in session via cookie.
 * Steps:
 * 1. Look up user by email.
 * 2. Compare entered password with hashed password in DB.
 * 3. On success, issue a token with generateToken.
 */
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    generateToken(user, res, 200, "Login successful", user);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PROFILE
 * -------
 * GET /users/profile
 *
 * Relies on isAuthenticated middleware to attach `req.user`.
 * Simply returns that user object back to the client.
 */
export const getMyProfile = async (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user,
    });
};

/**
 * LOGOUT
 * ------
 * POST /users/logout
 *
 * Clears the "token" cookie by setting it to an empty value with an
 * expiration date in the past.
 */
export const logoutUser = (req, res) => {
  res
    .status(200)
    .cookie("token", "", {
      httpOnly: true,
      expires: new Date(0)
    })
    .json({
      success: true,
      message: "Logged out successfully"
    });
};

/**
 * BECOME HOST
 * -----------
 * POST /users/become-host
 *
 * Allows a logged-in user to upgrade their role to "host".
 * This is used in scenarios where the user wants to start listing spaces.
 */
export const becomeHost = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (user.role === "host") {
      return res.status(400).json({ success: false, message: "Already a host" });
    }

    user.role = "host";
    await user.save();

    res.json({
      success: true,
      message: "You are now a host"
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

