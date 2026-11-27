import type { Metadata } from "next";
import { WaitlistForm } from "./waitlist-form";

export const metadata: Metadata = {
  title: "Mid-term rentals in San Miguel | Mexico Home Finder",
  description:
    "Stay in San Miguel de Allende for a month or six. Verified homes, English-speaking hosts, direct bookings without Airbnb fees. Launching June 2026.",
  openGraph: {
    title: "Mid-term rentals in San Miguel de Allende",
    description:
      "Stay for a month or six. Skip the Airbnb fees. Launching June 2026.",
    url: "https://mexicohomefinder.com/stays",
    siteName: "Mexico Home Finder",
    type: "website",
  },
};

export default async function StaysPage({
  searchParams,
}: {
  searchParams: Promise<{ source?: string }>;
}) {
  const { source } = await searchParams;

  return (
    <main className="min-h-screen bg-[#faf8f5] text-[#2a2a2a] font-sans">
      {/* ================================================================= */}
      {/* NAV                                                                */}
      {/* ================================================================= */}
      <header className="border-b border-[#e8e2d8]">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-6 flex items-center justify-between">
          <a
            href="/"
            className="font-display text-xl text-[#AE7152] tracking-tight"
          >
            Mexico Home Finder
          </a>
          <a
            href="#waitlist"
            className="hidden md:inline-block text-sm text-[#2a2a2a] hover:text-[#AE7152] transition-colors tracking-wide"
          >
            Get early access →
          </a>
        </div>
      </header>

      {/* ================================================================= */}
      {/* HERO                                                               */}
      {/* ================================================================= */}
      <section className="border-b border-[#e8e2d8]">
        <div className="max-w-6xl mx-auto px-6 md:px-10 pt-20 md:pt-32 pb-20 md:pb-28">
          <div className="grid md:grid-cols-12 gap-8 md:gap-12 items-end">
            <div className="md:col-span-8">
              <p className="text-xs tracking-[0.2em] uppercase text-[#AE7152] mb-8">
                Mexico Home Finder / Stays
              </p>
              <h1 className="font-display text-5xl md:text-7xl lg:text-8xl leading-[0.95] tracking-tight text-[#2a2a2a] mb-8">
                Stay in San Miguel
                <br />
                for a month
                <br />
                <span className="italic text-[#AE7152]">or six.</span>
              </h1>
              <p className="text-lg md:text-xl leading-relaxed text-[#4a4a4a] max-w-2xl">
                Skip the Airbnb fees. Verified homes, English-speaking hosts,
                direct bookings with property managers who actually answer
                their phone.
              </p>
            </div>
            <div className="md:col-span-4 md:pb-4">
              <div className="border-l-2 border-[#AE7152] pl-6">
                <p className="text-xs tracking-[0.2em] uppercase text-[#6b6b6b] mb-2">
                  Launching
                </p>
                <p className="font-display text-3xl text-[#2D4A34]">
                  June 2026
                </p>
                <p className="text-sm text-[#6b6b6b] mt-2">
                  San Miguel de Allende
                </p>
              </div>
              <a
                href="#waitlist"
                className="inline-block mt-8 bg-[#b96048] text-white px-8 py-4 text-base tracking-wide hover:bg-[#a2533d] transition-colors"
              >
                Get early access →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* THE PROBLEM                                                        */}
      {/* ================================================================= */}
      <section className="border-b border-[#e8e2d8] bg-[#f4f1eb]">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-20 md:py-28">
          <div className="mb-16 max-w-3xl">
            <p className="text-xs tracking-[0.2em] uppercase text-[#AE7152] mb-4">
              The problem
            </p>
            <h2 className="font-display text-4xl md:text-5xl leading-tight tracking-tight">
              If you've tried to book a long stay in Mexico, you already know.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 md:gap-12">
            <Problem
              number="01"
              title="Airbnb fees stack up fast"
              body="On a 3-month stay, service fees and cleaning can add 20%+ to what you actually pay."
            />
            <Problem
              number="02"
              title="Long-term agents won't touch you"
              body="Most want a 12-month lease and a Mexican co-signer. They're not built for nomads."
            />
            <Problem
              number="03"
              title="Facebook groups are a lottery"
              body="Good places get snapped up in hours. Scams get posted daily."
            />
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* WHAT WE'RE BUILDING                                                */}
      {/* ================================================================= */}
      <section className="border-b border-[#e8e2d8]">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-20 md:py-28">
          <div className="grid md:grid-cols-12 gap-8 md:gap-16">
            <div className="md:col-span-5">
              <p className="text-xs tracking-[0.2em] uppercase text-[#AE7152] mb-4">
                What we're building
              </p>
              <h2 className="font-display text-4xl md:text-5xl leading-tight tracking-tight text-[#2a2a2a]">
                A small, curated list of homes in San Miguel.
              </h2>
              <p className="mt-6 text-base text-[#AE7152] tracking-wide">
                For stays of 28 nights or more.
              </p>
            </div>

            <div className="md:col-span-7 space-y-6 text-lg leading-relaxed text-[#2a2a2a]">
              <p>
                Mexico Home Finder is run from San Miguel by people who live
                here. We work with a short list of property managers we know
                personally, vet their homes in person, and only list places
                we'd send a friend to.
              </p>
              <p>
                No subscription. No booking fees on your side. You book direct
                with the property manager — we just make sure the listing is
                real, the photos are honest, and someone responds to your
                messages.
              </p>
            </div>
          </div>

          {/* Three pillars */}
          <div className="mt-20 grid md:grid-cols-3 gap-px bg-[#e8e2d8] border border-[#e8e2d8]">
            <Pillar
              title="Verified homes"
              body="Visited in person. Photos match reality."
            />
            <Pillar
              title="English-speaking hosts"
              body="No Google Translate required."
            />
            <Pillar
              title="28 nights minimum"
              body="Built for stays Airbnb makes expensive."
            />
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* HOW IT WORKS                                                       */}
      {/* ================================================================= */}
      <section className="border-b border-[#e8e2d8] bg-[#2D4A34] text-[#faf8f5]">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-20 md:py-28">
          <div className="mb-16 max-w-3xl">
            <p className="text-xs tracking-[0.2em] uppercase text-[#d4b678] mb-4">
              How it works
            </p>
            <h2 className="font-display text-4xl md:text-5xl leading-tight tracking-tight">
              Three steps. No apps to download.
            </h2>
          </div>

          <div className="space-y-px">
            <Step
              number="01"
              title="Tell us what you're looking for"
              body="Join the early access list — length of stay, budget, which neighborhoods interest you."
            />
            <Step
              number="02"
              title="Get the list when we launch"
              body="June 2026. You'll see our full SMA inventory before it goes public."
            />
            <Step
              number="03"
              title="Book direct with the manager"
              body="We introduce you. You deal with them from there. No middleman fees on your side."
            />
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* WAITLIST FORM                                                      */}
      {/* ================================================================= */}
      <section
        id="waitlist"
        className="border-b border-[#e8e2d8] scroll-mt-20"
      >
        <div className="max-w-4xl mx-auto px-6 md:px-10 py-20 md:py-28">
          <div className="mb-12 text-center">
            <p className="text-xs tracking-[0.2em] uppercase text-[#AE7152] mb-4">
              Early access
            </p>
            <h2 className="font-display text-4xl md:text-5xl leading-tight tracking-tight mb-6">
              Be first in line for June.
            </h2>
            <p className="text-lg text-[#4a4a4a] max-w-2xl mx-auto leading-relaxed">
              We're opening with around 20 properties across Centro, Guadalupe,
              San Antonio, and surrounding neighborhoods. Early access list
              gets first look, 48 hours before public launch.
            </p>
          </div>

          <WaitlistForm source={source} />
        </div>
      </section>

      {/* ================================================================= */}
      {/* ABOUT                                                              */}
      {/* ================================================================= */}
      <section className="border-b border-[#e8e2d8] bg-[#f4f1eb]">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-20 md:py-28">
          <div className="grid md:grid-cols-12 gap-8 md:gap-16">
            <div className="md:col-span-4">
              <p className="text-xs tracking-[0.2em] uppercase text-[#AE7152] mb-4">
                Who's curating this
              </p>
              <h2 className="font-display text-4xl md:text-5xl leading-tight tracking-tight">
                We were
                <br />
                <span className="italic text-[#AE7152]">nomads too.</span>
              </h2>
            </div>

            <div className="md:col-span-8 space-y-6 text-lg leading-relaxed text-[#2a2a2a]">
              <p>
                Three years ago we came to San Miguel for a stay and didn't
                leave.
              </p>
              <p>
                We're an architect and interior designer working in SMA under
                our agency{" "}
                <a
                  href="https://spika.mx"
                  className="text-[#AE7152] underline underline-offset-4 hover:text-[#b96048]"
                >
                  Spika
                </a>
                . We've spent the last three years walking through houses
                here — clients' homes, friends' rentals, our own projects —
                and we know the difference between a photogenic apartment and
                a good place to actually live for three months.
              </p>
              <p>
                That's the whole point of /stays. We vet every property
                personally. If the light is bad, the bed is cheap, or the
                manager takes two days to answer a message, it doesn't go on
                the list.
              </p>
              <p>
                Small, local, honest. That's the whole brief.
              </p>

              <div className="pt-6 border-t border-[#d9d4cc] mt-10">
                <p className="font-display text-xl text-[#2D4A34]">
                  — Graham Jack
                </p>
                <p className="text-sm text-[#6b6b6b] italic mt-1">
                  San Miguel de Allende
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* FAQ                                                                */}
      {/* ================================================================= */}
      <section className="border-b border-[#e8e2d8]">
        <div className="max-w-4xl mx-auto px-6 md:px-10 py-20 md:py-28">
          <div className="mb-16">
            <p className="text-xs tracking-[0.2em] uppercase text-[#AE7152] mb-4">
              FAQ
            </p>
            <h2 className="font-display text-4xl md:text-5xl leading-tight tracking-tight">
              Things people will probably ask.
            </h2>
          </div>

          <div className="divide-y divide-[#e8e2d8] border-y border-[#e8e2d8]">
            <Faq q="How is this different from Airbnb?">
              Airbnb is built for nightly turnover. When you book a 3-month
              stay, you still pay short-stay fees — typically 14–16% in service
              fees plus cleaning. Our listings are only for 28+ nights and
              pricing is set by the property manager without Airbnb's margin
              on top.
            </Faq>
            <Faq q="Do you own the properties?">
              No. We work with independent property managers and owners in
              San Miguel whose homes we've personally vetted. You book
              directly with them.
            </Faq>
            <Faq q="Can I see the properties before I commit?">
              Yes. Once you're on the list and we launch, you'll see full
              listings with photos, floor plans, pricing, and the manager's
              contact details. No obligation.
            </Faq>
            <Faq q="Are prices in pesos or dollars?">
              Pesos (MXN). Most managers quote in pesos. You pay in pesos (or
              whatever the manager accepts — usually bank transfer or Wise).
            </Faq>
            <Faq q="What cities do you cover?">
              San Miguel de Allende only at launch. CDMX, Oaxaca, Mérida, and
              Puerto Vallarta are on the roadmap once SMA is running smoothly.
            </Faq>
            <Faq q="Are you legal / registered in Mexico?">
              Yes. Mexico Home Finder operates out of San Miguel de Allende.
              We're not a broker or payment intermediary — just a curated
              listing service.
            </Faq>
            <Faq q="I'm a property manager in SMA. Can I list with you?">
              Probably, yes — if your properties fit. Email{" "}
              <a
                href="mailto:jack@mexicohomefinder.com"
                className="text-[#AE7152] underline underline-offset-4"
              >
                jack@mexicohomefinder.com
              </a>{" "}
              and we'll send details.
            </Faq>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* FOOTER                                                             */}
      {/* ================================================================= */}
      <footer className="bg-[#faf8f5]">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-display text-lg text-[#AE7152]">
              Mexico Home Finder
            </p>
            <p className="text-xs text-[#6b6b6b] mt-1">
              © {new Date().getFullYear()} · San Miguel de Allende
            </p>
          </div>
          <div className="flex items-center gap-8 text-sm">
            <a
              href="/"
              className="text-[#2a2a2a] hover:text-[#AE7152] transition-colors"
            >
              Main site
            </a>
            <a
              href="mailto:jack@mexicohomefinder.com"
              className="text-[#2a2a2a] hover:text-[#AE7152] transition-colors"
            >
              jack@mexicohomefinder.com
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function Problem({
  number,
  title,
  body,
}: {
  number: string;
  title: string;
  body: string;
}) {
  return (
    <div>
      <p className="font-display text-sm text-[#AE7152] tracking-widest mb-4">
        {number}
      </p>
      <h3 className="font-display text-2xl md:text-3xl leading-tight mb-3 text-[#2a2a2a]">
        {title}
      </h3>
      <p className="text-[#4a4a4a] leading-relaxed">{body}</p>
    </div>
  );
}

function Pillar({ title, body }: { title: string; body: string }) {
  return (
    <div className="bg-[#faf8f5] p-8 md:p-10">
      <h4 className="font-display text-xl text-[#2D4A34] mb-3">{title}</h4>
      <p className="text-sm text-[#4a4a4a] leading-relaxed">{body}</p>
    </div>
  );
}

function Step({
  number,
  title,
  body,
}: {
  number: string;
  title: string;
  body: string;
}) {
  return (
    <div className="grid grid-cols-12 gap-4 md:gap-8 py-8 md:py-10 border-t border-[#3d5a44] first:border-t-0 items-start">
      <div className="col-span-2 md:col-span-1">
        <p className="font-display text-2xl md:text-3xl text-[#d4b678]">
          {number}
        </p>
      </div>
      <div className="col-span-10 md:col-span-11 grid md:grid-cols-12 gap-4">
        <h3 className="md:col-span-5 font-display text-2xl md:text-3xl leading-tight text-[#faf8f5]">
          {title}
        </h3>
        <p className="md:col-span-7 text-base md:text-lg leading-relaxed text-[#c9d4ce] md:pt-2">
          {body}
        </p>
      </div>
    </div>
  );
}

function Faq({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <details className="group py-6 cursor-pointer">
      <summary className="flex items-start justify-between gap-6 list-none">
        <h3 className="font-display text-xl md:text-2xl text-[#2a2a2a] leading-snug">
          {q}
        </h3>
        <span className="text-[#AE7152] text-2xl font-light shrink-0 group-open:rotate-45 transition-transform duration-200">
          +
        </span>
      </summary>
      <div className="mt-4 text-base md:text-lg leading-relaxed text-[#4a4a4a] max-w-3xl">
        {children}
      </div>
    </details>
  );
}
