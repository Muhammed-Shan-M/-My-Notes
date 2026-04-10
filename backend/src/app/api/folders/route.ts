import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import { Folder } from "@/models/Folder";

export async function GET() {
  try {
    await connectToDatabase();
    const folders = await Folder.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ folders });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    await connectToDatabase();
    const folder = await Folder.create(body);
    return NextResponse.json({ folder });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
