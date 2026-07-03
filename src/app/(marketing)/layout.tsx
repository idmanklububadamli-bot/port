import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Anchor, ChevronDown, Menu } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* STICKY HEADER */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2">
              <Anchor className="h-8 w-8 text-[#0A1F44]" />
              <span className="text-2xl font-bold tracking-tight text-[#0A1F44]">BEACON52</span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center text-sm font-medium text-slate-600 hover:text-[#0A1F44] outline-none">
                  Platform <ChevronDown className="ml-1 h-4 w-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-64 p-2 rounded-xl shadow-xl">
                  <DropdownMenuItem className="cursor-pointer">Port Call Operations</DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer">DA Control & Financial Oversight</DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer">Analytics & KPIs</DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer">Multi-Party Collaboration</DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer">Integrations & API</DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer">Scheduling Tool</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center text-sm font-medium text-slate-600 hover:text-[#0A1F44] outline-none">
                  Industries <ChevronDown className="ml-1 h-4 w-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-64 p-2 rounded-xl shadow-xl">
                  <DropdownMenuItem className="cursor-pointer">Liquid & Chemical Operators</DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer">Dry Bulk Operators</DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer">Energy & Refining Companies</DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer">Trading Companies</DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer">Project Cargo, Breakbulk</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Link href="#" className="text-sm font-medium text-slate-600 hover:text-[#0A1F44]">Insights</Link>
              <Link href="#" className="text-sm font-medium text-slate-600 hover:text-[#0A1F44]">About</Link>
              <Link href="#" className="text-sm font-medium text-slate-600 hover:text-[#0A1F44]">Contact</Link>
            </nav>

            {/* CTA Buttons */}
            <div className="hidden md:flex items-center space-x-6">
              <Link href="/dashboard" className="text-sm font-medium text-[#0A1F44] hover:underline">
                SIGN IN
              </Link>
              <Button className="bg-[#00D1FF] hover:bg-[#00B8E6] text-[#0A1F44] font-bold rounded-sm px-6">
                REQUEST A DEMO
              </Button>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* FOOTER */}
      <footer className="bg-[#0A1F44] text-slate-300 py-16 border-t border-slate-800">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-1 space-y-6">
            <Link href="/" className="flex items-center space-x-2">
              <Anchor className="h-8 w-8 text-[#00D1FF]" />
              <span className="text-2xl font-bold tracking-tight text-white">BEACON52</span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Clarity, control and confidence in every port call.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Solutions</h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="#" className="hover:text-white transition">Platform</Link></li>
              <li><Link href="#" className="hover:text-white transition">Industries</Link></li>
              <li><Link href="#" className="hover:text-white transition">Integrations</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="#" className="hover:text-white transition">About Us</Link></li>
              <li><Link href="#" className="hover:text-white transition">Insights</Link></li>
              <li><Link href="#" className="hover:text-white transition">Privacy Statement</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li>+31 (0)10 310 11 33</li>
              <li>info@beacon52.com</li>
              <li>Aert van Nesstraat 45<br/>3012 CA Rotterdam, NL</li>
              <li className="pt-4">
                <Link href="#" className="text-[#00D1FF] hover:underline flex items-center">
                  Follow us on LinkedIn
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-slate-800/50 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500">
          <p>© 2026 – Beacon52</p>
        </div>
      </footer>
    </div>
  );
}
