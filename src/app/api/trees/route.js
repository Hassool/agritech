import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Tree from "@/models/Tree";
import Instant from "@/models/Instant";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query");
    
    let filter = {};
    if (query) {
      filter = {
        $or: [
          { species: { $regex: query, $options: "i" } },
          { locationName: { $regex: query, $options: "i" } },
          { description: { $regex: query, $options: "i" } },
        ],
      };
    }

    // Populate the latest instant to get images for the thumbnail
    const trees = await Tree.find(filter)
      .populate({
        path: "instants",
        options: { sort: { createdAt: -1 }, limit: 1 }
      })
      .sort({ createdAt: -1 });
    
    return NextResponse.json(trees);
  } catch (error) {
    console.error("GET Trees Error:", error);
    return NextResponse.json({ message: "Error fetching trees" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { 
      species, locationName, soilType, irrigationMethod, plantedDate, description,
      height, width, healthStatus, leafCondition, notes, images
    } = await req.json();

    if ((height && parseFloat(height) <= 0) || (width && parseFloat(width) <= 0)) {
      return NextResponse.json({ message: "Height and width must be positive" }, { status: 400 });
    }
    
    await connectDB();

    // 1. Create the Tree
    const tree = await Tree.create({
      species,
      locationName,
      soilType,
      irrigationMethod,
      plantedDate,
      description,
      createdBy: user.id,
    });

    // 2. Create the initial Instant if growth data is provided
    if (height || width || healthStatus) {
      await Instant.create({
        tree: tree._id,
        height,
        width,
        healthStatus,
        leafCondition,
        notes,
        images: images || [],
        createdBy: user.id,
      });
    }

    return NextResponse.json(tree, { status: 201 });
  } catch (error) {
    console.error("POST Tree Error:", error);
    return NextResponse.json({ message: "Error creating tree" }, { status: 500 });
  }
}

