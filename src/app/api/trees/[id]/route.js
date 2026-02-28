import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Tree from "@/models/Tree";
import Instant from "@/models/Instant";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    await connectDB();
    const tree = await Tree.findById(id).populate("instants");
    if (!tree) {
      return NextResponse.json({ message: "Tree not found" }, { status: 404 });
    }
    return NextResponse.json(tree);

  } catch (error) {
    return NextResponse.json({ message: "Error fetching tree" }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();
    await connectDB();

    const tree = await Tree.findByIdAndUpdate(id, data, { new: true });

    if (!tree) {
      return NextResponse.json({ message: "Tree not found" }, { status: 404 });
    }

    return NextResponse.json(tree);
  } catch (error) {
    return NextResponse.json({ message: "Error updating tree" }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const tree = await Tree.findByIdAndDelete(id);

    if (!tree) {
      return NextResponse.json({ message: "Tree not found" }, { status: 404 });
    }

    // Also delete associated data
    await Instant.deleteMany({ tree: id });
    const Visit = (await import("@/models/Visit")).default;
    const Comment = (await import("@/models/Comment")).default;
    await Visit.deleteMany({ tree: id });
    await Comment.deleteMany({ tree: id });

    return NextResponse.json({ message: "Tree deleted" });
  } catch (error) {
    return NextResponse.json({ message: "Error deleting tree" }, { status: 500 });
  }
}
