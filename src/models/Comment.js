import mongoose from "mongoose";

const CommentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    tree: { type: mongoose.Schema.Types.ObjectId, ref: "Tree" },
    instant: { type: mongoose.Schema.Types.ObjectId, ref: "Instant" },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: "Comment" },
    text: { type: String, required: true },
  },
  { timestamps: true }
);


export default mongoose.models.Comment || mongoose.model("Comment", CommentSchema);
