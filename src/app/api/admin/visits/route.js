import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Visit from "@/models/Visit";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const visits = await Visit.find()
      .populate("tree", "species locationName")
      .populate("user", "name image")
      .sort({ createdAt: -1 })
      .limit(100);

    return NextResponse.json(visits);
  } catch (error) {
    console.error("Admin visits query error:", error);
    return NextResponse.json({ message: "Error fetching visits" }, { status: 500 });
  }
}
