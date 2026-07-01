import type { Metadata } from "next";
import BreathingVisualizer from "../src/components/BreathingVisualizer";
import BgPicker from "../src/components/BgPicker";

export const metadata: Metadata = {
  title: "Home",
  description:
    "A free, minimal, zero-distraction tool to guide your breathing practice. Lower stress, reduce cortisol, and improve focus.",
};

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "How many times should I repeat box breathing?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "For optimal results, aim for at least 4 to 5 consecutive cycles. However, even just one or two minutes of practice can significantly lower your heart rate and bring you back to the present moment.",
        },
      },
      {
        "@type": "Question",
        name: "Does box breathing work for panic attacks?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. During a panic attack, your breathing becomes shallow and rapid. Box breathing forces your body into a deep, rhythmic pattern, signaling to your brain that you are safe and helping to deactivate the &quot;fight or flight&quot; response.",
        },
      },
      {
        "@type": "Question",
        name: "Can I do this with my eyes open?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Absolutely. While closing your eyes can deepen relaxation, this visualizer is specifically designed with a soft, minimal interface to help you maintain focus even with your eyes open, making it perfect for office environments.",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="flex min-h-screen flex-col items-center justify-start text-slate-800">
        <div className="flex w-full flex-col items-center py-12 px-6 sm:px-8 sm:py-16">
          <div className="w-full max-w-2xl text-center mb-10">
            <div className="flex justify-end mb-4">
              <BgPicker />
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl mb-4">
              Breathing Visualizer
            </h1>
            <p className="text-slate-600 text-base sm:text-lg max-w-xl mx-auto">
              A free, minimal, zero-distraction tool to guide your daily
              mindfulness practice. Use it anywhere, anytime.
            </p>
          </div>

          <section
            aria-label="Interactive breathing visualizer"
            className="flex w-full max-w-2xl flex-col items-center z-10 relative mb-16"
          >
            <BreathingVisualizer />
          </section>
        </div>

        {/* SEO & E-E-A-T Content Area */}
        <section className="w-full bg-slate-50/50 border-t border-slate-200/50 py-16 px-6 sm:px-8">
          <div className="max-w-2xl mx-auto flex flex-col gap-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {/* Science Behind It */}
              <article>
                <h2 className="text-sm font-semibold tracking-wide text-slate-400 uppercase mb-3">
                  The Science Behind It
                </h2>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Box breathing directly stimulates the{" "}
                  <strong>Vagus Nerve</strong>, the primary component of your{" "}
                  <strong>Parasympathetic Nervous System</strong>. By
                  intentionally controlling your respiratory rate, you actively
                  signal your brain to halt the production of cortisol (the
                  stress hormone), slowing your heart rate and restoring
                  emotional equilibrium.
                </p>
              </article>

              {/* When to Use */}
              <article>
                <h2 className="text-sm font-semibold tracking-wide text-slate-400 uppercase mb-3">
                  When To Use This Tool
                </h2>
                <ul className="text-sm text-slate-500 leading-relaxed flex flex-col gap-2">
                  <li className="flex items-start">
                    <span className="text-slate-300 mr-2">—</span> Before public
                    speaking
                  </li>
                  <li className="flex items-start">
                    <span className="text-slate-300 mr-2">—</span> Sleep
                    preparation
                  </li>
                  <li className="flex items-start">
                    <span className="text-slate-300 mr-2">—</span> Mid-workday
                    reset
                  </li>
                  <li className="flex items-start">
                    <span className="text-slate-300 mr-2">—</span> Panic &
                    anxiety spikes
                  </li>
                </ul>
              </article>
            </div>

            {/* FAQ Accordion */}
            <article className="mt-8 pt-8 border-t border-slate-200/30">
              <h2 className="text-sm font-semibold tracking-wide text-slate-400 uppercase mb-6 text-center">
                Frequently Asked Questions
              </h2>

              <div className="flex flex-col gap-4">
                <details className="group [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer items-center justify-between text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors">
                    <span>How many times should I repeat box breathing?</span>
                    <span className="ml-4 flex h-5 w-5 items-center justify-center text-slate-400 transition group-open:-rotate-180">
                      <svg
                        fill="none"
                        height="24"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                        width="24"
                      >
                        <path d="M6 9l6 6 6-6"></path>
                      </svg>
                    </span>
                  </summary>
                  <p className="mt-4 text-sm text-slate-500 leading-relaxed pl-2 border-l border-slate-200">
                    For optimal results, aim for at least 4 to 5 consecutive
                    cycles. However, even just one or two minutes of practice
                    can significantly lower your heart rate and bring you back
                    to the present moment.
                  </p>
                </details>

                <details className="group [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer items-center justify-between text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors">
                    <span>Does box breathing work for panic attacks?</span>
                    <span className="ml-4 flex h-5 w-5 items-center justify-center text-slate-400 transition group-open:-rotate-180">
                      <svg
                        fill="none"
                        height="24"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                        width="24"
                      >
                        <path d="M6 9l6 6 6-6"></path>
                      </svg>
                    </span>
                  </summary>
                  <p className="mt-4 text-sm text-slate-500 leading-relaxed pl-2 border-l border-slate-200">
                    Yes. During a panic attack, your breathing becomes shallow
                    and rapid. Box breathing forces your body into a deep,
                    rhythmic pattern, signaling to your brain that you are safe
                    and helping to deactivate the &quot;fight or flight&quot;
                    response.
                  </p>
                </details>

                <details className="group [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer items-center justify-between text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors">
                    <span>Can I do this with my eyes open?</span>
                    <span className="ml-4 flex h-5 w-5 items-center justify-center text-slate-400 transition group-open:-rotate-180">
                      <svg
                        fill="none"
                        height="24"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                        width="24"
                      >
                        <path d="M6 9l6 6 6-6"></path>
                      </svg>
                    </span>
                  </summary>
                  <p className="mt-4 text-sm text-slate-500 leading-relaxed pl-2 border-l border-slate-200">
                    Absolutely. While closing your eyes can deepen relaxation,
                    this visualizer is specifically designed with a soft,
                    minimal interface to help you maintain focus even with your
                    eyes open, making it perfect for office environments.
                  </p>
                </details>
              </div>
            </article>
          </div>
        </section>

        <footer className="w-full text-center py-8 text-xs text-slate-400">
          Breathe in. Breathe out. Repeat.
        </footer>
      </main>
    </>
  );
}
