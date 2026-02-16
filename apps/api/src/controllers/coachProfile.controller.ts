import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware";
import { CoachProfile } from "../models/CoachProfile";

export async function upsertMyCoachProfile(req: AuthRequest, res: Response) {
  try {
    const coachUserId = req.user?.sub;
    if (!coachUserId) return res.status(401).json({ message: "No autenticado" });

    const { displayName, bio, location, languages } = req.body as {
      displayName?: string;
      bio?: string;
      location?: string;
      languages?: string[];
    };

    if (!displayName?.trim()) {
      return res.status(400).json({ message: "displayName es obligatorio" });
    }

    const profile = await CoachProfile.findOneAndUpdate(
      { userId: coachUserId },
      {
        userId: coachUserId,
        displayName: displayName.trim(),
        bio: bio ?? "",
        location: location ?? "",
        languages: Array.isArray(languages) ? languages : []
      },
      { new: true, upsert: true }
    );

    return res.status(201).json({ profile });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error guardando perfil" });
  }
}

export async function getMyCoachProfile(req: AuthRequest, res: Response) {
  try {
    const coachUserId = req.user?.sub;
    if (!coachUserId) return res.status(401).json({ message: "No autenticado" });

    const profile = await CoachProfile.findOne({ userId: coachUserId });
    if (!profile) return res.status(404).json({ message: "No hay perfil" });

    return res.json({ profile });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error obteniendo perfil" });
  }
}
