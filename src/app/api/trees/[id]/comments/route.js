import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Comment from "@/models/Comment";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    await connectDB();

    // Fetch all comments for this tree, sorted oldest-first
    const comments = await Comment.find({ tree: id })
      .populate("user", "name image")
      .sort({ createdAt: 1 })
      .lean();

    return NextResponse.json(comments);
  } catch (error) {
    console.error("GET Comments Error:", error);
    return NextResponse.json({ message: "Error fetching comments" }, { status: 500 });
  }
}

export async function POST(req, { params }) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ message: "Login required" }, { status: 401 });
    }

    const body = await req.json();
    const { text, parentId, instantId } = body;

    if (!text || !text.trim()) {
      return NextResponse.json({ message: "Comment text is required" }, { status: 400 });
    }

    await connectDB();

    // Build the comment document
    const commentData = {
      text: text.trim(),
      tree: id,
      user: user.id,
    };

    // Handle reply: inherit parent's instant
    if (parentId) {
      commentData.parent = parentId;
      const parentComment = await Comment.findById(parentId).lean();
      if (parentComment && parentComment.instant) {
        commentData.instant = parentComment.instant;
      }
    } else if (instantId) {
      // Top-level comment with instant selection
      commentData.instant = instantId;
    }

    const comment = await Comment.create(commentData);

    // Return populated comment
    const populated = await Comment.findById(comment._id)
      .populate("user", "name image")
      .lean();

    return NextResponse.json(populated, { status: 201 });
  } catch (error) {
    console.error("POST Comment Error:", error);
    return NextResponse.json({ message: "Error creating comment" }, { status: 500 });
  }
}
