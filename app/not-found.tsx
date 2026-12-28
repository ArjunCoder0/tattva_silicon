import Go from "@/components/Go";

export default function NotFound() {
  return <div className="wrap flex min-h-[80svh] flex-col items-start justify-center pt-24"><h1 className="h-page">This page does not exist</h1><p className="lead mt-4">The link may be old. The homepage has everything we do.</p><Go href="/" className="btn btn-gold mt-8">Go to the homepage</Go></div>;
}
