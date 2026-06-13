import { prisma } from "@/lib/prisma";
import { CONTROL_TYPES, LOG_TYPES } from "@/lib/constants";

export async function POST(request: Request) {
  const body = await request.json();
  const { page, controlKey } = body;

  if (typeof page !== "number" || !Number.isInteger(page) || page < 1 || page > 3) {
    return Response.json({ error: "INVALID_PAGE" }, { status: 400 });
  }

  if (typeof controlKey !== "string" || !controlKey) {
    return Response.json({ error: "MISSING_CONTROL_KEY" }, { status: 400 });
  }

  const control = await prisma.control.findUnique({ where: { key: controlKey } });
  if (!control) {
    return Response.json({ error: "INVALID_CONTROL_KEY" }, { status: 400 });
  }

  if (control.type !== CONTROL_TYPES.TEXTFIELD) {
    return Response.json({ error: "NOT_A_TEXTFIELD" }, { status: 400 });
  }

  await prisma.log.create({
    data: {
      type: LOG_TYPES.ERROR,
      page,
      controlKey,
    },
  });

  return Response.json({ success: true }, { status: 201 });
}
