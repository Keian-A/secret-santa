import { promises as fs } from "fs";
import path from "path";

export type UserGroup = {
  id: string; // future group id
  role: "owner" | "member";
};

export type User = {
  id: string;
  name: string;
  email: string;
  dob: string; // YYYY-MM-DD
  passwordHash: string;
  createdAt: string; // ISO datetime
  groups: UserGroup[]; // groups the user created or joined
};

const DATA_DIR = path.join(process.cwd(), ".data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

async function ensureDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch {}
}

export async function readUsers(): Promise<User[]> {
  await ensureDir();
  try {
    const raw = await fs.readFile(USERS_FILE, "utf8");
    if (!raw.trim()) {
      return [];
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      // Backup corrupted file and reset to empty list
      try {
        await fs.writeFile(USERS_FILE + ".bak", raw, "utf8");
      } catch {}
      await fs.writeFile(USERS_FILE, "[]", "utf8");
      return [];
    }
    if (!Array.isArray(parsed)) {
      return [];
    }
    let changed = false;
    const users: User[] = parsed.map((u) => {
      if (!("groups" in u)) {
        changed = true;
        return { ...u, groups: [] } as User;
      }
      return u as User;
    });
    if (changed) {
      // Persist back with the new field to keep data consistent
      const json = JSON.stringify(users, null, 2);
      await fs.writeFile(USERS_FILE, json, "utf8");
    }
    return users;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

// Copy of a user that is safe to send to the client
export function withoutPassword(user: User): Omit<User, "passwordHash"> {
  const safe: Partial<User> = { ...user };
  delete safe.passwordHash;
  return safe as Omit<User, "passwordHash">;
}

export async function findUserById(id: string): Promise<User | undefined> {
  const users = await readUsers();
  return users.find((u) => u.id === id);
}

export async function writeUsers(users: User[]): Promise<void> {
  await ensureDir();
  const json = JSON.stringify(users, null, 2);
  await fs.writeFile(USERS_FILE, json, "utf8");
}

export async function findUserByEmail(email: string): Promise<User | undefined> {
  const users = await readUsers();
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function newId(len = 16): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length: len }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
}
