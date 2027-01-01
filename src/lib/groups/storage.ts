import { promises as fs } from "fs";
import path from "path";

export type Member = { userId: string; role: "owner" | "member" };
export type Group = {
  id: string;
  name: string;
  budget?: number;
  revealDate?: string; // ISO date
  inviteCode: string;
  ownerId: string;
  members: Member[];
  createdAt: string; // ISO
  // Mapping from giver userId -> receiver userId when activated
  assignments?: Record<string, string>;
};

const DATA_DIR = path.join(process.cwd(), ".data");
const GROUPS_FILE = path.join(DATA_DIR, "groups.json");

async function ensureDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch {}
}

export async function readGroups(): Promise<Group[]> {
  await ensureDir();
  try {
    const raw = await fs.readFile(GROUPS_FILE, "utf8");
    if (!raw.trim()) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Group[]) : [];
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

export async function writeGroups(groups: Group[]) {
  await ensureDir();
  const json = JSON.stringify(groups, null, 2);
  await fs.writeFile(GROUPS_FILE, json, "utf8");
}

export function newId(len = 16): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length: len }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
}

export function inviteCode(len = 8): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: len }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
}
