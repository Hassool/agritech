import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Tree from "@/models/Tree";
import Visit from "@/models/Visit";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req, { params }) {
  try {
    const { id } = await params;
    await connectDB();

    // Check if tree exists
    const tree = await Tree.findById(id);
    if (!tree) {
      return NextResponse.json({ message: "Tree not found" }, { status: 404 });
    }

    // Identify visitor
    // If logged in, use user ID, otherwise use IP or session (fallback to 'anonymous')
    const user = await getCurrentUser();
    const visitorId = user ? user.id : (req.headers.get("x-forwarded-for") || "anonymous");

    // Create visit record
    await Visit.create({
      tree: id,
      visitorId: visitorId,
      user: user ? user.id : null
    });

    // Increment tree visit count
    await Tree.findByIdAndUpdate(id, { $inc: { visitCount: 1 } });

    return NextResponse.json({ message: "Visit logged" });
  } catch (error) {
    console.error("Visit logging error:", error);
    return NextResponse.json({ message: "Error logging visit" }, { status: 500 });
  }
}
