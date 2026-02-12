import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/role.middleware";
import { getMyCoachProfile, upsertMyCoachProfile } from "../controllers/coach.controller";

export const coachRouter = Router();

coachRouter.get("/coach/profile/me", requireAuth, requireRole("coach"), getMyCoachProfile);
coachRouter.post("/coach/profile", requireAuth, requireRole("coach"), upsertMyCoachProfile);
