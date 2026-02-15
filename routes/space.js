import express from "express";
import { isAuthenticated } from '../middleware/auth.js';
import hostMiddleware from "../middleware/hostMiddleware.js";
import { createSpace,getAllSpaces,getMySpaces,getSpaceById,updateSpace,deleteSpace } from "../controllers/space.js";

const spaceRouter = express.Router();

spaceRouter.post("/create", isAuthenticated,  createSpace);
spaceRouter.get("/all", getAllSpaces);
spaceRouter.get("/my", isAuthenticated, getMySpaces);
spaceRouter.get("/:id", getSpaceById);
spaceRouter.put("/:id", isAuthenticated, updateSpace);
spaceRouter.delete("/:id", isAuthenticated, deleteSpace);

export default spaceRouter;