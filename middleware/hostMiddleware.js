import User from "../models/user.js";

const hostMiddleware = async (req, res, next) => {
  const user = await User.findById(req.user._id);

  if (!user || user.role !== "host") {
    return res.status(403).json({
      success: false,
      message: "Only hosts can perform this action"
    });
  }

  next();
};

export default hostMiddleware;
