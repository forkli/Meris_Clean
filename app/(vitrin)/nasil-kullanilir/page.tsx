import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { UsageGuide } from "@/components/UsageGuide";
import { getProducts } from "@/lib/catalog";
import { toCard } from "@/lib/cards";
import { hasGuide } from "@/lib/usage";

export const metadata: Metadata = {
  title: "Nasıl kullanılır",
  description: "Prolinex temizlik ürünleri hangi yüzeyde nasıl kullanılır, ne kadar sulandırılır.",
};

export default async function NasilKullanilir() {
  const products = (await getProducts()).filter((p) => hasGuide(p.usage));

  return (
    <div style={{ paddingBottom: 120 }}>
      <div className="wrap catalog-head">
        <h1 className="display catalog-title">Nasıl kullanılır</h1>
        <nav className="filters" aria-label="Ürüne git">
          {products.map((p) => <a key={p.slug} className="chip" href={`#${p.slug}`}>{p.name}</a>)}
        </nav>
      </div>

      {products.length === 0 && (
        <p className="wrap lead">Kullanım rehberleri hazırlanıyor. <Link className="link" href="/urunler">Ürünlere dön</Link>.</p>
      )}

      {products.map((p) => {
        const card = toCard(p);
        return (
          <section key={p.slug} id={p.slug} className="guide" aria-labelledby={`${p.slug}-baslik`} style={{ ["--liquid" as string]: p.color }}>
            <div className="wrap">
              <div className="guide-head">
                <Image src={card.image} alt="" width={90} height={120} />
                <div>
                  <h2 id={`${p.slug}-baslik`}>{p.name}</h2>
                  {p.tagline && <p className="muted">{p.tagline}</p>}
                </div>
                <Link className="btn btn-line" href={`/urun/${p.slug}`}>Ürünü incele</Link>
              </div>
              <UsageGuide usage={p.usage} />
            </div>
          </section>
        );
      })}
    </div>
  );
}
