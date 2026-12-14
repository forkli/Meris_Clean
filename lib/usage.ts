// Ürünün "nasıl kullanılır" metnini adım adım animasyona çevirir.

export type StepKind = "spray" | "wait" | "wipe";
export type UsageStep = { kind: StepKind; text: string };

const KINDS: [StepKind, RegExp][] = [
  ["spray", /sık/i],
  ["wait", /bekle/i],
  ["wipe", /sil|durula/i],
];

/**
 * Yalnızca "Yüzeye sıkın, 2-3 dakika bekleyin, bezle silin." gibi tek cümlelik,
 * virgülle ayrılmış sık → (bekle) → sil tariflerini adımlara böler. Sulandırma
 * oranı gibi daha uzun tariflerde null döner; sayfa metni olduğu gibi gösterir.
 */
export function usageSteps(usage: string | null): UsageStep[] | null {
  const text = usage?.trim().replace(/\.$/, "");
  if (!text || text.includes(".")) return null;
  const steps: UsageStep[] = [];
  for (const part of text.split(/,\s*/)) {
    const kind = KINDS.find(([, re]) => re.test(part))?.[0];
    if (!kind) return null;
    steps.push({ kind, text: part.charAt(0).toLocaleUpperCase("tr") + part.slice(1) });
  }
  const order = steps.map((s) => s.kind).join(">");
  return order === "spray>wait>wipe" || order === "spray>wipe" ? steps : null;
}

/**
 * Önce/sonra fotoğrafları. Aynı açıdan, aynı ışıkta çekilmiş iki kare gerekir;
 * dosyalar public/img/once-sonra/ altına konur ve ürün slug'ı ile buraya eklenir.
 */
export const BEFORE_AFTER: Record<string, { before: string; after: string; alt: string }> = {};
