import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Visit from "@/models/Visit";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const admin = await getCurrentUser();
    
    if (!admin || admin.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const visits = await Visit.find({ user: id })
      .populate("tree", "species locationName")
      .sort({ createdAt: -1 });

    return NextResponse.json(visits);
  } catch (error) {
    console.error("User visits query error:", error);
    return NextResponse.json({ message: "Error fetching user visits" }, { status: 500 });
  }
}
