import type { ProcessStep } from '../types/aevora';

interface ProcessSectionProps {
  title: string;
  steps: ProcessStep[];
}

export function ProcessSection({ title, steps }: ProcessSectionProps) {
  return (
    <section id="processo" className="py-20 lg:py-28 bg-white text-slate-900 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#A87E26] mb-3">
            Como Trabalhamos
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#06142E] leading-tight">
            {title}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {steps.map((step, index) => (
            <div
              key={step.number}
              className="relative p-7 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="font-display text-3xl font-bold text-[#C89B3C] tabular-nums">
                    {step.number}
                  </span>
                  {index < steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="hidden lg:block h-px w-10 bg-slate-300"
                    />
                  )}
                </div>

                <h3 className="font-display text-xl font-bold text-[#06142E]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
