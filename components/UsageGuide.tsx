import { MixGuide } from "@/components/MixGuide";
import { UsageSteps } from "@/components/UsageSteps";
import { mixGuide, usageSteps } from "@/lib/usage";

/** Kullanım metnine uygun sahneyi seçer: adım animasyonu ya da sulandırma rehberi. */
export function UsageGuide({ usage }: { usage: string | null }) {
  const steps = usageSteps(usage);
  if (steps) return <UsageSteps steps={steps} />;
  const mix = mixGuide(usage);
  return mix ? <MixGuide cases={mix} /> : null;
}
