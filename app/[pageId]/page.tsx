import { redirect } from "next/navigation";
import { SubpageContent } from "@/components/SubpageContent";
import { AdminContent } from "@/components/AdminContent";

export default async function Page({
  params,
}: {
  params: Promise<{ pageId: string }>;
}) {
  const { pageId } = await params;
  const pageNum = Number(pageId);

  if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > 4) {
    redirect("/1");
  }

  if (pageNum === 4) {
    return <AdminContent key={pageNum} />;
  }

  return <SubpageContent key={pageNum} pageNum={pageNum} />;
}
