/**
 * FILE OVERVIEW
 * -------------
 * This file defines the User schema and model for MongoDB using Mongoose.
 *
 * WHAT A "USER" REPRESENTS:
 * - A person using the platform, identified by email.
 * - Has a hashed password (never store plain text).
 * - Has a role:
 *   - "customer": can rent spaces, post requirements.
 *   - "host": can create spaces in addition to everything a customer can do.
 *
 * The User model is consumed by:
 * - user controllers (register, login, profile, becomeHost)
 * - auth middleware (loading req.user by id in token)
 * - space controller (auto-upgrading to host when creating first space)
 */

import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  // Display name of the user (shown in UI and offers/proposals).
  name: {
    type: String,
    required: true
  },
  // Unique email address used for login and identification.
  email: {
    type: String,
    required: true,
    unique: true
  },
  // Phone number for potential contact.
  phone: {
    type: String,
    required: true
  },
  // Hashed password (never store plain-text passwords).
  password: {
    type: String,
    required: true
  },
  // Role controls what features are available server-side and in the UI.
  role: {
    type: String,
    enum: ["customer", "host"],
    default: "customer"
  }
}, { timestamps: true }); // Adds createdAt and updatedAt fields automatically.

const User = mongoose.model("User", userSchema);
export default User;

