import { NextResponse } from "next/server";
import { apiError } from "@/lib/api-utils";
import { createAdminSession, isAdminConfigured, verifyAdminCredentials } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    if (!isAdminConfigured()) {
      return NextResponse.json(
        { error: "Admin login is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_SESSION_SECRET." },
        { status: 500 },
      );
    }

    const body = await request.json().catch(() => null);
    const { email, password } = loginSchema.parse(body);

    if (!verifyAdminCredentials(email, password)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await createAdminSession(email);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
