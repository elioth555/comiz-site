import { RoomStudio } from "@/components/RoomStudio";
import { getProduct } from "@/data/catalog";

export const metadata = { title: "Essayer chez moi — CoMiz Furniture Supply" };

export default async function MonSalonPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const p = typeof sp.p === "string" ? getProduct(sp.p) : undefined;
  const w = Number(typeof sp.w === "string" ? sp.w : NaN);
  const initial = p
    ? {
        slug: p.slug,
        w: Number.isFinite(w) && w > 0 ? Math.round(w) : p.dims.w,
        finish: typeof sp.f === "string" ? sp.f : "origine",
        qty: p.category === "chaises" ? 4 : 1,
      }
    : undefined;
  return <RoomStudio key={p?.slug ?? "none"} initial={initial} />;
}
