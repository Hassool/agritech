import mongoose from "mongoose";

const InstantSchema = new mongoose.Schema(
  {
    tree: { type: mongoose.Schema.Types.ObjectId, ref: "Tree", required: true },
    height: { type: Number }, // in cm
    width: { type: Number }, // in cm
    healthStatus: {
      type: String,
      enum: ["Excellent", "Good", "Fair", "Poor", "Critical"],
      default: "Good",
    },
    leafCondition: { type: String },
    notes: { type: String },
    images: [{ type: String }], // Cloudinary URLs
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.models.Instant || mongoose.model("Instant", InstantSchema);
