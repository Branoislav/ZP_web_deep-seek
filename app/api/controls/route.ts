import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const controls = await prisma.control.findMany({
    orderBy: { key: "asc" },
  });
  return Response.json(controls);
}
