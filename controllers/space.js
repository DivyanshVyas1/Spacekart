/**
 * FILE OVERVIEW
 * -------------
 * Space controller functions.
 *
 * PURPOSE:
 * - Handle CRUD operations for space listings.
 * - Enforce that only the owning host can update/delete their spaces.
 * - Provide endpoints for:
 *   - Discovering spaces (for renters).
 *   - Managing own spaces (for hosts).
 *
 * EXPORTED HANDLERS:
 * - createSpace: host creates a new space listing and becomes a "host" if not already.
 * - getAllSpaces: list all published spaces (for Home/Search pages).
 * - getMySpaces: list the current user's spaces (for Hosting dashboard).
 * - getSpaceById: fetch a single space with host details.
 * - updateSpace: host updates their listing.
 * - deleteSpace: host deletes their listing.
 */

import Space from "../models/space.js";

export const createSpace = async (req, res) => {
  try {
    const {
      title,
      type,
      description,
      address,
      features,
      photos,
      pricing,
      availability
    } = req.body;

    const space = await Space.create({
      host: req.user._id,   // coming from auth middleware
      title,
      type,
      description,
      address,
      features,
      photos,
      pricing,
      availability,
      status: "published"       // explicitly setting draft
    });

    // Automatically set user role to host if they create a space
    if (req.user.role !== "host") {
      const User = (await import("../models/user.js")).default;
      await User.findByIdAndUpdate(req.user._id, { role: "host" });
    }

    res.status(201).json({
      success: true,
      message: "Space created successfully",
      space
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};



export const getAllSpaces = async (req, res) => {
  try {
    const spaces = await Space.find({ status: "published" })
      .populate("host", "name email") // optional but useful
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: spaces.length,
      spaces
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getMySpaces = async (req, res) => {
  try {

    console.log("Cookies:", req.cookies);
    console.log("User:", req.user);

    const spaces = await Space.find({ host: req.user._id });


    res.json({

      success: true,
      count: spaces.length,
      spaces
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getSpaceById = async (req, res) => {
  try {
    const { id } = req.params;

    const space = await Space.findById(id).populate(
      "host",
      "name email"
    );

    if (!space) {
      return res.status(404).json({
        success: false,
        message: "Space not found"
      });
    }

    res.json({
      success: true,
      space
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const updateSpace = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const space = await Space.findById(id);

    if (!space) {
      return res.status(404).json({
        success: false,
        message: "Space not found"
      });
    }

    // Check if user is the host
    if (space.host.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own spaces"
      });
    }

    const {
      title,
      type,
      description,
      address,
      features,
      photos,
      pricing,
      availability,
      status
    } = req.body;

    // Update fields
    if (title !== undefined) space.title = title;
    if (type !== undefined) space.type = type;
    if (description !== undefined) space.description = description;
    if (address !== undefined) space.address = address;
    if (features !== undefined) space.features = features;
    if (photos !== undefined) space.photos = photos;
    if (pricing !== undefined) space.pricing = pricing;
    if (availability !== undefined) space.availability = availability;
    if (status !== undefined) space.status = status;

    await space.save();

    await space.populate("host", "name email");

    res.json({
      success: true,
      message: "Space updated successfully",
      space
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const deleteSpace = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const space = await Space.findById(id);

    if (!space) {
      return res.status(404).json({
        success: false,
        message: "Space not found"
      });
    }

    // Check if user is the host
    if (space.host.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own spaces"
      });
    }

    await Space.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "Space deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

