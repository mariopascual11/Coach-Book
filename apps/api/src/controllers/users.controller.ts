import type { Response } from "express";
import { User } from "../models/User";
import type { AuthRequest } from "../middleware/auth.middleware";

export async function me(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.sub;
    if (!userId) return res.status(401).json({ message: "No autenticado" });

    const user = await User.findById(userId).select("_id email role createdAt");
    if (!user) return res.status(404).json({ message: "Usuario no encontrado" });

    return res.json({ user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error en /me" });
  }
}
