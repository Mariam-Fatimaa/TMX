import { ArrowUpRight, Download, Mail } from "lucide-react";
import { siteConfig } from "@/constants/site";

const steps = [
  { title: "You share the idea", text: "A few details are enough to begin." },
  { title: "We talk it through", text: "We'll ask the right questions and align on scope." },
  { title: "You get a plan", text: "A clear proposal, timeline, and next steps." },
];

export default function ContactSidebar() {
  return (
    <aside className="space-y-10 lg:pt-2" aria-label="Contact information">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-500">Prefer email?</p>
        <a href={`mailto:${siteConfig.email}`} className="mt-3 inline-flex max-w-full items-center gap-2 break-all text-[19px] font-medium tracking-[-0.03em] underline decoration-black/20 underline-offset-8 hover:decoration-black sm:text-[22px]">
          <Mail size={18} className="shrink-0" /> {siteConfig.email} <ArrowUpRight size={16} className="shrink-0" />
        </a>
        <p className="mt-3 text-[14px] leading-relaxed text-neutral-500">No formal brief needed. A simple hello works too.</p>
      </div>

      <div className="border-t border-black/10 pt-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-500">What happens next</p>
        <ol className="mt-7 space-y-7">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/15 text-[12px] font-medium text-neutral-500">0{index + 1}</span>
              <div>
                <p className="text-[15px] font-medium text-neutral-900">{step.title}</p>
                <p className="mt-1 text-[14px] leading-[1.6] text-neutral-500">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <a href="/demos/TMX-Portfolio.pdf" download className="group flex items-center justify-between gap-4 border-t border-black/10 pt-7">
        <div>
          <p className="text-[14px] font-medium">Explore our portfolio</p>
          <p className="mt-1 text-[13px] text-neutral-500">A little inspiration before you reach out.</p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/15 transition-colors group-hover:bg-black group-hover:text-white"><Download size={17} /></span>
      </a>
    </aside>
  );
}
