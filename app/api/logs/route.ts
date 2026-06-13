import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const logs = await prisma.log.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  return Response.json(logs);
}
