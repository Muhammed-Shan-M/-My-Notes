import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import { Link } from "@/models/Link";
import getMetaData from "metadata-scraper";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const folderId = searchParams.get('folderId');
    
    await connectToDatabase();
    let query = {};
    if (folderId && folderId !== "null" && folderId !== "undefined") {
      query = { folderId };
    }
    const links = await Link.find(query).sort({ createdAt: -1 });
    return NextResponse.json({ links });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    await connectToDatabase();
    
    let metadata;
    try {
      metadata = await getMetaData(body.url);
    } catch (e) {
      console.log("Failed to scrape metadata for", body.url);
    }
    
    const newLinkData = {
      url: body.url,
      folderId: body.folderId !== "null" ? body.folderId : undefined,
      description: body.description || metadata?.description || "",
      title: metadata?.title || body.url,
      imageUrl: metadata?.image || metadata?.icon || "",
    };

    const link = await Link.create(newLinkData);
    return NextResponse.json({ link });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
