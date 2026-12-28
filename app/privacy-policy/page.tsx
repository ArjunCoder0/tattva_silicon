import Legal from "@/components/Legal";
import rows from "@/lib/privacy.json";

export const metadata = { title: "Privacy policy" };
export default function Page() {
  return <Legal rows={rows} />;
}
