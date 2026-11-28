const steps = [
  {
    number: '01',
    title: 'Post or Request',
    description:
      'Product owners share what they have available to rent, while renters share what they need and when.',
  },
  {
    number: '02',
    title: 'Connect',
    description:
      'Rent & Return helps connect interested renters with owners so both sides can confirm price, timing, and details.',
  },
  {
    number: '03',
    title: 'Rent & Return',
    description:
      'Use the product for your agreed duration and return it cleanly when finished so someone else can benefit next.',
  },
];

/**
 * Three-step explanation of the Rent & Return C2C rental flow.
 */
export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="bg-[#FFF5E8]/70 py-16 sm:py-20"
      aria-labelledby="how-it-works-heading"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">How It Works</p>
          <h2
            id="how-it-works-heading"
            className="font-display text-3xl font-extrabold tracking-tight text-[#292929] sm:text-4xl"
          >
            Three simple steps from need to return.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#5E5851]">
            Designed to keep sharing and renting practical, transparent, and easy to coordinate.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.number}
              className="rounded-2xl border border-[#EFE3D0] bg-white p-7 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFE45C] font-display text-base font-extrabold text-[#292929]">
                {step.number}
              </div>
              <h3 className="mt-5 font-display text-xl font-extrabold text-[#292929]">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5E5851]">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

