import { Check } from "lucide-react";

export type SelectorStep = "application" | "properties" | "results";
type NavigationStep = SelectorStep | "compare";

export const selectorSteps: { id: SelectorStep; label: string; num: number }[] = [
  { id: "application", label: "Application", num: 1 },
  { id: "properties", label: "Requirements", num: 2 },
  { id: "results", label: "Results", num: 3 },
];

const navigationSteps = [...selectorSteps, { id: "compare" as const, label: "Compare", num: 4 }];

const SelectorSteps = ({ currentStep, lastSelectorStep, onSelect }: {
  currentStep: NavigationStep;
  lastSelectorStep?: SelectorStep;
  onSelect: (step: NavigationStep) => void;
}) => {
  const completedIndex = navigationSteps.findIndex((step) =>
    step.id === (currentStep === "compare" ? lastSelectorStep ?? "application" : currentStep),
  );

  return (
    <nav aria-label="Selector steps" className="mx-auto flex w-full max-w-xl items-start">
      {navigationSteps.map((step, index) => {
        const active = step.id === currentStep;
        const completed = index < completedIndex;
        return (
          <div key={step.id} className={`flex shrink-0 items-center ${index < navigationSteps.length - 1 ? "w-[calc((100%-2.75rem)/3)]" : ""}`}>
            <button type="button" onClick={() => onSelect(step.id)} aria-current={active ? "step" : undefined} className="flex w-11 min-w-0 shrink-0 flex-col items-center gap-2">
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl border text-sm font-bold transition-all duration-300 ${
                active
                  ? `hoganas-gradient-warm text-primary-foreground shadow-lg shadow-primary/20 ${step.id === "application" ? "border-transparent" : "border-primary/40"}`
                  : completed
                    ? "border-primary/30 bg-accent/15 text-primary"
                    : "border-primary/30 bg-muted text-muted-foreground"
              }`}>
                {completed ? <Check className="h-4 w-4" aria-hidden="true" /> : step.num}
              </span>
              <span className={`whitespace-nowrap text-[11px] font-semibold ${active ? "text-foreground" : "text-muted-foreground"}`}>
                {step.label}
              </span>
            </button>
            {index < navigationSteps.length - 1 && (
              <div aria-hidden="true" className={`mx-2 mb-5 h-0.5 flex-1 rounded-full transition-colors sm:mx-3 ${completed ? "bg-accent/30" : "bg-border"}`} />
            )}
          </div>
        );
      })}
    </nav>
  );
};

export default SelectorSteps;
