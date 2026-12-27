"use client";

import { useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import { trackLead } from "@/lib/analytics";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/data/site";
import type { System, SystemTier } from "@/data/systems";
import { EASE_EDITORIAL, fadeUp, staggerContainer, viewportOnce } from "@/lib/motion";

const inputClasses =
  "min-h-[44px] w-full rounded-sm border border-ink/15 bg-cream px-4 py-3 text-sm text-ink placeholder:text-ink/35 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold";

type Status = "idle" | "submitting" | "success" | "error";

function tierFor(system: System, employees: number): SystemTier | undefined {
  return system.tiers.find(
    (t) => employees >= t.minEmployees && (t.maxEmployees === null || employees <= t.maxEmployees)
  );
}

export function SystemShowcase({ system, index }: { system: System; index: number }) {
  const [tierId, setTierId] = useState<string | null>(null);
  const [employees, setEmployees] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const formRef = useRef<HTMLDivElement>(null);

  const tier = system.tiers.find((t) => t.id === tierId) ?? null;
  const formId = `${system.slug}-enquire`;

  function chooseTier(id: string) {
    setTierId(id);
    if (status !== "submitting") setStatus("idle");
    const next = system.tiers.find((t) => t.id === id);
    const current = Number(employees);
    // Keep the employee count in step with the plan they picked.
    if (next && (!current || tierFor(system, current)?.id !== id)) setEmployees("");
    requestAnimationFrame(() =>
      setTimeout(
        () => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
        tierId ? 0 : 120
      )
    );
  }

  function onEmployeesChange(value: string) {
    setEmployees(value);
    const n = Number(value);
    if (Number.isInteger(n) && n > 0) {
      const match = tierFor(system, n);
      if (match) setTierId(match.id);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!tier) return;
    setStatus("submitting");
    setErrorMessage("");
    const form = e.currentTarget;
    const data = {
      ...Object.fromEntries(new FormData(form).entries()),
      system: system.slug,
      tier: tier.id,
    };
    try {
      const res = await fetch("/api/systems/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Something went wrong. Please try again.");
      }
      setStatus("success");
      trackLead({ form: "systems", system: system.slug, tier: tier.id });
      form.reset();
      setEmployees("");
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <section id={system.slug} aria-labelledby={`${system.slug}-title`} className="scroll-mt-28">
      <Container>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
          {/* Overview */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
            className="lg:self-start"
          >
            <p className="text-xs uppercase font-tracking-wide text-gold-dark">
              {String(index + 1).padStart(2, "0")} · {system.eyebrow}
            </p>
            <h2
              id={`${system.slug}-title`}
              className="mt-4 text-balance font-serif text-4xl leading-[1.08] text-ink sm:text-5xl"
            >
              {system.name}
            </h2>
            <p className="mt-4 font-serif text-xl italic text-ink/70 sm:text-2xl">
              {system.tagline}
            </p>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-ink/65">
              {system.description}
            </p>
            {system.featuresTitle ? (
              <p className="mt-8 border-t border-ink/10 pt-8 text-sm font-semibold text-ink">
                {system.featuresTitle}
              </p>
            ) : null}
            <ul
              className={clsx(
                "grid grid-cols-1 gap-3 sm:grid-cols-2",
                system.featuresTitle ? "mt-5" : "mt-8 border-t border-ink/10 pt-8"
              )}
            >
              {system.features.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm leading-relaxed text-ink/80">
                  <span
                    aria-hidden="true"
                    className="mt-[3px] flex h-4 w-4 flex-none items-center justify-center rounded-full bg-gold/15 text-[10px] text-gold-dark"
                  >
                    ✓
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Plans */}
          <div
            id={`${system.slug}-plans`}
            className="scroll-mt-28 self-start rounded-sm bg-ink p-6 text-cream sm:p-10"
          >
            <p className="text-xs uppercase font-tracking-wide text-gold-light">Plans</p>
            <h3 className="mt-3 font-serif text-2xl leading-snug sm:text-3xl">
              Priced by the size of your team.
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-cream/60">
              Choose the plan that fits your headcount and we&rsquo;ll send you a quote.
            </p>

            <motion.div
              role="radiogroup"
              aria-label={`${system.name} plans`}
              variants={staggerContainer(0.08)}
              initial="hidden"
              whileInView="show"
              viewport={viewportOnce}
              className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {system.tiers.map((t) => {
                const selected = t.id === tierId;
                return (
                  <motion.button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    variants={fadeUp}
                    onClick={() => chooseTier(t.id)}
                    className={clsx(
                      "group flex flex-col rounded-sm border p-5 text-left transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                      selected
                        ? "border-gold bg-gold/10"
                        : "border-cream/15 hover:border-gold/60 hover:bg-cream/[0.03]"
                    )}
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="text-xs uppercase font-tracking-wide text-gold-light">
                        {t.name}
                      </span>
                      <span
                        aria-hidden="true"
                        className={clsx(
                          "flex h-4 w-4 items-center justify-center rounded-full border transition-colors",
                          selected ? "border-gold bg-gold" : "border-cream/30"
                        )}
                      >
                        {selected ? <span className="h-1.5 w-1.5 rounded-full bg-ink" /> : null}
                      </span>
                    </span>
                    <span className="mt-3 font-serif text-2xl leading-tight text-cream">
                      {t.employees}
                    </span>
                    <span className="mt-2 text-sm leading-relaxed text-cream/60">
                      {t.description}
                    </span>
                    <span
                      className={clsx(
                        "mt-5 text-sm font-semibold transition-colors",
                        selected ? "text-gold-light" : "text-cream/80 group-hover:text-gold-light"
                      )}
                    >
                      {selected ? "Selected" : "Enquire"} →
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>
          </div>
        </div>

        {/* Enquiry */}
        <div ref={formRef} id={formId} className="scroll-mt-28">
          <AnimatePresence initial={false}>
            {tier ? (
              <motion.div
                key="enquiry"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
                className="overflow-hidden"
              >
                <div className="mt-10 rounded-sm border border-ink/10 p-6 sm:p-10">
                  {status === "success" ? (
                    <div className="py-6 text-center sm:py-10">
                      <p className="font-serif text-2xl text-ink sm:text-3xl">Enquiry sent.</p>
                      <p className="mx-auto mt-3 max-w-md text-balance text-ink/65">
                        Thanks for your interest in {system.name}. We&rsquo;ll get back to you
                        with a quote within one business day.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
                      <div>
                        <p className="text-xs uppercase font-tracking-wide text-gold-dark">
                          Enquire
                        </p>
                        <h3 className="mt-3 font-serif text-3xl leading-tight text-ink">
                          {system.name}
                        </h3>
                        <dl className="mt-6 flex flex-col gap-4 border-t border-ink/10 pt-6 text-sm">
                          <div>
                            <dt className="text-ink/40">Plan</dt>
                            <dd className="mt-1 text-ink">
                              {tier.name}, {tier.employees}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-ink/40">What happens next</dt>
                            <dd className="mt-1 leading-relaxed text-ink/70">
                              We review your team size and needs, then reply with a quote
                              and a time to walk you through the system.
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
                        <input
                          type="text"
                          name="website"
                          tabIndex={-1}
                          autoComplete="off"
                          className="hidden"
                          aria-hidden="true"
                        />
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                          <Field id={`${system.slug}-name`} label="Name">
                            <input id={`${system.slug}-name`} name="name" type="text" required autoComplete="name" className={inputClasses} />
                          </Field>
                          <Field id={`${system.slug}-email`} label="Email">
                            <input id={`${system.slug}-email`} name="email" type="email" required autoComplete="email" className={inputClasses} />
                          </Field>
                          <Field id={`${system.slug}-business`} label="Business name">
                            <input id={`${system.slug}-business`} name="businessName" type="text" required autoComplete="organization" className={inputClasses} />
                          </Field>
                          <Field id={`${system.slug}-phone`} label="Phone" hint="Optional">
                            <input id={`${system.slug}-phone`} name="phone" type="tel" autoComplete="tel" className={inputClasses} />
                          </Field>
                        </div>
                        <Field
                          id={`${system.slug}-employees`}
                          label="Number of employees"
                          hint={`Your plan: ${tier.employees}`}
                        >
                          <input
                            id={`${system.slug}-employees`}
                            name="employees"
                            type="number"
                            inputMode="numeric"
                            min={1}
                            step={1}
                            required
                            value={employees}
                            onChange={(e) => onEmployeesChange(e.target.value)}
                            placeholder={`e.g. ${tier.minEmployees}`}
                            className={clsx(inputClasses, "sm:max-w-[240px]")}
                          />
                        </Field>
                        <Field id={`${system.slug}-message`} label="Anything else we should know?" hint="Optional">
                          <textarea
                            id={`${system.slug}-message`}
                            name="message"
                            rows={4}
                            placeholder="e.g. how many properties you manage, the tools you use today"
                            className={clsx(inputClasses, "resize-none")}
                          />
                        </Field>

                        {status === "error" ? (
                          <p className="text-sm text-red-700" role="alert">
                            {errorMessage}{" "}
                            <a href={`mailto:${siteConfig.email}`} className="underline">
                              Email us instead
                            </a>
                            .
                          </p>
                        ) : null}

                        <button
                          type="submit"
                          disabled={status === "submitting"}
                          className="min-h-[44px] w-fit rounded-full bg-ink px-8 py-3.5 text-sm font-semibold tracking-wide text-cream transition-colors hover:bg-gold disabled:opacity-60"
                        >
                          {status === "submitting" ? "Sending…" : "Send enquiry"}
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </Container>

      <SystemDetails system={system} />
    </section>
  );
}

function SystemDetails({ system }: { system: System }) {
  const { stats, modules, audiences, pillars, cta } = system;
  const scrollToPlans = () =>
    document
      .getElementById(`${system.slug}-plans`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <Container>
      {stats?.length ? (
        <motion.dl
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className={clsx(
            "mt-20 grid gap-px overflow-hidden rounded-sm border border-ink/10 bg-ink/10 sm:mt-24",
            // Match the columns to the number of boxes so no cell is left empty.
            stats.length % 3 === 0
              ? "grid-cols-1 sm:grid-cols-3"
              : stats.length === 2
                ? "grid-cols-2"
                : "grid-cols-2 lg:grid-cols-4"
          )}
        >
          {stats.map((s) => (
            <motion.div key={s.label} variants={fadeUp} className="bg-cream p-6 sm:p-8">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="block font-serif text-5xl leading-none text-gold-dark sm:text-6xl">
                  {s.value}
                </span>
                <span className="mt-4 block text-sm leading-relaxed text-ink/65">{s.label}</span>
              </dd>
            </motion.div>
          ))}
        </motion.dl>
      ) : null}

      {modules?.length ? (
        <div className="mt-24 sm:mt-32">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewportOnce} className="max-w-3xl">
            <p className="text-xs uppercase font-tracking-wide text-gold-dark">What it does</p>
            <h3 className="mt-4 text-balance font-serif text-4xl leading-[1.08] text-ink sm:text-5xl">
              Everything an agent runs, in one place.
            </h3>
            {system.modulesIntro ? (
              <p className="mt-5 text-base leading-relaxed text-ink/65 sm:text-lg">{system.modulesIntro}</p>
            ) : null}
          </motion.div>
          <motion.div
            variants={staggerContainer(0.06)}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-5% 0px" }}
            className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {modules.map((m, i) => (
              <motion.article
                key={m.title}
                variants={fadeUp}
                className="flex min-h-[150px] flex-col justify-between gap-6 rounded-sm border border-ink/10 p-6 transition-colors duration-300 hover:border-gold/50 sm:p-7"
              >
                <span className="font-serif text-sm text-gold-dark">{String(i + 1).padStart(2, "0")}</span>
                <h4 className="font-serif text-2xl leading-snug text-ink">{m.title}</h4>
              </motion.article>
            ))}
            <motion.button
              type="button"
              variants={fadeUp}
              onClick={scrollToPlans}
              className="group flex min-h-[150px] flex-col justify-between gap-6 rounded-sm bg-ink p-6 text-left text-cream transition-colors duration-300 hover:bg-ink/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:p-7"
            >
              <span className="text-xs uppercase font-tracking-wide text-gold-light">And much more</span>
              <span className="font-serif text-2xl leading-snug">
                See the full platform in a demo{" "}
                <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
              </span>
            </motion.button>
          </motion.div>
        </div>
      ) : null}

      {audiences?.length ? (
        <div className="mt-24 sm:mt-32">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewportOnce} className="max-w-3xl">
            <p className="text-xs uppercase font-tracking-wide text-gold-dark">Who uses it</p>
            <h3 className="mt-4 text-balance font-serif text-4xl leading-[1.08] text-ink sm:text-5xl">
              One system, the right view for everyone.
            </h3>
            {system.audiencesIntro ? (
              <p className="mt-5 text-base leading-relaxed text-ink/65 sm:text-lg">{system.audiencesIntro}</p>
            ) : null}
          </motion.div>
          <motion.div
            variants={staggerContainer(0.08)}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
            className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-3"
          >
            {audiences.map((a, i) => (
              <motion.div
                key={a.title}
                variants={fadeUp}
                className={clsx(
                  "rounded-sm p-7 sm:p-8",
                  i === 0 ? "bg-ink text-cream" : "border border-ink/10 bg-ink/[0.025] text-ink"
                )}
              >
                <h4 className="font-serif text-2xl">{a.title}</h4>
                <p className={clsx("mt-1 text-sm", i === 0 ? "text-gold-light" : "text-gold-dark")}>
                  {a.subtitle}
                </p>
                <ul className="mt-6 flex flex-col gap-3">
                  {a.points.map((pt) => (
                    <li
                      key={pt}
                      className={clsx(
                        "flex items-start gap-3 text-sm leading-relaxed",
                        i === 0 ? "text-cream/80" : "text-ink/80"
                      )}
                    >
                      <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 flex-none rounded-full bg-gold" />
                      {pt}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>
        </div>
      ) : null}

      {pillars?.length ? (
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="mt-20 grid grid-cols-1 gap-8 sm:mt-24 sm:grid-cols-3"
        >
          {pillars.map((p) => (
            <motion.div key={p.title} variants={fadeUp} className="border-t-2 border-gold pt-5">
              <h4 className="font-serif text-xl text-ink">{p.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-ink/65">{p.text}</p>
            </motion.div>
          ))}
        </motion.div>
      ) : null}

      {cta ? (
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="mt-20 flex flex-col items-start justify-between gap-8 rounded-sm bg-ink p-8 text-cream sm:mt-24 sm:p-12 lg:flex-row lg:items-center"
        >
          <div className="max-w-xl">
            <h3 className="text-balance font-serif text-3xl leading-tight sm:text-4xl">{cta.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-cream/65 sm:text-base">{cta.text}</p>
          </div>
          <button
            type="button"
            onClick={scrollToPlans}
            className="min-h-[44px] flex-none rounded-full bg-gold px-8 py-3.5 text-sm font-semibold tracking-wide text-ink transition-colors hover:bg-cream"
          >
            Book a demo
          </button>
        </motion.div>
      ) : null}
    </Container>
  );
}

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between gap-3 text-sm font-medium text-ink">
        {label}
        {hint ? <span className="text-xs font-normal text-ink/45">{hint}</span> : null}
      </label>
      {children}
    </div>
  );
}
