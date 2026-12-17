"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { projects } from "@/data/projects";
import { siteConfig } from "@/constants/site";

const projectTypes = ["Website", "Online store", "Web app / SaaS", "Mobile app", "UI/UX design", "Not sure yet"];
const budgets = ["Under $1k", "$1k – $3k", "$3k – $7k", "$7k+", "Not sure"];
const timelines = ["As soon as possible", "Within a month", "1 – 3 months", "Flexible"];
const stepNames = ["The idea", "The details", "About you"];
type Errors = Partial<Record<"types" | "name" | "email" | "message", string>>;

function Choice({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick}
      className={`inline-flex min-h-12 items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[14px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${selected ? "border-black bg-[#191919] text-white" : "border-black/10 bg-white text-neutral-700 hover:border-black/40"}`}>
      <span>{label}</span>{selected && <Check size={16} aria-hidden="true" />}
    </button>
  );
}

const inputClass = "w-full rounded-xl border border-black/15 bg-white px-4 py-3.5 text-[15px] text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus:border-black focus:ring-1 focus:ring-black";
function Field({ label, optional, error, children }: { label: string; optional?: boolean; error?: string; children: React.ReactNode }) {
  return <div>
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <p className="text-[14px] font-medium text-neutral-900">{label}</p>
      {optional && <span className="text-[12px] text-neutral-400">Optional</span>}
    </div>
    {children}
    {error && <p role="alert" className="mt-2 text-[13px] text-red-700">{error}</p>}
  </div>;
}

export default function ProjectForm() {
  const [step, setStep] = useState(0);
  const [types, setTypes] = useState<string[]>([]);
  const [budget, setBudget] = useState("");
  const [timeline, setTimeline] = useState("");
  const [reference, setReference] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [briefPrepared, setBriefPrepared] = useState(false);

  function toggleType(type: string) {
    setTypes((current) => current.includes(type) ? current.filter((item) => item !== type) : [...current, type]);
    setErrors((current) => ({ ...current, types: undefined }));
  }

  function nextStep() {
    if (step === 0 && types.length === 0) {
      setErrors({ types: "Choose at least one option to continue." });
      return;
    }
    setErrors({});
    setStep((current) => Math.min(current + 1, 2));
  }


  

function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();

  const next: Errors = {};

  if (types.length === 0) {
    next.types = "Choose at least one project type.";
  }

  if (!name.trim()) {
    next.name = "Please enter your name.";
  }

  if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    next.email = "Enter a valid email address.";
  }

  if (message.trim().length < 10) {
    next.message = "Please provide a brief project description.";
  }

  setErrors(next);

  if (Object.keys(next).length > 0) return;

  const clientName = name.trim();
  const clientEmail = email.trim();
  const companyName = company.trim();
  const projectType = types.join(", ");

  const subject = `Project Inquiry — ${projectType}`;

  const budgetText = budget
    ? ` My estimated budget is ${budget}.`
    : "";

  const timelineText = timeline
    ? ` Ideally, I'd like to get started ${timeline === "As soon as possible"
        ? "as soon as possible"
        : timeline === "Within a month"
        ? "within the next month"
        : timeline === "1 – 3 months"
        ? "within the next 1–3 months"
        : "with a flexible timeline"
      }.`
    : "";

  const referenceText = reference
    ? ` I also came across your project "${reference}", which caught my attention.`
    : "";

  const companyText = companyName
    ? ` for ${companyName}`
    : "";

  const body = `Hello TMX Team,

I'm reaching out to discuss a potential ${projectType} project${companyText} and explore the possibility of working together.

${message.trim()}

${budgetText}${timelineText}${referenceText}

I'd appreciate the opportunity to discuss my requirements further and learn more about your approach, availability, and the next steps.

Looking forward to hearing from you.

Best regards,
${clientName}
${clientEmail}`;

  const mailto = `mailto:${siteConfig.email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;

  setBriefPrepared(true);
  window.location.href = mailto;
}


  if (briefPrepared) return (
    <div id="project-brief" className="rounded-[22px] border border-black/10 bg-white p-7 sm:p-10" aria-live="polite">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black text-white"><Check size={22} /></span>
      <h2 className="mt-7 text-[clamp(2rem,4vw,3rem)] font-medium tracking-[-0.05em]">Your brief is ready.</h2>
      <p className="mt-4 max-w-[500px] text-[15px] leading-[1.75] text-neutral-600">
        Your email app should open with the details filled in. <strong className="font-medium text-neutral-900">You still need to press Send in your email app.</strong> If it did not open, email us at <a href={`mailto:${siteConfig.email}`} className="underline underline-offset-4">{siteConfig.email}</a>.
      </p>
      <button type="button" onClick={() => setBriefPrepared(false)} className="mt-8 rounded-full border border-black/15 px-5 py-3 text-[14px] font-medium hover:bg-neutral-100">Edit my brief</button>
    </div>
  );

  return (
    <form id="project-brief" onSubmit={handleSubmit} noValidate className="rounded-[22px] border border-black/10 bg-white p-6 sm:p-8 md:p-10">
      <div className="flex items-center justify-between gap-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.17em] text-neutral-500">Project enquiry</p>
        <p className="text-[12px] text-neutral-500" aria-live="polite">Step {step + 1} of 3</p>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2" aria-label="Form progress">
        {stepNames.map((name, index) => <div key={name} className="space-y-2">
          <span className={`block h-[3px] rounded-full ${index <= step ? "bg-black" : "bg-neutral-200"}`} />
          <span className={`text-[11px] ${index === step ? "font-medium text-black" : "text-neutral-400"}`}>{name}</span>
        </div>)}
      </div>

      <div key={step} className="mt-10 min-h-[290px] sm:mt-12">
        {step === 0 && <>
          <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-medium leading-tight tracking-[-0.045em]">What are you working on?</h2>
          <p className="mt-3 text-[15px] leading-[1.7] text-neutral-500">Pick everything that fits. No need to have it all figured out.</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2" role="group" aria-label="Project type">
            {projectTypes.map((type) => <Choice key={type} label={type} selected={types.includes(type)} onClick={() => toggleType(type)} />)}
          </div>
          {errors.types && <p role="alert" className="mt-3 text-[13px] text-red-700">{errors.types}</p>}
        </>}

        {step === 1 && <>
          <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-medium leading-tight tracking-[-0.045em]">A little about the scope.</h2>
          <p className="mt-3 text-[15px] leading-[1.7] text-neutral-500">These answers help us tailor a realistic proposal. Everything here is optional.</p>
          <div className="mt-8 space-y-8">
            <Field label="Estimated budget" optional>
              <div className="flex flex-wrap gap-2">{budgets.map((item) => <Choice key={item} label={item} selected={budget === item} onClick={() => setBudget(budget === item ? "" : item)} />)}</div>
            </Field>
            <Field label="Ideal timeline" optional>
              <div className="flex flex-wrap gap-2">{timelines.map((item) => <Choice key={item} label={item} selected={timeline === item} onClick={() => setTimeline(timeline === item ? "" : item)} />)}</div>
            </Field>
            <Field label="A project you liked from our work" optional>
              <select value={reference} onChange={(event) => setReference(event.target.value)} className={inputClass}>
                <option value="">No preference</option>
                {projects.map((project) => <option key={project.slug} value={`${project.title} (${project.type})`}>{project.title} — {project.type}</option>)}
              </select>
            </Field>
          </div>
        </>}

        {step === 2 && <>
          <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-medium leading-tight tracking-[-0.045em]">Lets make it happen.</h2>
          <p className="mt-3 text-[15px] leading-[1.7] text-neutral-500">Where can we reach you, and what should we know about your idea?</p>
          <div className="mt-8 space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Your name" error={errors.name}><input aria-label="Your name" aria-invalid={!!errors.name} autoComplete="name" className={inputClass} placeholder="Your name" value={name} onChange={(event) => setName(event.target.value)} /></Field>
              <Field label="Email address" error={errors.email}><input aria-label="Email address" aria-invalid={!!errors.email} type="email" autoComplete="email" className={inputClass} placeholder="you@company.com" value={email} onChange={(event) => setEmail(event.target.value)} /></Field>
            </div>
            <Field label="Company or current website" optional><input aria-label="Company or current website" autoComplete="organization" className={inputClass} placeholder="company.com" value={company} onChange={(event) => setCompany(event.target.value)} /></Field>
            <Field label="Tell us about your project" error={errors.message}><textarea aria-label="Tell us about your project" aria-invalid={!!errors.message} rows={5} className={`${inputClass} resize-y leading-relaxed`} placeholder="What do you want to build? What would success look like?" value={message} onChange={(event) => setMessage(event.target.value)} /></Field>
          </div>
        </>}
      </div>

      <div className="mt-10 flex items-center justify-between gap-4 border-t border-black/10 pt-6">
        {step > 0 ? <button type="button" onClick={() => { setErrors({}); setStep(step - 1); }} className="inline-flex items-center gap-2 rounded-full px-2 py-3 text-[14px] font-medium text-neutral-600 hover:text-black"><ArrowLeft size={16} /> Back</button> : <span className="text-[12px] text-neutral-500">No commitment, just a conversation.</span>}
        {step < 2 ? <button type="button" onClick={nextStep} className="inline-flex items-center gap-2 rounded-full bg-black px-6 py-3.5 text-[14px] font-medium text-white transition-transform hover:-translate-y-0.5">Continue <ArrowRight size={16} /></button> : <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-black px-6 py-3.5 text-[14px] font-medium text-white transition-transform hover:-translate-y-0.5">Prepare email <ArrowUpRight size={16} /></button>}
      </div>
      {step === 2 && <p className="mt-4 text-[12px] leading-relaxed text-neutral-500">This opens your email app with a prepared message. The enquiry is not sent until you send that email.</p>}
    </form>
  );
}
