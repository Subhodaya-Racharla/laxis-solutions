import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/adminAuth";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

const PRODUCT_FIELDS = [
  "name",
  "price",
  "description",
  "image_url",
  "category",
  "in_stock",
  "visible",
];

// What the admin page may change in each table. Anything else is refused.
const TABLES = new Map([
  ["leads", { update: ["contacted"], insert: [] as string[], remove: false }],
  ["orders", { update: ["status"], insert: [] as string[], remove: false }],
  ["products", { update: PRODUCT_FIELDS, insert: PRODUCT_FIELDS, remove: true }],
]);

type Context = { params: { table: string } };

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

function pick(source: unknown, fields: string[]) {
  if (!source || typeof source !== "object") return {};
  return Object.fromEntries(
    Object.entries(source).filter(([key]) => fields.includes(key))
  );
}

function dbError(table: string, message: string) {
  console.error(`Admin ${table} error:`, message);
  return fail("The database request failed.", 500);
}

export async function GET(_req: NextRequest, { params: { table } }: Context) {
  if (!isAdmin()) return fail("Please log in again.", 401);
  if (!TABLES.has(table)) return fail("Not found.", 404);
  const { data, error } = await supabaseAdmin
    .from(table)
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return dbError(table, error.message);
  return NextResponse.json({ data });
}

export async function POST(req: NextRequest, { params: { table } }: Context) {
  if (!isAdmin()) return fail("Please log in again.", 401);
  const rules = TABLES.get(table);
  if (!rules) return fail("Not found.", 404);
  if (!rules.insert.length) return fail("Not allowed.", 405);
  const values = pick(await req.json().catch(() => null), rules.insert);
  if (!Object.keys(values).length) return fail("Nothing to save.", 400);
  const { error } = await supabaseAdmin.from(table).insert([values]);
  if (error) return dbError(table, error.message);
  return NextResponse.json({ success: true });
}

export async function PATCH(req: NextRequest, { params: { table } }: Context) {
  if (!isAdmin()) return fail("Please log in again.", 401);
  const rules = TABLES.get(table);
  if (!rules) return fail("Not found.", 404);
  const id = req.nextUrl.searchParams.get("id");
  const values = pick(await req.json().catch(() => null), rules.update);
  if (!id || !Object.keys(values).length) return fail("Nothing to save.", 400);
  const { error } = await supabaseAdmin.from(table).update(values).eq("id", id);
  if (error) return dbError(table, error.message);
  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest, { params: { table } }: Context) {
  if (!isAdmin()) return fail("Please log in again.", 401);
  const rules = TABLES.get(table);
  if (!rules) return fail("Not found.", 404);
  if (!rules.remove) return fail("Not allowed.", 405);
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return fail("Missing id.", 400);
  const { error } = await supabaseAdmin.from(table).delete().eq("id", id);
  if (error) return dbError(table, error.message);
  return NextResponse.json({ success: true });
}
