import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/role.middleware";
import { createService, deleteService, listMyServices } from "../controllers/services.controller";

export const servicesRouter = Router();

servicesRouter.post("/coach/services", requireAuth, requireRole("coach"), createService);
servicesRouter.get("/coach/services", requireAuth, requireRole("coach"), listMyServices);
servicesRouter.delete("/coach/services/:id", requireAuth, requireRole("coach"), deleteService);
