import { useState } from "react";
import PageMeta from "../components/PageMeta";
import Chip from "../components/Chip";
import { submitContactForm } from "../api/contact";
import { profile } from "../data/site";

const contactInfo = [
  { icon: "mail", label: "Email", value: profile.email, href: `mailto:${profile.email}` },
  ...profile.links.map(({ label, handle, href }) => ({
    icon: label === "GitHub" ? "code" : "link",
    label,
    value: handle,
    href,
  })),
  { icon: "location_on", label: "Location", value: profile.location, href: null },
];

const goodFits = [
  { icon: "work", label: "Recruiters", detail: "AI & backend engineering roles" },
  { icon: "groups", label: "Hiring managers", detail: "Teams building with LLMs" },
  { icon: "forum", label: "Engineers", detail: "Swapping notes on AI systems" },
  { icon: "rate_review", label: "Users of my projects", detail: "Feedback, bugs and ideas" },
  { icon: "school", label: "Researchers & students", detail: "AI systems & backend engineering" },
  { icon: "mic", label: "Event organizers", detail: "Talks & technical communities" },
];

const topics = [
  "AI application development",
  "LLM integrations",
  "AI agents & workflows",
  "RAG systems",
  "FastAPI backends",
  "Workflow automation",
  "Distributed systems",
  "AI product architecture",
  "Real-time voice AI",
];

const workingPrefs = ["Full-time roles", "Remote", "Hybrid", "Hyderabad"];

// Must match the subjects the backend accepts (backend/schemas/contact.py)
const subjectOptions = [
  "Full-time Opportunity",
  "Speaking Engagement",
  "General Inquiry",
];

const emptyForm = { name: "", email: "", company: "", subject: "", message: "" };

function ContactRow({ icon, label, value, href }) {
  const content = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream">
        <span className="material-symbols-outlined text-[20px] text-clay-strong">{icon}</span>
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">{label}</span>
        <span className="truncate text-[15px] text-ink">{value}</span>
      </span>
      {href && (
        <span className="material-symbols-outlined ml-auto text-[18px] text-ink-faint transition-colors group-hover:text-clay-strong">
          arrow_outward
        </span>
      )}
    </>
  );

  const base = "group flex items-center gap-4 px-5 py-4";
  if (!href) return <div className={base}>{content}</div>;
  const isMail = href.startsWith("mailto");
  return (
    <a
      href={href}
      target={isMail ? undefined : "_blank"}
      rel={isMail ? undefined : "noopener noreferrer"}
      className={`${base} transition-colors hover:bg-ivory`}
    >
      {content}
    </a>
  );
}

function SuccessState({ onReset }) {
  return (
    <div className="flex flex-col items-center justify-center gap-6 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-olive-tint">
        <span className="material-symbols-outlined text-[32px] text-olive">check</span>
      </span>
      <div className="flex flex-col gap-2">
        <h2 className="font-serif text-3xl text-ink">Message sent.</h2>
        <p className="text-ink-muted">Thanks for reaching out — I typically reply within two business days.</p>
      </div>
      <button onClick={onReset} className="btn-secondary">Send another message</button>
    </div>
  );
}

function Field({ id, label, required, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="field-label">
        {label}
        {required ? <span className="text-clay-strong"> *</span> : <span className="font-normal text-ink-muted"> (optional)</span>}
      </label>
      {children}
    </div>
  );
}

function ContactForm() {
  const [form, setForm] = useState(emptyForm);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await submitContactForm(form);
      setLoading(false);
      setSubmitted(true);
    } catch (err) {
      setLoading(false);
      setError(err.message || "Failed to submit message. Please try again.");
    }
  };

  if (submitted) {
    return (
      <SuccessState
        onReset={() => {
          setSubmitted(false);
          setError(null);
          setForm(emptyForm);
        }}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="contact-name" label="Name" required>
          <input id="contact-name" name="name" required maxLength={100} autoComplete="name"
            value={form.name} onChange={handleChange} placeholder="Your name" className="field" />
        </Field>
        <Field id="contact-email" label="Email" required>
          <input id="contact-email" name="email" type="email" required maxLength={100} autoComplete="email"
            value={form.email} onChange={handleChange} placeholder="you@company.com" className="field" />
        </Field>
      </div>

      <Field id="contact-company" label="Company">
        <input id="contact-company" name="company" maxLength={100} autoComplete="organization"
          value={form.company} onChange={handleChange} placeholder="Company or organisation" className="field" />
      </Field>

      <Field id="contact-subject" label="What's this about?" required>
        <div className="relative">
          <select id="contact-subject" name="subject" required value={form.subject} onChange={handleChange}
            className={`field cursor-pointer appearance-none pr-10 ${form.subject ? "" : "text-ink-faint"}`}>
            <option value="" disabled>Select a subject</option>
            {subjectOptions.map((s) => (
              <option key={s} value={s} className="text-ink">{s}</option>
            ))}
          </select>
          <span className="material-symbols-outlined pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[20px] text-ink-muted">
            expand_more
          </span>
        </div>
      </Field>

      <Field id="contact-message" label="Message" required>
        <textarea id="contact-message" name="message" required maxLength={5000} rows={6}
          value={form.message} onChange={handleChange}
          placeholder="Tell me about your project, challenge, or idea…" className="field resize-y" />
      </Field>

      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-error/20 bg-error-tint p-4 text-sm text-error">
          <span className="material-symbols-outlined shrink-0 text-[18px]">error</span>
          <span>{error}</span>
        </div>
      )}

      <button type="submit" disabled={loading} className="btn-accent mt-1 w-full py-3 sm:w-auto sm:self-start">
        {loading ? (
          <>
            <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
            Sending…
          </>
        ) : (
          <>
            Send message
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </>
        )}
      </button>
    </form>
  );
}

export default function ContactPage() {
  return (
    <>
      <PageMeta
        title="Get in Touch"
        description="Reach out to Adhirath Kumar Dasgupta about full-time AI engineering roles, talks, feedback on his projects, or to discuss LLMs and backend systems."
        path="/contact"
      />

      <section className="page-container flex flex-col gap-5 pb-12 pt-16 md:pt-24">
        <span className="eyebrow">Contact</span>
        <h1 className="max-w-3xl font-serif text-title-lg text-ink">
          Let&apos;s start a <em className="text-clay-strong">conversation</em>.
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink-muted">
          Whether you&apos;re hiring an AI engineer, have feedback on one of my projects, or just want to talk
          about LLMs and backend systems — I&apos;d love to hear from you.
        </p>
      </section>

      <section className="page-container grid items-start gap-8 pb-20 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
        <div className="card bg-white p-6 sm:p-8">
          <ContactForm />
        </div>

        <aside className="flex flex-col gap-6">
          <div className="rounded-2xl border border-olive/20 bg-olive-tint p-6">
            <span className="inline-flex items-center gap-2 text-sm font-medium text-olive">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-olive/60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-olive" />
              </span>
              Open to opportunities
            </span>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
              Currently employed full-time, and open to conversations about full-time roles. I don&apos;t take
              on freelance or consulting work.
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-ink-muted">
              <span className="material-symbols-outlined text-[16px]">schedule</span>
              Usually replies within 2 business days
            </p>
          </div>

          <div className="card divide-y divide-line overflow-hidden bg-white">
            {contactInfo.map((info) => (
              <ContactRow key={info.label} {...info} />
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <span className="eyebrow">Working preferences</span>
            <div className="flex flex-wrap gap-2">
              {workingPrefs.map((p) => <Chip key={p}>{p}</Chip>)}
            </div>
          </div>
        </aside>
      </section>

      <section className="border-t border-line bg-cream/60">
        <div className="page-container grid gap-14 py-20 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <h2 className="font-serif text-title text-ink">Who should reach out?</h2>
            <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {goodFits.map(({ icon, label, detail }) => (
                <li key={label} className="flex items-start gap-3">
                  <span className="material-symbols-outlined mt-0.5 text-[20px] text-clay-strong">{icon}</span>
                  <span className="flex flex-col">
                    <span className="font-medium text-ink">{label}</span>
                    <span className="text-sm text-ink-muted">{detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-6">
            <h2 className="font-serif text-title text-ink">What can we talk about?</h2>
            <div className="flex flex-wrap gap-2">
              {topics.map((t) => <Chip key={t}>{t}</Chip>)}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
