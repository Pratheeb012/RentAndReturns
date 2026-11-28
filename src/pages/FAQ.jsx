import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, HelpCircle, Mail, Phone } from 'lucide-react';

const faqs = [
  {
    question: 'What is Rent & Return?',
    answer:
      'Rent & Return is a customer-to-customer (C2C) rental platform that connects product owners who have useful items to share with people who need those products temporarily.',
  },
  {
    question: 'How can I list my product for rent?',
    answer:
      'Owners submit product information—such as category, item details, condition, location, expected rental price, and availability—for review. Once reviewed, our team helps connect you with interested renters.',
  },
  {
    question: 'How do I rent a product?',
    answer:
      'Buyers and renters can explore available rental categories or submit their specific requirements, including preferred dates and location. Before proceeding, you confirm final pricing, duration, and handoff terms directly with the owner.',
  },
  {
    question: 'How is the rental price decided?',
    answer:
      'Product owners share an expected rental price when submitting their item. Both the owner and the renter should confirm the final rental price, duration, and any return terms together before starting the rental.',
  },
  {
    question: 'What if an item gets damaged before returning it?',
    answer:
      'If an item is damaged during the rental period, both parties should communicate openly right away. Contact the product owner and reach out to the Rent & Return support team promptly via rentandreturn23@gmail.com or 86672 72246 so the issue can be reviewed.',
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <main>
      <section className="bg-[#FFF5E8] py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#EADBC4] bg-white px-3.5 py-1.5 text-xs font-bold text-[#292929]">
            <HelpCircle size={14} className="text-[#E84848]" />
            Frequently Asked Questions
          </div>

          <h1 className="mt-5 font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-[#292929] sm:text-5xl">
            Answers to your key rental questions.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#57524C] sm:text-lg">
            Learn how Rent &amp; Return connects owners and renters, how listings and requests work,
            and what to expect before handing over or returning an item.
          </p>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-16" aria-label="FAQ accordion">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <div className="space-y-3.5">
            {faqs.map((item, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={item.question}
                  className={`overflow-hidden rounded-2xl border transition ${
                    isOpen
                      ? 'border-[#292929]/25 bg-[#FFF5E8]/45 shadow-xs'
                      : 'border-[#EDE1CE] bg-white hover:border-[#D9C8AE]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : index)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="font-display text-base font-extrabold text-[#292929] sm:text-lg">
                      {item.question}
                    </span>
                    <ChevronDown
                      size={20}
                      className={`shrink-0 text-[#E84848] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#EFE3D0] bg-white px-6 py-5 text-sm leading-relaxed text-[#57524C] sm:text-base">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Contact Support CTA */}
          <div className="mt-12 rounded-3xl bg-[#FFE45C] p-8 shadow-sm sm:p-10">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <p className="text-xs font-extrabold tracking-[0.14em] text-[#E84848] uppercase">
                  Still Need Assistance?
                </p>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-[#292929] sm:text-3xl">
                  Have a question we haven&apos;t covered?
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#433E38] sm:text-base">
                  Our support team is available to help with listings, rental requests, or general
                  platform questions.
                </p>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs font-bold text-[#292929]">
                  <a
                    href="mailto:rentandreturn23@gmail.com"
                    className="inline-flex items-center gap-1.5 hover:text-[#E84848]"
                  >
                    <Mail size={14} />
                    rentandreturn23@gmail.com
                  </a>
                  <a
                    href="tel:8667272246"
                    className="inline-flex items-center gap-1.5 hover:text-[#E84848]"
                  >
                    <Phone size={14} />
                    86672 72246
                  </a>
                </div>
              </div>

              <Link
                to="/help"
                className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-[#292929] px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#E84848] md:self-auto"
              >
                Contact Support
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

