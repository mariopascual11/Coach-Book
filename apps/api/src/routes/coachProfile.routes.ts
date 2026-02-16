import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/role.middleware";
import { getMyCoachProfile, upsertMyCoachProfile } from "../controllers/coachProfile.controller";

export const coachProfileRouter = Router();

coachProfileRouter.get("/coach/profile", requireAuth, requireRole("coach"), getMyCoachProfile);
coachProfileRouter.put("/coach/profile", requireAuth, requireRole("coach"), upsertMyCoachProfile);
