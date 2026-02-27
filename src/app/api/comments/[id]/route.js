import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Comment from "@/models/Comment";
import { getCurrentUser } from "@/lib/auth";

export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json({ message: "Login required" }, { status: 401 });
    }

    await connectDB();
    const comment = await Comment.findById(id);

    if (!comment) {
      return NextResponse.json({ message: "Comment not found" }, { status: 404 });
    }

    // Authorization: User is Admin OR Owner of the comment
    const isOwner = comment.user.toString() === user.id;
    const isAdmin = user.role === "admin";

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
    }

    // Function to recursively find and delete all child comments
    const deleteRecursive = async (parentId) => {
      const children = await Comment.find({ parent: parentId });
      for (const child of children) {
        await deleteRecursive(child._id);
      }
      await Comment.findByIdAndDelete(parentId);
    };

    await deleteRecursive(id);

    return NextResponse.json({ message: "Comment and its replies deleted successfully" });
  } catch (error) {
    console.error("Comment deletion error:", error);
    return NextResponse.json({ message: "Error deleting comment" }, { status: 500 });
  }
}
