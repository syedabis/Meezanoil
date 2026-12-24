import { NextResponse } from "next/server";

import { z } from "zod";

import { verifyCredentials } from "@/lib/auth/env-users";
import { createSessionToken, type UserSession } from "@/lib/auth/session";

const loginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid login payload" }, { status: 400 });
    }

    const user = verifyCredentials(parsed.data.email, parsed.data.password);
    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const sessionUser: UserSession = {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
    };

    const token = await createSessionToken(sessionUser, true);

    return NextResponse.json({
      token,
      user: sessionUser,
    });
  } catch {
    return NextResponse.json({ error: "Unable to process login request" }, { status: 500 });
  }
}
