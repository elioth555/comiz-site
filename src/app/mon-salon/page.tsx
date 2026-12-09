import { RoomStudio } from "@/components/RoomStudio";
import { getProduct } from "@/data/catalog";

export const metadata = { title: "Essayer chez moi — CoMiz Furniture" };

function num(v: string | string[] | undefined, fallback: number) {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : fallback;
}

export default async function MonSalonPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const p = typeof sp.p === "string" ? getProduct(sp.p) : undefined;
  const initial = p
    ? {
        slug: p.slug,
        dims: { w: num(sp.w, p.dims.w), d: num(sp.d, p.dims.d), h: num(sp.h, p.dims.h) },
        finish: typeof sp.f === "string" ? sp.f : "origine",
      }
    : undefined;
  return <RoomStudio key={p?.slug ?? "none"} initial={initial} />;
}
