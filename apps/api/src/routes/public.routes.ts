import { Router } from "express";
import { getCoachById, listCoaches } from "../controllers/public.controller";

export const publicRouter = Router();

publicRouter.get("/coaches", listCoaches);
publicRouter.get("/coaches/:id", getCoachById);
