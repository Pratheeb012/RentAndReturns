import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Handshake,
  LifeBuoy,
  Mail,
  MessageSquareWarning,
  PackagePlus,
  Phone,
  Send,
} from 'lucide-react';

const supportTopics = [
  {
    title: 'Submit or update a product listing.',
    description: 'Get help preparing product details, photos, or updating availability.',
    icon: PackagePlus,
  },
  {
    title: 'Make a rental request.',
    description: 'Need help specifying dates, category, or location for an item you want.',
    icon: ClipboardList,
  },
  {
    title: 'Confirm details before handing over a product.',
    description: 'Guidance on checking item condition, duration, and return expectations.',
    icon: Handshake,
  },
  {
    title: 'Report a problem or request support.',
    description: 'Reach out promptly if an issue or damage comes up during a rental.',
    icon: MessageSquareWarning,
  },
];

const initialForm = {
  fullName: '',
  email: '',
  mobile: '',
  subject: '',
  message: '',
};

export default function Help() {
  const [values, setValues] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submittedData, setSubmittedData] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function validateForm() {
    const nextErrors = {};

    if (!values.fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    if (!values.email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    const digitsOnly = values.mobile.replace(/\D/g, '');
    if (!values.mobile.trim()) {
      nextErrors.mobile = 'Please enter your mobile number.';
    } else if (digitsOnly.length < 8 || digitsOnly.length > 15) {
      nextErrors.mobile = 'Please enter a valid mobile number (8–15 digits).';
    }

    if (!values.subject.trim()) {
      nextErrors.subject = 'Please enter a subject.';
    }

    if (!values.message.trim() || values.message.trim().length < 10) {
      nextErrors.message = 'Please enter a message of at least 10 characters.';
    }

    return nextErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmittedData(null);
      return;
    }

    setErrors({});
    setSubmittedData({
      fullName: values.fullName.trim(),
      subject: values.subject.trim(),
    });
    setValues(initialForm);
  }

  function selectSupportTopic(topicTitle) {
    setValues((prev) => ({ ...prev, subject: topicTitle.replace(/\.$/, '') }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.subject;
      return next;
    });
    document.getElementById('help-contact-form')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <main>
      {/* Header */}
      <section className="bg-[#FFF5E8] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#EADBC4] bg-white px-3.5 py-1.5 text-xs font-bold text-[#292929]">
              <LifeBuoy size={14} className="text-[#E84848]" />
              Customer Support
            </div>
            <h1 className="mt-5 font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-[#292929] sm:text-5xl">
              Need Help? <span className="text-[#E84848]">We&apos;re Here for You.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#57524C] sm:text-lg">
              Reach out to the Rent &amp; Return team for help with product listings, rental
              requests, handoff questions, or reporting a problem.
            </p>
          </div>

          {/* Contact Information Cards */}
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            <a
              href="mailto:rentandreturn23@gmail.com"
              className="group flex items-start gap-4 rounded-2xl border border-[#EADBC4] bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-[#292929]"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#FFE45C] text-[#292929]">
                <Mail size={22} />
              </span>
              <div>
                <p className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                  Support Email
                </p>
                <p className="mt-1 font-display text-lg font-extrabold break-all text-[#292929] group-hover:text-[#E84848]">
                  rentandreturn23@gmail.com
                </p>
                <p className="mt-1 text-xs text-[#6C665F]">
                  Best for listing inquiries, rental questions, and detailed support.
                </p>
              </div>
            </a>

            <a
              href="tel:8667272246"
              className="group flex items-start gap-4 rounded-2xl border border-[#EADBC4] bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-[#292929]"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#FFE5E5] text-[#E84848]">
                <Phone size={22} />
              </span>
              <div>
                <p className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                  Customer Care
                </p>
                <p className="mt-1 font-display text-xl font-extrabold text-[#292929] group-hover:text-[#E84848]">
                  86672 72246
                </p>
                <p className="mt-1 text-xs text-[#6C665F]">
                  Call us for urgent rental assistance or issue resolution.
                </p>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* Common Topics + Contact Form */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
          {/* Common Support Topics */}
          <div className="lg:col-span-5">
            <p className="eyebrow">Common Support Topics</p>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#292929] sm:text-3xl">
              What can we help you with?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5E5851] sm:text-base">
              Select a topic below to pre-fill the message subject, or write your question directly
              in the form.
            </p>

            <div className="mt-6 space-y-3">
              {supportTopics.map(({ title, description, icon: Icon }) => (
                <button
                  key={title}
                  type="button"
                  onClick={() => selectSupportTopic(title)}
                  className="flex w-full items-start gap-3.5 rounded-2xl border border-[#EFE4D4] bg-[#FFF5E8]/60 p-4 text-left transition hover:border-[#292929]/40 hover:bg-[#FFF5E8]"
                >
                  <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FFE45C] text-[#292929]">
                    <Icon size={18} />
                  </span>
                  <div>
                    <p className="font-display text-sm font-extrabold text-[#292929]">{title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#5E5851]">{description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Contact Form UI */}
          <div className="lg:col-span-7" id="help-contact-form">
            <div className="rounded-3xl border border-[#EFE4D4] bg-[#FFF5E8]/55 p-6 shadow-xs sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-extrabold text-[#292929]">
                  Send a Support Message
                </h2>
                <span className="rounded-full border border-[#E5D7BF] bg-white px-3 py-1 text-[11px] font-bold text-[#6C665F]">
                  Demo Contact Form
                </span>
              </div>
              <p className="mt-2 text-sm text-[#5E5851]">
                This demonstration form validates your input on the frontend without sending data to
                a backend or email service.
              </p>

              {submittedData && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-950"
                >
                  <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-700" />
                  <div>
                    <p className="font-display text-sm font-extrabold">
                      Demo message received — thank you, {submittedData.fullName}!
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-900">
                      Topic: <strong>{submittedData.subject}</strong>. Since this is a frontend-only
                      demonstration form, no email was dispatched. For real inquiries, please write
                      to <span className="font-semibold">rentandreturn23@gmail.com</span> or call{' '}
                      <span className="font-semibold">86672 72246</span>.
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="help-fullName"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Full Name <span className="text-[#E84848]">*</span>
                    </label>
                    <input
                      id="help-fullName"
                      name="fullName"
                      type="text"
                      value={values.fullName}
                      onChange={handleChange}
                      placeholder="Your full name"
                      aria-invalid={Boolean(errors.fullName)}
                      className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:outline-none ${
                        errors.fullName
                          ? 'border-[#E84848] ring-1 ring-[#E84848]'
                          : 'border-[#E2D6C3] focus:border-[#292929]'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs font-semibold text-[#E84848]">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="help-mobile"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Mobile Number <span className="text-[#E84848]">*</span>
                    </label>
                    <input
                      id="help-mobile"
                      name="mobile"
                      type="tel"
                      value={values.mobile}
                      onChange={handleChange}
                      placeholder="e.g. 98765 43210"
                      aria-invalid={Boolean(errors.mobile)}
                      className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:outline-none ${
                        errors.mobile
                          ? 'border-[#E84848] ring-1 ring-[#E84848]'
                          : 'border-[#E2D6C3] focus:border-[#292929]'
                      }`}
                    />
                    {errors.mobile && (
                      <p className="mt-1 text-xs font-semibold text-[#E84848]">{errors.mobile}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="help-email"
                    className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                  >
                    Email <span className="text-[#E84848]">*</span>
                  </label>
                  <input
                    id="help-email"
                    name="email"
                    type="email"
                    value={values.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:outline-none ${
                      errors.email
                        ? 'border-[#E84848] ring-1 ring-[#E84848]'
                        : 'border-[#E2D6C3] focus:border-[#292929]'
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs font-semibold text-[#E84848]">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="help-subject"
                    className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                  >
                    Subject <span className="text-[#E84848]">*</span>
                  </label>
                  <input
                    id="help-subject"
                    name="subject"
                    type="text"
                    value={values.subject}
                    onChange={handleChange}
                    placeholder="How can we help?"
                    aria-invalid={Boolean(errors.subject)}
                    className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:outline-none ${
                      errors.subject
                        ? 'border-[#E84848] ring-1 ring-[#E84848]'
                        : 'border-[#E2D6C3] focus:border-[#292929]'
                    }`}
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs font-semibold text-[#E84848]">{errors.subject}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="help-message"
                    className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                  >
                    Message <span className="text-[#E84848]">*</span>
                  </label>
                  <textarea
                    id="help-message"
                    name="message"
                    rows={4}
                    value={values.message}
                    onChange={handleChange}
                    placeholder="Share the details of your question or issue..."
                    aria-invalid={Boolean(errors.message)}
                    className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:outline-none ${
                      errors.message
                        ? 'border-[#E84848] ring-1 ring-[#E84848]'
                        : 'border-[#E2D6C3] focus:border-[#292929]'
                    }`}
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs font-semibold text-[#E84848]">{errors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E84848] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#d43c3c] sm:w-auto"
                >
                  Send Message
                  <Send size={15} />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

