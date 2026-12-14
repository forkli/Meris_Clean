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

/** Ürün için adım animasyonu ya da sulandırma rehberi çıkarılabiliyor mu? */
export const hasGuide = (usage: string | null) => !!(usageSteps(usage) || mixGuide(usage));

export type MixCase = {
  /** Nerede: "Cam ve aynada" */
  where: string;
  /** Nasıl: "1/2 sulandırıp durulayın" */
  how: string;
  /** Karışımdaki ürün payı (0–1). Kova tarifinde ölçü belli olmadığı için temsilidir. */
  share: number;
  vessel: "cup" | "bucket";
};

const MIX_START = /\s(?=doğrudan|1\/\d|\d+ (?:litre|kova) suya)/;

function mixShare(how: string): number | null {
  if (/^doğrudan/.test(how)) return 1;
  const ratio = how.match(/^1\/(\d+)/);
  if (ratio) return 1 / (1 + Number(ratio[1])); // 1/2: 1 ölçü ürün, 2 ölçü su
  const ml = how.match(/^(\d+) litre suya (\d+) ml/);
  if (ml) return Number(ml[2]) / (Number(ml[1]) * 1000 + Number(ml[2]));
  if (/kova suya/.test(how)) return 0.03;
  return null;
}

/**
 * "Cam ve aynada 1/2 sulandırıp durulayın. Araç içinde 1 litre suya 100 ml." gibi
 * yüzeye göre değişen tarifleri satırlara böler. Her cümle "nerede + nasıl" kalıbına
 * uymuyorsa null döner; sayfa metni olduğu gibi gösterir.
 */
export function mixGuide(usage: string | null): MixCase[] | null {
  const sentences = usage?.split(/\.\s*/).map((s) => s.trim()).filter(Boolean) ?? [];
  if (sentences.length < 2) return null;
  const cases: MixCase[] = [];
  for (const s of sentences) {
    const cut = s.search(MIX_START);
    if (cut < 0) return null;
    const how = s.slice(cut + 1);
    const share = mixShare(how);
    if (share === null) return null;
    cases.push({ where: s.slice(0, cut), how: how.charAt(0).toLocaleUpperCase("tr") + how.slice(1), share, vessel: /kova/.test(how) ? "bucket" : "cup" });
  }
  return cases;
}
