import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import { Link } from "@/models/Link";

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = await params;
    await connectToDatabase();
    await Link.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
