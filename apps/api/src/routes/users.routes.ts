import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { me } from "../controllers/users.controller";

export const usersRouter = Router();

usersRouter.get("/me", requireAuth, me);
