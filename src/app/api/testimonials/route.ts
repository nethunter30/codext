import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import dbConnect from "@/lib/db";
import Testimonial from "@/models/Testimonial";
import { isAuthenticated } from "@/lib/auth";

// Prevent Vercel edge caching — always serve fresh data from MongoDB
export const dynamic = "force-dynamic";

// GET: Public returns active testimonials. ?all=true (authenticated) returns all for admin.
export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const showAll = req.nextUrl.searchParams.get("all") === "true";

    if (showAll) {
      if (!await isAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const testimonials = await Testimonial.find().sort({ createdAt: -1 });
      return NextResponse.json(testimonials);
    }

    const testimonials = await Testimonial.find({ isActive: true }).sort({ createdAt: -1 });
    return NextResponse.json(testimonials);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch testimonials" }, { status: 500 });
  }
}

// Admin POST: Create a new testimonial
export async function POST(req: Request) {
  try {
    if (!await isAuthenticated()) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json();
    const testimonial = await Testimonial.create(body);
    return NextResponse.json(testimonial, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create testimonial" }, { status: 500 });
  }
}
