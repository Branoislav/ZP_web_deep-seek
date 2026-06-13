import { prisma } from "@/lib/prisma";
import { isError, LOG_TYPES, makeControlKey } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const pageParam = url.searchParams.get("page");

  if (!pageParam) {
    return Response.json({ error: "MISSING_PAGE" }, { status: 400 });
  }

  const page = Number(pageParam);
  if (!Number.isInteger(page) || page < 1 || page > 3) {
    return Response.json({ error: "INVALID_PAGE" }, { status: 400 });
  }

  const tableControl = await prisma.control.findUnique({
    where: { key: makeControlKey(page, "table") },
  });

  if (tableControl?.disabled) {
    return Response.json({ hidden: true, entries: [] });
  }

  const entries = await prisma.entry.findMany({
    where: { page },
    orderBy: { id: "asc" },
  });

  return Response.json({ hidden: false, entries });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { page: pageParam, text1, text2 } = body;

  if (typeof pageParam !== "number" || !Number.isInteger(pageParam) || pageParam < 1 || pageParam > 3) {
    return Response.json({ error: "INVALID_PAGE" }, { status: 400 });
  }

  if (typeof text1 !== "string" || typeof text2 !== "string") {
    return Response.json({ error: "INVALID_FIELDS" }, { status: 400 });
  }

  const submitControl = await prisma.control.findUnique({
    where: { key: makeControlKey(pageParam, "submitBtn") },
  });

  if (submitControl?.disabled) {
    return Response.json({ error: "SUBMIT_DISABLED" }, { status: 409 });
  }

  if (isError(text1) || isError(text2)) {
    return Response.json({ error: "ERROR_SENTINEL" }, { status: 422 });
  }

  const entry = await prisma.entry.create({
    data: {
      page: pageParam,
      text1,
      text2,
    },
  });

  await prisma.log.create({
    data: {
      type: LOG_TYPES.ENTRY_CREATED,
      page: pageParam,
      controlKey: null,
    },
  });

  return Response.json(entry, { status: 201 });
}
