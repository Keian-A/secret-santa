import { NextRequest, NextResponse } from "next/server";
import { findUserById, readUsers, writeUsers } from "@/lib/auth/storage";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = (searchParams.get("userId") || "").trim();
  if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
  const user = await findUserById(userId);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  const { passwordHash, ...safe } = user as any;
  return NextResponse.json(safe);
}

export async function PATCH(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const userId = (body.userId || "").toString().trim();
  const name = (body.name || "").toString().trim();
  if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
  if (!name || name.length < 2) return NextResponse.json({ error: "Name must be at least 2 characters" }, { status: 400 });

  const users = await readUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return NextResponse.json({ error: "User not found" }, { status: 404 });
  users[idx] = { ...users[idx], name };
  await writeUsers(users);
  const { passwordHash, ...safe } = users[idx] as any;
  return NextResponse.json(safe);
}

