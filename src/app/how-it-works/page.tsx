const hirerSteps = [
  "Explore services",
  "Search by category/locality",
  "View provider profiles",
  "Submit service requirement",
  "Review provider applications",
  "Agree on booking details",
  "Confirm completion and provide feedback",
];

const providerSteps = [
  "Enter Provider demo experience",
  "Set up provider profile",
  "Explore service requirements",
  "Apply to suitable requirements",
  "Communicate with Hirer",
  "Agree on booking details",
  "Declare service completion and participate in feedback",
];

function JourneyColumn({
  title,
  steps,
}: {
  title: string;
  steps: string[];
}) {
  return (
    <section className="rounded-2xl border border-[var(--lohyra-line)] bg-white p-6 sm:p-8">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      <ol className="mt-6 space-y-4">
        {steps.map((step, index) => (
          <li key={step} className="flex items-start gap-4">
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#F3F0FF] text-sm font-bold text-[var(--lohyra-brand)]"
            >
              {index + 1}
            </span>
            <span className="pt-1 text-sm leading-6 text-[var(--lohyra-ink)]">
              {step}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function HowItWorksPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--lohyra-brand)]">
          LOHYRA · THE JOURNEY
        </p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-[var(--lohyra-ink)] sm:text-4xl">
          How It Works
        </h1>
        <p className="mt-4 text-base leading-7 text-[var(--lohyra-muted)]">
          LOHYRA connects people looking for local services with women offering
          their skills in local communities. The steps below explain how Hirers
          and Providers use the platform, from exploring services or
          requirements to completing a service.
        </p>
      </header>

      <div className="mt-9 grid gap-6 md:grid-cols-2">
        <JourneyColumn title="For Hirers" steps={hirerSteps} />
        <JourneyColumn title="For Providers" steps={providerSteps} />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl bg-[#F3F0FF] p-6">
          <h2 className="text-lg font-bold">Looking for a local service?</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--lohyra-muted)]">
            Explore Services
          </p>
        </section>
        <section className="rounded-2xl border border-[var(--lohyra-line)] bg-white p-6">
          <h2 className="text-lg font-bold">Ready to offer your skills?</h2>
          <a
            href="/demo"
            className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--lohyra-brand)] px-5 py-3 text-sm font-bold text-white transition hover:bg-[var(--lohyra-brand-dark)] focus:outline-none focus:ring-2 focus:ring-[var(--lohyra-brand)] focus:ring-offset-2"
          >
            Become a Provider
          </a>
        </section>
      </div>

      <aside className="mt-8 rounded-2xl border border-[var(--lohyra-line)] bg-white p-6 sm:p-7">
        <h2 className="text-lg font-bold">When is a booking confirmed?</h2>
        <p className="mt-3 text-sm leading-7 text-[var(--lohyra-muted)]">
          A booking is confirmed only when both the Hirer and Provider approve
          the same latest proposal version. One participant&apos;s acceptance or
          selection alone does not confirm the booking. If the proposal
          changes, earlier approvals are no longer valid. The original
          schedule remains in effect until a reschedule is accepted.
        </p>
      </aside>
    </main>
  );
}
