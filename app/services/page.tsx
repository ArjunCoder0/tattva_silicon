import type { Metadata } from "next";
import ServiceTour from "@/components/ServiceTour";

export const metadata: Metadata = { title: "Services", description: "Custom silicon, robotics and IoT, agentic AI, ERP, cloud, cybersecurity, semiconductor training and placement." };

export default function Services() {
  return <ServiceTour />;
}
