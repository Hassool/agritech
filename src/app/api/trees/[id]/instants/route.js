import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Instant from "@/models/Instant";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    await connectDB();
    const instants = await Instant.find({ tree: id }).sort({ createdAt: -1 });
    return NextResponse.json(instants);

  } catch (error) {
    return NextResponse.json({ message: "Error fetching instants" }, { status: 500 });
  }
}

export async function POST(req, { params }) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();

    if (parseFloat(data.height) <= 0 || parseFloat(data.width) <= 0) {
      return NextResponse.json({ message: "Height and width must be positive" }, { status: 400 });
    }

    await connectDB();

    const instant = await Instant.create({
      ...data,
      tree: id,
      createdBy: user.id,
    });


    return NextResponse.json(instant, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Error creating instant" }, { status: 500 });
  }
}
