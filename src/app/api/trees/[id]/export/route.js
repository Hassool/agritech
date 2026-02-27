import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import connectDB from "@/lib/db";
import Tree from "@/models/Tree";
import Instant from "@/models/Instant";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const tree = await Tree.findById(id);
    const instants = await Instant.find({ tree: id }).sort({ createdAt: 1 });


    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Growth Data");

    worksheet.columns = [
      { header: "Date", key: "createdAt", width: 20 },
      { header: "Height (cm)", key: "height", width: 15 },
      { header: "Width (cm)", key: "width", width: 15 },
      { header: "Health Status", key: "healthStatus", width: 15 },
      { header: "Leaf Condition", key: "leafCondition", width: 20 },
      { header: "Notes", key: "notes", width: 30 },
    ];

    instants.forEach((instant) => {
      worksheet.addRow({
        createdAt: instant.createdAt.toLocaleDateString(),
        height: instant.height,
        width: instant.width,
        healthStatus: instant.healthStatus,
        leafCondition: instant.leafCondition,
        notes: instant.notes,
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Disposition": `attachment; filename=tree_${id}_growth.xlsx`,

        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json({ message: "Error exporting data" }, { status: 500 });
  }
}
