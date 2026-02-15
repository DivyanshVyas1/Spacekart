import express from 'express';
import { registerUser,loginUser,logoutUser,becomeHost,getMyProfile} from '../controllers/user.js';
import { isAuthenticated } from '../middleware/auth.js';

const userRouter = express.Router();

userRouter.post('/register', registerUser);
userRouter.post('/login', loginUser);
userRouter.post("/logout",isAuthenticated, logoutUser);
userRouter.post("/become-host",isAuthenticated, becomeHost);
userRouter.get("/profile",isAuthenticated, getMyProfile);

export default userRouter;