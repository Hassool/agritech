import mongoose from "mongoose";

const VisitSchema = new mongoose.Schema(
  {
    tree: { type: mongoose.Schema.Types.ObjectId, ref: "Tree", required: true },
    visitorId: { type: String, required: true }, // Sessions/IP
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // Resolved user if logged in
  },
  { timestamps: true }
);

export default mongoose.models.Visit || mongoose.model("Visit", VisitSchema);
