import { Schema, model } from "mongoose";

const timeRangeSchema = new Schema(
  {
    start: { type: String, required: true }, // "09:00"
    end: { type: String, required: true } // "13:00"
  },
  { _id: false }
);

const availabilityRuleSchema = new Schema(
  {
    coachUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    // 0=Sunday ... 6=Saturday (date-fns usa 0 domingo)
    weekly: {
      type: Map,
      of: [timeRangeSchema],
      default: {}
    },
    timezone: { type: String, default: "Europe/Madrid" }
  },
  { timestamps: true }
);

export const AvailabilityRule = model("AvailabilityRule", availabilityRuleSchema);
