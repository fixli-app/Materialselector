import { motorDesignerApplications, scorePropertyKeys, type ScorePropertyKey } from "@/data/materials";

export interface ComparisonWeight {
  key: ScorePropertyKey;
  value: number;
}

export interface ComparisonContext {
  applicationId: string | null;
  showApplicationRecommendation: boolean;
  weights: ComparisonWeight[];
}

export const SELECTOR_STORAGE_KEY = "hoganas-selector-state";

export function loadComparisonContext(): ComparisonContext {
  const empty: ComparisonContext = { applicationId: null, showApplicationRecommendation: false, weights: [] };
  try {
    const raw = sessionStorage.getItem(SELECTOR_STORAGE_KEY);
    if (!raw) {
      const savedId = localStorage.getItem("hoganas-selected-application");
      const applicationId = motorDesignerApplications.some((app) => app.id === savedId) ? savedId : null;
      return { ...empty, applicationId, showApplicationRecommendation: applicationId !== null };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return empty;
    const state = parsed as Record<string, unknown>;
    const applicationId = typeof state.applicationId === "string"
      && motorDesignerApplications.some((app) => app.id === state.applicationId)
      ? state.applicationId
      : null;
    const passiveFrequencyKeys: ScorePropertyKey[] = ["coreLossHigh10k", "coreLossHigh20k", "coreLossHigh30k", "coreLossLow50", "coreLossLow60"];
    const excluded = applicationId === "transformers"
      ? ["coreLossLow", "coreLoss400", "coreLossHigh"]
      : applicationId ? passiveFrequencyKeys : [];
    const weights: ComparisonWeight[] = [];
    if (Array.isArray(state.weights)) {
      state.weights.forEach((value: unknown) => {
        if (!value || typeof value !== "object" || Array.isArray(value)) return;
        const weight = value as Record<string, unknown>;
        if (
          typeof weight.key !== "string"
          || !scorePropertyKeys.some((key) => key === weight.key)
          || excluded.includes(weight.key)
          || weight.active !== true
          || typeof weight.value !== "number"
          || !Number.isFinite(weight.value)
        ) return;
        const key = scorePropertyKeys.find((item) => item === weight.key)!;
        if (applicationId === "transformers" && key === "permeability") return;
        weights.push({ key, value: Math.round(Math.min(100, Math.max(10, weight.value)) / 5) * 5 });
      });
    }
    const hasActiveWeights = Array.isArray(state.weights) && state.weights.some((value: unknown) => {
      if (!value || typeof value !== "object" || Array.isArray(value)) return false;
      const weight = value as Record<string, unknown>;
      return weight.active === true && typeof weight.key === "string"
        && scorePropertyKeys.some((key) => key === weight.key) && !excluded.includes(weight.key);
    });

    return {
      applicationId,
      showApplicationRecommendation: applicationId !== null && !(state.hasUserFineTuned === true && !hasActiveWeights),
      weights: !applicationId || state.hasUserFineTuned === true ? weights : [],
    };
  } catch (error) {
    console.warn("Could not load comparison context from browser storage", error);
    return empty;
  }
}
