import { Schema, model, Types } from "mongoose";

const coachProfileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", unique: true, required: true },
    displayName: { type: String, required: true, trim: true },
    bio: { type: String, default: "", trim: true },
    location: { type: String, default: "", trim: true },
    languages: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const CoachProfile = model("CoachProfile", coachProfileSchema);
export type CoachProfileDoc = {
  userId: Types.ObjectId;
  displayName: string;
  bio?: string;
  location?: string;
  languages?: string[];
};
