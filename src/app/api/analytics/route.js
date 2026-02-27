import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Tree from "@/models/Tree";
import Instant from "@/models/Instant";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    
    // Aggregate to get average height per tree from Instants
    const stats = await Instant.aggregate([
      {
        $group: {
          _id: "$tree",
          averageHeight: { $avg: "$height" },
        },
      },
    ]);

    // Fetch trees and their visit counts
    const trees = await Tree.find()
      .select("species locationName visitCount")
      .sort({ visitCount: -1 })
      .limit(20);

    const formattedAnalytics = trees.map(tree => {
      const treeStats = stats.find(s => s._id.toString() === tree._id.toString());
      return {
        _id: tree._id,
        totalVisits: tree.visitCount || 0,
        averageHeight: treeStats?.averageHeight || 0,
        treeInfo: tree
      };
    });

    return NextResponse.json(formattedAnalytics);
  } catch (error) {
    console.error("Analytics Error:", error);
    return NextResponse.json({ message: "Error fetching analytics" }, { status: 500 });
  }
}
