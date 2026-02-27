import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Comment from "@/models/Comment";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    await connectDB();
    const comments = await Comment.find({ instant: id })
      .populate("user", "name image")
      .sort({ createdAt: -1 });
    return NextResponse.json(comments);
  } catch (error) {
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

    const { text, parentId } = await req.json();
    await connectDB();

    const comment = await Comment.create({
      text,
      instant: id,
      user: user.id,
      parent: parentId || null,
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Error creating comment" }, { status: 500 });
  }
}
