import mongoose from "mongoose";

const TreeSchema = new mongoose.Schema(
  {
    species: { type: String, required: true },
    soilType: { type: String },
    irrigationMethod: { type: String },
    location: {
      type: { type: String, default: "Point" },
      coordinates: { type: [Number], index: "2dsphere" }, // [longitude, latitude]
    },
    locationName: { type: String },
    plantedDate: { type: Date },
    description: { type: String },
    qrCodeUrl: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    visitCount: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

TreeSchema.virtual("instants", {
  ref: "Instant",
  localField: "_id",
  foreignField: "tree",
});

export default mongoose.models.Tree || mongoose.model("Tree", TreeSchema);
