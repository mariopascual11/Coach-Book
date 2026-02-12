import type { Response, NextFunction } from "express";
import type { AuthRequest } from "./auth.middleware";

export function requireRole(role: string) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ message: "No autenticado" });
    if (req.user.role !== role) return res.status(403).json({ message: "No autorizado" });
    next();
  };
}
