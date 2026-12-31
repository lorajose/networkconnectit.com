import type { Metadata } from "next";
import { GrowthDemo } from "./workspace";
export const metadata: Metadata = { title:"Contractor OS · CRM para low voltage", description:"Demo del CRM operativo para integradores de seguridad y redes. Todos los datos son ficticios.", robots:{index:false,follow:false} };
export default function DemoPage() { return <GrowthDemo/>; }
