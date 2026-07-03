import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Anchor, BarChart3, Users } from "lucide-react";

export default function MarketingPage() {
  return (
    <div className="flex flex-col w-full text-slate-900">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-[#0A1F44] pt-24 pb-32 lg:pt-32 lg:pb-40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2 text-white">
              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
                Clarity, control and confidence in every port call.
              </h1>
              <p className="text-lg md:text-xl text-slate-300 mb-10 max-w-xl leading-relaxed">
                Beacon52 replaces inbox chaos and spreadsheets with one clear, shared system for every port call. 
                The result? Fewer emails, fewer disputes, faster decisions.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button className="bg-[#00D1FF] hover:bg-[#00B8E6] text-[#0A1F44] font-bold px-8 py-6 text-lg rounded-sm">
                  Request a Demo
                </Button>
                <Button variant="outline" className="text-white border-white hover:bg-white hover:text-[#0A1F44] px-8 py-6 text-lg rounded-sm bg-transparent">
                  Talk to our team
                </Button>
              </div>
            </div>
            <div className="lg:w-1/2 w-full">
              <div className="relative rounded-xl overflow-hidden shadow-2xl bg-white/5 p-2 border border-white/10 backdrop-blur-sm aspect-video">
                <div className="absolute inset-0 bg-slate-900 animate-pulse rounded-lg flex items-center justify-center text-slate-600">
                  Dashboard Graphic Placeholder
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST BAR */}
      <section className="border-b border-slate-200 bg-slate-50 py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm font-semibold text-slate-500 mb-8 uppercase tracking-widest">Trusted by industry leaders</p>
          <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-60 grayscale">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-8 w-32 bg-slate-300 rounded animate-pulse"></div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. VALUE PROP */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-4xl">
          <h2 className="text-3xl md:text-5xl font-bold text-[#0A1F44] mb-8 leading-tight">
            One platform, complete control.
          </h2>
          <p className="text-xl text-slate-600 leading-relaxed">
            Beacon52 replaces fragmented communication and manual processes with one live, data-driven system. 
            Connect operations and finance to reduce disputes, eliminate cost leakage, and empower your teams to make faster decisions.
          </p>
        </div>
      </section>

      {/* 4. PROBLEM SECTION */}
      <section className="py-24 bg-slate-50 border-y border-slate-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-[#0A1F44] mb-4">Still managing port calls through email and Excel?</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">Inbox chaos leads to assumptions and costly mistakes. It's time to upgrade.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className="bg-white border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-8">
                <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-6">
                  <Anchor className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold mb-4 text-[#0A1F44]">Operational</h3>
                <ul className="space-y-3 text-slate-600">
                  <li className="flex"><CheckCircle2 className="h-5 w-5 mr-3 text-emerald-500 shrink-0" /> Faster, cleaner port calls</li>
                  <li className="flex"><CheckCircle2 className="h-5 w-5 mr-3 text-emerald-500 shrink-0" /> Predictable cargo operations</li>
                  <li className="flex"><CheckCircle2 className="h-5 w-5 mr-3 text-emerald-500 shrink-0" /> Live Statement of Facts (SoF)</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-white border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-8">
                <div className="h-12 w-12 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 mb-6">
                  <BarChart3 className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold mb-4 text-[#0A1F44]">Financial</h3>
                <ul className="space-y-3 text-slate-600">
                  <li className="flex"><CheckCircle2 className="h-5 w-5 mr-3 text-emerald-500 shrink-0" /> Lower cost leakage</li>
                  <li className="flex"><CheckCircle2 className="h-5 w-5 mr-3 text-emerald-500 shrink-0" /> Higher DA transparency</li>
                  <li className="flex"><CheckCircle2 className="h-5 w-5 mr-3 text-emerald-500 shrink-0" /> Automated tariff checks</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-white border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-8">
                <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 mb-6">
                  <Users className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold mb-4 text-[#0A1F44]">Organizational</h3>
                <ul className="space-y-3 text-slate-600">
                  <li className="flex"><CheckCircle2 className="h-5 w-5 mr-3 text-emerald-500 shrink-0" /> Less team stress</li>
                  <li className="flex"><CheckCircle2 className="h-5 w-5 mr-3 text-emerald-500 shrink-0" /> Clearer accountability</li>
                  <li className="flex"><CheckCircle2 className="h-5 w-5 mr-3 text-emerald-500 shrink-0" /> Seamless handover</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* 5. PLATFORM FEATURES */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-32">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-[#0A1F44] mb-6">Built around your reality</h2>
            <p className="text-lg text-slate-600">Our platform is modular but fully connected. Each feature delivers standalone value, while together they form a single source of truth.</p>
          </div>

          {[
            {
              title: "Port Call Operations",
              desc: "From pre-arrival to departure, our platform gives operators real-time visibility and structured workflows. ETA changes, berth updates, cargo operations, and agent communications are captured in one live timeline.",
            },
            {
              title: "DA Control & Financial Oversight",
              desc: "Disbursement Accounts are a major source of financial leakage. Automated checks flag tariff deviations, inconsistencies, duplicates, and incorrect charging logic before they become disputes.",
            },
            {
              title: "Analytics & KPIs",
              desc: "Transform operational and financial data into trusted insights. From turnaround times to cost per call, KPIs update automatically across fleets, ports, agents, and regions.",
            },
            {
              title: "Multi-Party Collaboration",
              desc: "Every port call involves ships, agents, terminals, and office teams. Beacon52 replaces fragmented email chains with structured collaboration in one secure workspace.",
            },
            {
              title: "Integrations & API",
              desc: "Connect seamlessly with your Voyage Management Systems, ERP, and finance tools through open APIs. Keep operational data synchronized without manual re-entry.",
            }
          ].map((feature, idx) => (
            <div key={idx} className={`flex flex-col lg:flex-row items-center gap-16 ${idx % 2 !== 0 ? 'lg:flex-row-reverse' : ''}`}>
              <div className="lg:w-1/2">
                <h3 className="text-2xl md:text-3xl font-bold text-[#0A1F44] mb-4">{feature.title}</h3>
                <p className="text-lg text-slate-600 leading-relaxed mb-6">{feature.desc}</p>
                <Link href="#" className="text-[#0A1F44] font-semibold hover:text-[#00D1FF] flex items-center transition">
                  Learn more about {feature.title} →
                </Link>
              </div>
              <div className="lg:w-1/2 w-full">
                <div className="aspect-[4/3] rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shadow-lg relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-tr from-slate-100 to-slate-50"></div>
                  <span className="relative z-10 font-medium">{feature.title} UI Placeholder</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. INDUSTRIES */}
      <section className="py-24 bg-[#0A1F44] text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">Built to improve operations across every segment</h2>
            <p className="text-lg text-slate-300">Beacon52 delivers clarity, control, and confidence in every port call, no matter your cargo type.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              { name: "Liquid & Chemical Operators", desc: "High-value cargo and strict compliance leave no margin for error. Get real-time control over complex port calls." },
              { name: "Dry Bulk Operators", desc: "High frequency, tight margins, constant pressure. Replace email chaos with fast, structured port call control." },
              { name: "Energy & Refining", desc: "Integrated logistics demand total transparency. Connect operations, finance, and compliance in one live platform." },
              { name: "Trading Companies", desc: "Commercial success depends on flawless execution. Link trade intent to real-time port call reality." },
              { name: "Project Cargo & Heavy Lift", desc: "Every port call is unique and risky. Bring structure and predictability to bespoke, high-stakes operations." }
            ].map((industry, i) => (
              <Card key={i} className="bg-white/5 border-white/10 hover:bg-white/10 transition backdrop-blur-sm">
                <CardContent className="p-8">
                  <div className="h-40 bg-white/5 rounded-lg mb-6 flex items-center justify-center text-slate-400 text-sm">
                    Image Placeholder
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-white">{industry.name}</h3>
                  <p className="text-slate-300 text-sm leading-relaxed">{industry.desc}</p>
                  <Button variant="link" className="text-[#00D1FF] px-0 mt-4">Discover more →</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIALS */}
      <section className="py-24 bg-slate-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-[#0A1F44] mb-16">What our customers are saying</h2>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <Card className="border-none shadow-md bg-white">
              <CardContent className="p-10">
                <p className="text-lg text-slate-600 italic mb-8">
                  "Introducing Beacon52 has enabled us to take the next steps in digitalising our processes both for personnel onboard and ashore, thereby freeing up resources to focus on generating maximum value."
                </p>
                <div>
                  <p className="font-bold text-[#0A1F44]">Per-Christian Dettwiler</p>
                  <p className="text-sm text-slate-500">Operations Manager - Essberger & Stolt Tankers</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-md bg-white">
              <CardContent className="p-10">
                <p className="text-lg text-slate-600 italic mb-8">
                  "Beacon52 was selected due to their new and unique IT-platform that gives Neste full flexibility in selecting port agents and in seamlessly integrating them to our systems."
                </p>
                <div>
                  <p className="font-bold text-[#0A1F44]">Tuomo Jousala</p>
                  <p className="text-sm text-slate-500">Shipping Operations Manager - Neste</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* 8. INTEGRATIONS */}
      <section className="py-24 bg-white border-t border-slate-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-4xl">
          <h2 className="text-3xl font-bold text-[#0A1F44] mb-6">Seamless Integrations</h2>
          <p className="text-lg text-slate-600 mb-16">
            Beacon52 fits into your existing system landscape. Connect operational and financial data through our open API without manual re-entry.
          </p>
          <div className="flex flex-wrap justify-center gap-8">
             {[...Array(11)].map((_, i) => (
                <div key={i} className="h-16 w-32 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center text-xs font-medium text-slate-400">
                  Logo {i+1}
                </div>
             ))}
          </div>
        </div>
      </section>

      {/* 9. FINAL CTA */}
      <section className="py-32 bg-[#00D1FF] text-[#0A1F44]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-8">
            Ready to take control of your port call operations?
          </h2>
          <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
            <Button className="bg-[#0A1F44] hover:bg-[#081836] text-white font-bold px-8 py-6 text-lg rounded-sm">
              Request a demo
            </Button>
            <Button variant="outline" className="border-[#0A1F44] text-[#0A1F44] hover:bg-[#0A1F44] hover:text-white px-8 py-6 text-lg rounded-sm bg-transparent transition-colors">
              Talk to our team
            </Button>
          </div>
        </div>
      </section>

    </div>
  );
}
