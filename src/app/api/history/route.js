import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Visit from "@/models/Visit";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    
    // Fetch unique tree visits for the user, latest first
    const visits = await Visit.find({ user: user.id })
      .populate("tree")
      .sort({ createdAt: -1 })
      .limit(50); // Get more than needed to filter uniqueness in memory if necessary, 
                  // but for now, simple list is fine.

    // Filter to unique trees for the history view
    const seenTrees = new Set();
    const uniqueHistory = [];

    for (const visit of visits) {
      if (visit.tree && !seenTrees.has(visit.tree._id.toString())) {
        seenTrees.add(visit.tree._id.toString());
        uniqueHistory.push(visit);
      }
      if (uniqueHistory.length >= 20) break;
    }

    return NextResponse.json(uniqueHistory);
  } catch (error) {
    console.error("History query error:", error);
    return NextResponse.json({ message: "Error fetching history" }, { status: 500 });
  }
}
