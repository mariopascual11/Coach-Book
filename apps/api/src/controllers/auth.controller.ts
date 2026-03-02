import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models/User";
import { CoachProfile } from "../models/CoachProfile";

function signToken(userId: string, role: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET no está definido en .env");

  return jwt.sign({ sub: userId, role }, secret, { expiresIn: "7d" });
}

export async function register(req: Request, res: Response) {
  try {
    const { email, password, role, coachProfile } = req.body as {
      email?: string;
      password?: string;
      role?: "coach" | "client";
      coachProfile?: { displayName?: string; bio?: string; location?: string; languages?: string[] };
    };

    if (!email || !password || !role) {
      return res.status(400).json({ message: "email, password y role son obligatorios" });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: "El email ya está registrado" });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, passwordHash, role });

    if (role === "coach") {
      const displayName = coachProfile?.displayName?.trim() || user.email.split("@")[0];

      await CoachProfile.updateOne(
        { userId: user._id },
        {
          $set: {
            userId: user._id,
            displayName,
            bio: coachProfile?.bio ?? "",
            location: coachProfile?.location ?? "",
            languages: Array.isArray(coachProfile?.languages) ? coachProfile!.languages : ["es"]
          }
        },
        { upsert: true }
      );
    }

    const token = signToken(user._id.toString(), user.role);
    return res.status(201).json({ token, user: { id: user._id, email: user.email, role: user.role } });
  } catch (err: unknown) {
    const e = err as { code?: number };
    if (e?.code === 11000) {
      return res.status(409).json({ message: "El email ya está registrado" });
    }

    console.error(err);
    return res.status(500).json({ message: "Error en register" });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body as { email?: string; password?: string };

    if (!email || !password) {
      return res.status(400).json({ message: "email y password son obligatorios" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Credenciales inválidas" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Credenciales inválidas" });

    const token = signToken(user._id.toString(), user.role);
    return res.json({ token, user: { id: user._id, email: user.email, role: user.role } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error en login" });
  }
}