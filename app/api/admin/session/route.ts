import { NextRequest, NextResponse } from "next/server";
import {
  checkPassword,
  endSession,
  isAdmin,
  isAdminConfigured,
  startSession,
} from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ authenticated: isAdmin() });
}

export async function POST(req: NextRequest) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "Admin login is not set up. Set ADMIN_PASSWORD (12+ characters) and SUPABASE_SERVICE_ROLE_KEY in Vercel, then redeploy.",
      },
      { status: 503 }
    );
  }
  const body = await req.json().catch(() => null);
  if (!checkPassword(body?.password)) {
    // Slows down password guessing.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }
  startSession();
  return NextResponse.json({ authenticated: true });
}

export async function DELETE() {
  endSession();
  return NextResponse.json({ authenticated: false });
}
