import { NextResponse } from "next/server";

import { getAuthenticatedUser } from "@/lib/auth/request-auth";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export async function POST(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = (await request.formData()) as unknown as {
      get(name: string): FormDataEntryValue | null;
    };
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Audio file is required" }, { status: 400 });
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const ext = file.name.split(".").pop() || "m4a";
    const fileName = `visit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    // If Supabase Storage env vars are configured, upload to Supabase Storage bucket "visit-audio"
    const supabaseUrl = process.env.SUPABASE_URL?.trim();
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    const bucket = process.env.SUPABASE_AUDIO_BUCKET?.trim() || "visit-audio";

    if (supabaseUrl && supabaseKey) {
      const uploadUrl = `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/${bucket}/${fileName}`;
      const uploadRes = await fetch(uploadUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${supabaseKey}`,
          "Content-Type": file.type || "audio/m4a",
          "x-upsert": "true",
        },
        body: bytes,
      });

      if (!uploadRes.ok) {
        const errText = await uploadRes.text();
        return NextResponse.json({ error: `Supabase upload failed: ${errText}` }, { status: 500 });
      }

      const publicUrl = `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/${bucket}/${fileName}`;
      return NextResponse.json({ audioUrl: publicUrl }, { status: 201 });
    }

    // Local fallback for development when Supabase Storage keys aren't set yet
    const uploadDir = path.join(process.cwd(), "public", "uploads", "audio");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, fileName), bytes);

    return NextResponse.json({ audioUrl: `/uploads/audio/${fileName}` }, { status: 201 });
  } catch (error) {
    console.error("Audio upload error:", error);
    return NextResponse.json({ error: "Failed to upload audio" }, { status: 500 });
  }
}
