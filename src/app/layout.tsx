import type { Metadata } from "next";
import "./globals.css";
import { SimulationProvider } from "@/lib/simulation/store";
export const metadata: Metadata = { title:{default:"LOHYRA — Hyperlocal Gig Economy for Women",template:"%s | LOHYRA"},description:"LOHYRA is a simulation-only investor demonstration of a hyperlocal opportunity marketplace for women." };
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><SimulationProvider><div className="bg-[#173c3b] px-4 py-2 text-center text-xs font-semibold text-white">INVESTOR SIMULATION · Fictional data · No real authentication, payments, message delivery or emergency dispatch</div>{children}</SimulationProvider></body></html>}
