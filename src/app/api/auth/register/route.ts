import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth/password";
import { findUserByEmail, newId, readUsers, writeUsers } from "@/lib/auth/storage";

type RegisterBody = {
  name?: string;
  email?: string;
  dob?: string; // YYYY-MM-DD
  password?: string;
};

function isValidEmail(email: string) {
  return /.+@.+\..+/.test(email);
}

function isValidDate(d: string) {
  // simple YYYY-MM-DD check
  return /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d));
}

export async function POST(req: NextRequest) {
  let body: RegisterBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const name = (body.name || "").trim();
  const email = (body.email || "").trim();
  const dob = (body.dob || "").trim();
  const password = body.password ?? "";

  const errors: Record<string, string> = {};
  if (!name || name.length < 2) errors.name = "Name must be at least 2 characters.";
  if (!email || !isValidEmail(email)) errors.email = "Enter a valid email address.";
  if (!dob || !isValidDate(dob)) errors.dob = "Enter a valid date (YYYY-MM-DD).";
  // No password restrictions; allow any length including empty.

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ errors }, { status: 400 });
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    return NextResponse.json({ error: "Email is already registered." }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const user = {
    id: newId(18),
    name,
    email,
    dob,
    passwordHash,
    createdAt: new Date().toISOString(),
    groups: [],
  };

  const users = await readUsers();
  users.push(user);
  await writeUsers(users);

  return NextResponse.json(
    { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt },
    { status: 201 }
  );
}
