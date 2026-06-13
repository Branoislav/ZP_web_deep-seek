import { prisma } from "@/lib/prisma";
import { LOG_TYPES } from "@/lib/constants";

export async function POST(request: Request) {
  const body = await request.json();
  const { key } = body;

  if (typeof key !== "string" || !key) {
    return Response.json({ error: "MISSING_KEY" }, { status: 400 });
  }

  const control = await prisma.control.findUnique({ where: { key } });
  if (!control) {
    return Response.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  const newDisabled = !control.disabled;

  await prisma.control.update({
    where: { key },
    data: { disabled: newDisabled },
  });

  await prisma.log.create({
    data: {
      type: newDisabled ? LOG_TYPES.CONTROL_DISABLED : LOG_TYPES.CONTROL_ENABLED,
      page: 4,
      controlKey: key,
    },
  });

  return Response.json({ key, disabled: newDisabled });
}
