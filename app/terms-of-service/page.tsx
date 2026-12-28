import Legal from "@/components/Legal";
import rows from "@/lib/terms.json";

export const metadata = { title: "Terms of service" };
export default function Page() {
  return <Legal rows={rows} />;
}
