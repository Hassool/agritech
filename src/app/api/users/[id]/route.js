import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(req, { params }) {
  try {
    const { id } = await params;
    const admin = await getCurrentUser();
    
    if (!admin || admin.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { role } = await req.json();
    if (!role || !["user", "admin"].includes(role)) {
      return NextResponse.json({ message: "Invalid role" }, { status: 400 });
    }

    await connectDB();
    const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select("-password");
    
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error("PATCH User Error:", error);
    return NextResponse.json({ message: "Error updating user" }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    const admin = await getCurrentUser();
    
    if (!admin || admin.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    
    // Anonymize associated data before deletion
    const Comment = (await import("@/models/Comment")).default;
    const Visit = (await import("@/models/Visit")).default;
    
    await Comment.updateMany({ user: id }, { $set: { user: null } });
    await Visit.updateMany({ user: id }, { $set: { user: null } });

    const user = await User.findByIdAndDelete(id);
    
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "User deleted" });
  } catch (error) {
    console.error("DELETE User Error:", error);
    return NextResponse.json({ message: "Error deleting user" }, { status: 500 });
  }
}
