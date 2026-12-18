import { useState, useMemo, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  materials,
  getScoreProperty,
  getPropertyDisplayValue,
  getPropertyInfo,
  propertyLabels,
  scorePropertyKeys,
  technologyAreas,
  motorDesignerApplications,
  somaloyMaterialFamilies,
  selectGeometryVariant,
  selectSinteredIronVariant,
  recommendationGroupIncludesMaterial,
  type Material,
  type MotorDesignerApplication,
  type ScorePropertyKey,
} from "@/data/materials";
import type { SinteringAtmosphere } from "@/data/sinteredIron";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import MaterialCard from "./MaterialCard";
import ContactCallout from "./ContactCallout";
import PdfModal from "./PdfModal";
import RadarChart from "./RadarChart";
import { RotateCcw, ChevronRight, ArrowLeft, X, Check, Info } from "lucide-react";
import simpleGeometryImage from "@/assets/simple-geometry.png";
import complexGeometryImage from "@/assets/complex-geometry.png";
import AnimatedSection, { StaggerContainer, StaggerItem } from "./AnimatedSection";
import { brandColors, chartSeriesColors } from "@/lib/brandColors";
import { SELECTOR_STORAGE_KEY } from "@/lib/comparisonContext";
import tractionMotorsImage from "@/assets/application-traction-motors.png";
import lightMobilityMotorsImage from "@/assets/application-light-mobility-motors.png";
import electricPumpsImage from "@/assets/application-electric-pumps.png";
import compressorsFansBlowersImage from "@/assets/application-compressors-fans-blowers.png";
import roboticsCompactMotorsImage from "@/assets/application-robotics-compact-motors.png";
import dronesImage from "@/assets/application-drones.png";
import passiveComponentsImage from "@/assets/application-passive-components.png";
import solenoidsActuatorsImage from "@/assets/application-solenoids-actuators.png";
import tractionMotorsWebp from "@/assets/application-traction-motors.webp";
import lightMobilityMotorsWebp from "@/assets/application-light-mobility-motors.webp";
import electricPumpsWebp from "@/assets/application-electric-pumps.webp";
import compressorsFansBlowersWebp from "@/assets/application-compressors-fans-blowers.webp";
import roboticsCompactMotorsWebp from "@/assets/application-robotics-compact-motors.webp";
import dronesWebp from "@/assets/application-drones.webp";
import passiveComponentsWebp from "@/assets/application-passive-components.webp";
import solenoidsActuatorsWebp from "@/assets/application-solenoids-actuators.webp";

type PropertyKey = ScorePropertyKey;

interface PropertyWeight {
  key: PropertyKey;
  value: number;
  active: boolean;
}

const allPropertyKeys = scorePropertyKeys;
const smcPropertyKeys: PropertyKey[] = [
  "permeability",
  "coreLossLow",
  "coreLoss400",
  "coreLossHigh",
  "coreLossHigh10k",
  "coreLossHigh20k",
  "coreLossHigh30k",
  "coreLossLow50",
  "coreLossLow60",
  "saturationInduction",
];
const generalPropertyKeys: PropertyKey[] = ["resistivity", "transverseRuptureStrength"];
const passiveFrequencyKeys: PropertyKey[] = [
  "coreLossHigh10k",
  "coreLossHigh20k",
  "coreLossHigh30k",
  "coreLossLow50",
  "coreLossLow60",
];
const passiveExcludedCoreLossKeys: PropertyKey[] = ["coreLossLow", "coreLoss400", "coreLossHigh"];

const createDefaultWeights = (): PropertyWeight[] => allPropertyKeys.map((key) => ({ key, value: 50, active: false }));

interface SmartSelectorProps {
  onCompare: (material: Material) => void;
  compareList: Material[];
}

const geometryFaqUrl = "https://www.hoganas.com/api/Brochure/?pdf=/globalassets/downloads/libary/somaloy_7p-faq_3796hog.pdf&mode=brochure&title=FAQ#page=5";

const GeometryOption = ({ value, label, image, selected, onSelect }: {
  value: "simple" | "complex";
  label: string;
  image: string;
  selected: boolean;
  onSelect: () => void;
}) => {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hovered || pinned;
  const guidanceId = `geometry-guidance-${value}`;

  return (
    <div
      className={`relative ${open ? "z-20" : ""}`}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPinned(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setHovered(false);
          setPinned(false);
        }
      }}
    >
      <button
        type="button"
        aria-pressed={selected}
        onClick={() => {
          setHovered(false);
          setPinned(false);
          onSelect();
        }}
        className={`group relative w-full overflow-hidden rounded-2xl border-2 text-center transition-all duration-300 ${
          selected
            ? "border-primary bg-primary/5 shadow-[0_10px_30px_-18px_hsl(var(--primary)/0.75)]"
            : "border-border/80 bg-background hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg"
        }`}
      >
        {selected && (
          <div className="absolute right-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
            <Check className="h-4 w-4" />
          </div>
        )}
        <div className="flex aspect-[16/10] items-center justify-center bg-gradient-to-b from-white to-slate-50 p-4 sm:p-5">
          <img
            src={image}
            alt=""
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
        <div className="border-t border-border/70 px-3 py-3.5">
          <span className={`text-sm font-bold tracking-normal ${selected ? "text-primary" : "text-foreground"}`}>
            {label}
          </span>
        </div>
      </button>
      <button
        type="button"
        aria-label={`Information about ${label.toLowerCase()}`}
        aria-expanded={open}
        aria-controls={open ? guidanceId : undefined}
        onClick={() => {
          setHovered(false);
          setPinned((previous) => !previous);
        }}
        className="absolute left-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-background/90 text-muted-foreground shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary [@media(hover:hover)_and_(pointer:fine)]:pointer-events-none [@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:focus-visible:opacity-100"
      >
        <Info className="h-4 w-4" />
      </button>
      {open && (
        <div
          id={guidanceId}
          role="region"
          aria-label={`${label} guidance`}
          className="pointer-events-none absolute inset-[2px] z-[1] flex flex-col overflow-hidden rounded-[14px] bg-gradient-to-b from-white to-slate-50 p-2 pb-1 pt-10 text-left sm:p-5 sm:pb-3 lg:pb-5 [@media(hover:hover)_and_(pointer:fine)]:pt-5"
        >
          <p className="hidden text-sm font-bold text-foreground sm:block sm:pl-9 [@media(hover:hover)_and_(pointer:fine)]:pl-0">{label}</p>
          <p className="text-[10px] leading-[1.1] text-muted-foreground sm:mt-2 sm:text-[11px] sm:leading-relaxed lg:text-xs">
            {value === "simple" ? (
              <>Low parts without thin walls typically use 0.3% lubricant in the powder mix.<span className="hidden sm:inline"> If the component height is above 10 mm, additional lubricant may be needed.</span></>
            ) : (
              <>Parts over 40 mm or with thin walls or complex features use 0.3–0.5% lubricant in the powder mix.<span className="hidden sm:inline"> For components above 40 mm, draft angles may be needed. Thin walls should be at least 2 mm thick, with a height-to-thickness ratio no greater than 5:1.</span></>
            )}
          </p>
          <a href={geometryFaqUrl} target="_blank" rel="noopener noreferrer" className="pointer-events-auto mt-auto pt-1 text-[9px] font-semibold text-primary hover:underline sm:pt-2 sm:text-xs">
            Read more in the FAQ (PDF)
          </a>
        </div>
      )}
    </div>
  );
};

type Step = "application" | "properties" | "results";

// Persist the wizard state so navigating to Compare and back (or using the
// browser Back button) never forces the user to start over.
const STORAGE_KEY = SELECTOR_STORAGE_KEY;
const applicationImages: Record<string, { webp: string; png: string }> = {
  "afm-traction": { webp: tractionMotorsWebp, png: tractionMotorsImage },
  "light-mobility": { webp: lightMobilityMotorsWebp, png: lightMobilityMotorsImage },
  "electric-pumps": { webp: electricPumpsWebp, png: electricPumpsImage },
  "compressors-fans-blowers": { webp: compressorsFansBlowersWebp, png: compressorsFansBlowersImage },
  "robotics-compact": { webp: roboticsCompactMotorsWebp, png: roboticsCompactMotorsImage },
  drones: { webp: dronesWebp, png: dronesImage },
  transformers: { webp: passiveComponentsWebp, png: passiveComponentsImage },
  "solenoids-actuators": { webp: solenoidsActuatorsWebp, png: solenoidsActuatorsImage },
};

interface PersistedSelectorState {
  applicationId: string | null;
  weights: PropertyWeight[];
  step: Step;
  hasUserFineTuned?: boolean;
  ironAtmospheres?: Record<string, SinteringAtmosphere>;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isPropertyKey = (value: unknown): value is PropertyKey =>
  typeof value === "string" && allPropertyKeys.includes(value as PropertyKey);

const loadPersistedState = (): PersistedSelectorState | null => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return null;

    const savedWeights = new Map<PropertyKey, PropertyWeight>();
    if (Array.isArray(parsed.weights)) {
      parsed.weights.forEach((weight) => {
        if (
          !isRecord(weight)
          || !isPropertyKey(weight.key)
          || typeof weight.value !== "number"
          || !Number.isFinite(weight.value)
          || typeof weight.active !== "boolean"
        ) return;

        const value = Math.round(Math.min(100, Math.max(10, weight.value)) / 5) * 5;
        savedWeights.set(weight.key, { key: weight.key, value, active: weight.active });
      });
    }

    const applicationId = typeof parsed.applicationId === "string"
      && motorDesignerApplications.some((application) => application.id === parsed.applicationId)
      ? parsed.applicationId
      : null;
    const savedPermeability = savedWeights.get("permeability");
    if (applicationId === "transformers" && parsed.hasUserFineTuned !== true
      && savedPermeability?.active && savedPermeability.value === 70) {
      savedWeights.set("permeability", { ...savedPermeability, value: 10 });
    }
    const step: Step = parsed.step === "properties" || parsed.step === "results" ? parsed.step : "application";
    const ironAtmospheres: Record<string, SinteringAtmosphere> = {};
    if (isRecord(parsed.ironAtmospheres)) {
      Object.entries(parsed.ironAtmospheres).forEach(([familyId, atmosphere]) => {
        if (atmosphere === "DA" || atmosphere === "H2") ironAtmospheres[familyId] = atmosphere;
      });
    }

    return {
      applicationId,
      weights: allPropertyKeys.map((key) => savedWeights.get(key) ?? { key, value: 50, active: false }),
      step,
      hasUserFineTuned: parsed.hasUserFineTuned === true,
      ironAtmospheres,
    };
  } catch {
    return null;
  }
};

const SmartSelector = ({ onCompare, compareList }: SmartSelectorProps) => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const persisted = useMemo(loadPersistedState, []);
  const [currentStep, setCurrentStepState] = useState<Step>(() => {
    const savedStep = persisted?.step;
    return savedStep === "properties" || savedStep === "results" ? savedStep : "application";
  });
  const [weights, setWeights] = useState<PropertyWeight[]>(persisted?.weights ?? createDefaultWeights());
  const [hasUserFineTuned, setHasUserFineTuned] = useState(persisted?.hasUserFineTuned ?? false);
  const [sortBy, setSortBy] = useState<"score" | "name">("score");
  const [dataSheetModal, setDataSheetModal] = useState<{ url: string; title: string } | null>(null);
  const [selectedDensityByFamily, setSelectedDensityByFamily] = useState<Record<string, string>>({});
  const [ironAtmospheres, setIronAtmospheres] = useState<Record<string, SinteringAtmosphere>>(persisted?.ironAtmospheres ?? {});
  const [geometryType, setGeometryType] = useState<"simple" | "complex" | null>(null);
  const [geometryAttempted, setGeometryAttempted] = useState(false);
  const geometrySectionRef = useRef<HTMLElement | null>(null);
  const [densityChartFamilyId, setDensityChartFamilyId] = useState(() => somaloyMaterialFamilies[0]?.id ?? "");

  const [selectedApplication, setSelectedApplication] = useState<MotorDesignerApplication | null>(
    () => motorDesignerApplications.find((a) => a.id === persisted?.applicationId) ?? null,
  );

  // Keep the wizard state across page navigations (e.g. Compare and back).
  useEffect(() => {
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          applicationId: selectedApplication?.id ?? null,
          weights,
          step: currentStep,
          hasUserFineTuned,
          ironAtmospheres,
        } satisfies PersistedSelectorState),
      );
    } catch {
      /* ignore */
    }
  }, [selectedApplication, weights, currentStep, hasUserFineTuned, ironAtmospheres]);

  // Sync the wizard step with the URL so the browser Back/Forward buttons
  // move between steps instead of leaving the page and losing state.
  const firstLoad = useRef(true);
  useEffect(() => {
    const requestedStep = searchParams.get("step");
    if (!requestedStep || requestedStep === "path") {
      if (firstLoad.current) {
        // First load on a bare URL, reflect any restored step in the URL
        // (no new history entry) so Back/Forward stay consistent.
        firstLoad.current = false;
      }
      setCurrentStepState("application");
      setSearchParams({ step: "application" }, { replace: true });
      if (requestedStep === "path" || !firstLoad.current) {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      }
      return;
    }
    firstLoad.current = false;
    const urlStep = requestedStep as Step;
    const valid: Step[] = ["application", "properties", "results"];
    if (!valid.includes(urlStep)) return;
    if (urlStep === "results" && !geometryType) {
      setGeometryAttempted(true);
      setCurrentStepState("properties");
      setSearchParams({ step: "properties" }, { replace: true });
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      return;
    }
    if (urlStep === currentStep) return;
    setCurrentStepState(urlStep);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // All step transitions go through here so each step gets its own history
  // entry, the browser Back button then returns to the previous step.
  const navigateStep = (step: Step) => {
    if (step === "results" && !geometryType) {
      setGeometryAttempted(true);
      setCurrentStepState("properties");
      setSearchParams({ step: "properties" }, { replace: true });
      geometrySectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (step !== "properties") {
      setGeometryAttempted(false);
    }
    setCurrentStepState(step);
    setSearchParams({ step });
  };

  // Persist the selected application so Material Insights (Compare page) can
  // show the recommendation for the chosen application.
  useEffect(() => {
    try {
      if (selectedApplication) {
        localStorage.setItem("hoganas-selected-application", selectedApplication.id);
      } else {
        localStorage.removeItem("hoganas-selected-application");
      }
    } catch {
      /* ignore */
    }
  }, [selectedApplication]);

  const steps: { id: Step; label: string; num: number }[] = [
    { id: "application", label: "Application", num: 1 },
    { id: "properties", label: "Requirements", num: 2 },
    { id: "results", label: "Results", num: 3 },
  ];

  const stepIndex = steps.findIndex((s) => s.id === currentStep);

  // Always SMC context
  const smcTech = technologyAreas[0]; // soft-magnetics

  const availablePropertyKeys = useMemo(() => {
    if (!selectedApplication) return allPropertyKeys;
    const excludedKeys = selectedApplication.id === "transformers" ? passiveExcludedCoreLossKeys : passiveFrequencyKeys;
    return allPropertyKeys.filter((key) => !excludedKeys.includes(key));
  }, [selectedApplication]);

  // Properties available for filtering, SMC-relevant set, no application coupling
  const applicationRelevantKeys = useMemo((): PropertyKey[] => {
    if (!selectedApplication || hasUserFineTuned) return [];
    return selectedApplication.priorityProperties.filter((key) => {
      const weight = weights.find((item) => item.key === key);
      return availablePropertyKeys.includes(key) && (weight?.active ?? false);
    });
  }, [selectedApplication, hasUserFineTuned, weights, availablePropertyKeys]);

  const relevantPropertyKeys = useMemo((): PropertyKey[] => {
    return [...new Set([...smcPropertyKeys, ...generalPropertyKeys])]
      .filter((key) => availablePropertyKeys.includes(key));
  }, [availablePropertyKeys]);

  const activeWeights = weights.filter((w) => w.active && relevantPropertyKeys.includes(w.key));
  const hasActiveFilters = activeWeights.length > 0;
  const scoreableWeights = activeWeights.filter((w) =>
    selectedApplication?.id !== "transformers" || w.key !== "permeability",
  );
  const hasScoringFilters = (!selectedApplication || hasUserFineTuned) && scoreableWeights.length > 0;
  const showAllCatalog = !hasScoringFilters && (!selectedApplication || (hasUserFineTuned && !hasActiveFilters));
  const scoringWeights = hasScoringFilters ? scoreableWeights : [];
  const selectedIronMaterial = (material: Material): Material => {
    if (!material.sinteredIron) return material;
    return selectSinteredIronVariant(
      material.sinteredIron.familyId,
      geometryType ?? "simple",
      ironAtmospheres[material.sinteredIron.familyId] ?? "H2",
    ) ?? material;
  };

  const scoredMaterials = useMemo(() => {
    const showAllAfterClearingRequirements = hasUserFineTuned && !hasActiveFilters;
    const usesApplicationRecommendations = Boolean(selectedApplication) && !showAllAfterClearingRequirements;

    // Keep application recommendations until the user clears every fine-tuned requirement.
    const applicationPool = usesApplicationRecommendations && selectedApplication
      ? selectedApplication.recommendedMaterialIds
          .map((id) => materials.find((m) => m.id === id))
          .filter((m): m is Material => Boolean(m))
      : materials;
    const pool = selectedApplication?.id === "solenoids-actuators"
      ? applicationPool.filter((material) => material.sinteredIron?.familyId !== "abc-phosphorus")
      : applicationPool;

    const geometryPool = geometryType
      ? (() => {
          const representatives: Material[] = [];

          somaloyMaterialFamilies.forEach((family) => {
            const hasFamilyMemberInPool = pool.some((material) =>
              family.variants.some((variant) => variant.id === material.id),
            );
            if (!hasFamilyMemberInPool) return;

            const representative = selectGeometryVariant(family.variants, geometryType);
            representatives.push(representative);
          });

          const nonSomaloy = pool.filter((material) =>
            !somaloyMaterialFamilies.some((family) =>
              family.variants.some((variant) => variant.id === material.id),
            ) && (!material.sinteredIron || material.id === material.sinteredIron.familyId),
          ).map(selectedIronMaterial);

          return [...representatives, ...nonSomaloy];
        })()
      : pool;

    const eligiblePool = scoringWeights.length > 0
      ? geometryPool.filter((material) => scoringWeights.every((weight) => getScoreProperty(material, weight.key, selectedApplication?.id) !== undefined))
      : geometryPool;

    const allScored = eligiblePool.map((material) => {
      let totalScore = 0;
      let totalWeight = 0;

      if (scoringWeights.length > 0) {
        scoringWeights.forEach((w) => {
          const propValue = getScoreProperty(material, w.key, selectedApplication?.id);
          if (propValue === undefined) return;
          const weight = w.value / 100;
          totalScore += propValue * weight;
          totalWeight += weight;
        });
      }

      const propertyScore = totalWeight > 0 ? totalScore / totalWeight : 50;
      const score = Math.round(Math.min(100, propertyScore));

      return { material, score };
    });

    // When an application is selected, show exactly the curated grades, one
    // representative per recommendation rank (e.g. the best-scoring 7P density
    // variant represents the "Somaloy 700 7P" recommendation).
    let scored = allScored;
    if (usesApplicationRecommendations && selectedApplication) {
      const keepIds = new Set<string>();
      selectedApplication.recommendedGroups.forEach((group) => {
        const members = allScored.filter(({ material }) => recommendationGroupIncludesMaterial(group, material));
        if (members.length > 0) {
          const best = hasScoringFilters
            ? members.reduce((a, b) => (b.score > a.score ? b : a))
            : members[0];
          const membersByFamily = best.material.category.includes("Somaloy")
            ? somaloyMaterialFamilies.find((family) => family.variants.some((variant) => variant.id === best.material.id))?.variants
            : undefined;
          const geometryRepresentative = geometryType && membersByFamily
            ? selectGeometryVariant(membersByFamily, geometryType)
            : best.material;
          keepIds.add(geometryRepresentative.id);
        }
      });
      scored = allScored.filter((s) => keepIds.has(s.material.id));
    }

    if (sortBy === "score" && hasScoringFilters) {
      scored.sort((a, b) => b.score - a.score);
    } else if (sortBy === "name") {
      scored.sort((a, b) => a.material.name.localeCompare(b.material.name));
    }

    return scored;
  }, [scoringWeights, hasScoringFilters, sortBy, selectedApplication, hasUserFineTuned, hasActiveFilters, geometryType, ironAtmospheres]);

  const visibleMaterials = useMemo(() => {
    if (!hasScoringFilters) return scoredMaterials;

    const topMatches = [...scoredMaterials]
      .sort((a, b) => b.score - a.score || a.material.name.localeCompare(b.material.name))
      .slice(0, 5);

    return topMatches;
  }, [scoredMaterials, hasScoringFilters]);
  const comparisonProfileKeys = compareList.length > 0
    ? scorePropertyKeys.filter((key) => compareList.every((material) => getScoreProperty(material, key) !== undefined))
    : relevantPropertyKeys;
  const updateWeight = (key: PropertyKey, value: number) => {
    setHasUserFineTuned(true);
    setWeights((prev) => prev.map((w) => (w.key === key ? { ...w, value, active: true } : w)));
  };

  const toggleProperty = (key: PropertyKey) => {
    const isRemovingLastActiveFilter = weights.some((weight) => weight.key === key && weight.active)
      && activeWeights.length === 1;

    setHasUserFineTuned(true);
    setWeights((prev) => prev.map((w) => (w.key === key ? { ...w, active: !w.active } : w)));
    if (isRemovingLastActiveFilter) setSortBy("name");
  };

  // Prefill the Fine-tune Requirements with the application's priority profile.
  // The first priority gets the highest weight, then it steps down. Users can
  // still uncheck or adjust any property afterwards.
  const weightsForApplication = (app: MotorDesignerApplication): PropertyWeight[] => {
    return allPropertyKeys.map((key) => {
      const priorityWeight = app.priorityWeights?.[key];
      if (priorityWeight === undefined) return { key, value: 50, active: false };
      return { key, value: priorityWeight, active: true };
    });
  };

  const resetAll = () => {
    setSelectedApplication(null);
    setGeometryType(null);
    setGeometryAttempted(false);
    setHasUserFineTuned(false);
    setWeights(createDefaultWeights());
    setSelectedDensityByFamily({});
    setIronAtmospheres({});
    setDensityChartFamilyId(somaloyMaterialFamilies[0]?.id ?? "");
    setSortBy("score");
    navigateStep("application");
    scrollToTop();
  };

  const selectApplication = (app: MotorDesignerApplication) => {
    setHasUserFineTuned(false);
    setGeometryAttempted(false);
    setGeometryType(null);
    setSelectedApplication(app);
    setWeights(weightsForApplication(app));
    navigateStep("properties");
    scrollToTop();
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  };

  const goNext = () => {
    if (!geometryType) {
      setGeometryAttempted(true);
      geometrySectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const idx = stepIndex;
    if (idx < steps.length - 1) {
      navigateStep(steps[idx + 1].id);
      scrollToTop();
    }
  };

  const goBack = () => {
    const idx = stepIndex;
    if (idx > 0) {
      navigateStep(steps[idx - 1].id);
      scrollToTop();
    }
  };

  const goToStep = (step: Step) => {
    const target = steps.findIndex((s) => s.id === step);
    if (step === "results" && !geometryType) {
      setGeometryAttempted(true);
      navigateStep("properties");
      geometrySectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (target <= stepIndex + 1) {
      navigateStep(step);
      scrollToTop();
    }
  };

  // Group properties for display
  const visibleWeights = weights.filter((w) => relevantPropertyKeys.includes(w.key));
  const ironMaterials = materials.filter((material) =>
    material.brand === "Iron"
      && (!material.sinteredIron || material.id === material.sinteredIron.familyId)
      && !(selectedApplication?.id === "solenoids-actuators" && material.sinteredIron?.familyId === "abc-phosphorus"),
  ).map(selectedIronMaterial);
  const manualUniqueMaterialCount = somaloyMaterialFamilies.length + ironMaterials.length;
  const densityChartFamily = somaloyMaterialFamilies.find((family) => family.id === densityChartFamilyId)
    ?? somaloyMaterialFamilies[0];
  const densityChartVariant = densityChartFamily
    ? geometryType
      ? selectGeometryVariant(densityChartFamily.variants, geometryType)
      : densityChartFamily.variants.find((variant) => variant.id === selectedDensityByFamily[densityChartFamily.id])
        ?? densityChartFamily.variants[0]
    : undefined;
  const densityChartPropertyKeys = densityChartFamily?.variants.length
    ? availablePropertyKeys.filter((key) => densityChartFamily.variants.every((variant) => getScoreProperty(variant, key) !== undefined))
    : [];

  const selectDensityVariant = (familyId: string, materialId: string) => {
    setSelectedDensityByFamily((previous) => ({ ...previous, [familyId]: materialId }));
    setDensityChartFamilyId(familyId);
  };

  // Group visible weights by category
  const groupedWeights = useMemo(() => {
    const groups: { label: string; description: string; weights: typeof visibleWeights }[] = [];

    const smcWeights = smcPropertyKeys
      .map((key) => visibleWeights.find((weight) => weight.key === key))
      .filter((weight): weight is PropertyWeight => weight !== undefined);
    const genWeights = visibleWeights.filter((weight) => generalPropertyKeys.includes(weight.key));

    if (smcWeights.length > 0) {
      groups.push({
        label: "Magnetic Properties",
        description: "Core electromagnetic performance criteria for SMC materials",
        weights: smcWeights,
      });
    }
    if (genWeights.length > 0) {
      groups.push({
        label: "General Properties",
        description: "Datasheet resistivity and ambient transverse rupture strength",
        weights: genWeights,
      });
    }

    return groups;
  }, [visibleWeights]);

  return (
    <div>
      <div
        className={`mx-auto max-w-7xl px-4 pt-10 sm:px-6 ${
          compareList.length > 0 ? "pb-28 sm:pb-32" : "pb-10"
        }`}
      >
        {/* Step indicator */}
        <div className="mb-12">
          <div className="mx-auto flex w-full max-w-xl items-center">
              {steps.map((step, i) => (
                <div key={step.id} className="flex flex-1 items-center">
                  <button onClick={() => goToStep(step.id)} className="flex flex-col items-center gap-2">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border text-sm font-bold transition-all duration-300 ${
                        currentStep === step.id
                          ? `hoganas-gradient-warm text-primary-foreground shadow-lg shadow-primary/20 ${step.id === "application" ? "border-transparent" : "border-primary/40"}`
                          : i < stepIndex
                            ? `${step.id === "application" ? "border-transparent" : "border-primary/30"} bg-accent/15 text-primary`
                            : `${step.id === "application" ? "border-transparent" : "border-primary/30"} bg-muted text-muted-foreground`
                      }`}
                    >
                      {i < stepIndex ? <Check className="h-4 w-4" /> : step.num}
                    </div>
                    <span
                      className={`text-[11px] font-semibold ${
                        currentStep === step.id ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {step.label}
                    </span>
                  </button>
                  {i < steps.length - 1 && (
                    <div
                      className={`mx-3 mb-5 h-0.5 flex-1 rounded-full transition-colors ${i < stepIndex ? "bg-accent/30" : "bg-border"}`}
                    />
                  )}
                </div>
              ))}
          </div>

            {hasActiveFilters && currentStep !== "application" && (
              <div className="mt-5 flex items-center justify-center">
                <button
                  onClick={resetAll}
                  className="flex items-center gap-1.5 rounded-full bg-muted px-4 py-2 text-xs font-medium text-muted-foreground transition-all hover:bg-secondary hover:text-foreground hover:shadow-sm"
                >
                  <RotateCcw className="h-3 w-3" /> Reset all selections
                </button>
              </div>
            )}
        </div>

        {/* ====== STEP: SELECT APPLICATION (motor designers) ====== */}
        {currentStep === "application" && (
          <div className="animate-in fade-in duration-300">
            <AnimatedSection delay={0.05}>
              <div className="mb-10 text-center">
                <h2 className="mb-2 text-2xl font-bold text-foreground">Select Application</h2>
                <p className="mx-auto max-w-xl text-sm text-muted-foreground">
                  Choose the application you are designing for. We will show you the recommended Somaloy® grades, you
                  can fine-tune the properties on the next step.
                </p>
              </div>
            </AnimatedSection>

            {(selectedApplication || geometryType) && (
              <div className="mb-5 flex justify-center">
                <button
                  onClick={resetAll}
                  className="flex items-center gap-1.5 rounded-full bg-muted px-4 py-2 text-xs font-medium text-muted-foreground transition-all hover:bg-secondary hover:text-foreground hover:shadow-sm"
                >
                  <RotateCcw className="h-3 w-3" /> Reset all selections
                </button>
              </div>
            )}

            <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {motorDesignerApplications.map((app, index) => {
                const isSelected = selectedApplication?.id === app.id;
                const cardLabels = app.id === "solenoids-actuators"
                  ? ["ASC100.29 + P", "ASC100.29", "Somaloy 500 1P"]
                  : app.recommendedLabels;
                return (
                  <StaggerItem key={app.id}>
                    <button
                      onClick={() => selectApplication(app)}
                      aria-pressed={isSelected}
                      className={`group relative flex h-full w-full flex-col items-start overflow-hidden rounded-xl border p-5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/5 ${
                        isSelected
                          ? "border-primary bg-primary/[0.03] ring-2 ring-primary/25"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      <div className="pointer-events-none absolute bottom-3 right-3 top-[41%] z-0 w-[60%] overflow-hidden">
                        <picture className="block h-full w-full">
                          <source srcSet={applicationImages[app.id].webp} type="image/webp" />
                          <img
                            src={applicationImages[app.id].png}
                            alt=""
                            aria-hidden="true"
                            loading={index < 3 ? "eager" : "lazy"}
                            decoding="async"
                            className="h-full w-full object-contain object-center opacity-[0.3] mix-blend-multiply"
                          />
                        </picture>
                      </div>
                      <h3 className="relative z-10 mb-1.5 text-base font-bold text-foreground">{app.name}</h3>
                      <p className="relative z-10 mb-3 text-xs leading-relaxed text-muted-foreground">{app.description}</p>
                      <div className="relative z-10 mt-auto w-full pt-3">
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute left-0 top-0 h-px w-1/2 bg-border [mask-image:linear-gradient(to_right,#000_0%,#000_72%,transparent_100%)]"
                        />
                        <p className="relative z-10 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Recommended grades
                        </p>
                        <div className="relative z-10 space-y-1">
                          {cardLabels.map((label, i) => (
                            <p key={i} className="text-[11px] font-medium text-foreground">
                              <span className="mr-1.5 text-primary">{i + 1}.</span>
                              {label.replace(/\s+\d+(?:[.,]\d+)?\s*g\/cm³$/i, "")}
                            </p>
                          ))}
                        </div>
                      </div>
                      {isSelected && (
                        <span className="absolute bottom-3 right-3 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-primary/15 bg-card text-primary shadow-sm">
                          <Check className="h-4 w-4" aria-hidden="true" />
                          <span className="sr-only">Selected</span>
                        </span>
                      )}
                    </button>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>

            <div className="mt-8 flex flex-col items-center gap-4">
              <button
                onClick={() => {
                  setSelectedApplication(null);
                  setGeometryAttempted(false);
                  setGeometryType(null);
                  setWeights(createDefaultWeights());
                  navigateStep("properties");
                  scrollToTop();
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-6 py-2.5 text-sm font-semibold text-foreground transition-all hover:border-primary/40 hover:shadow-md"
              >
                Skip, fine-tune properties yourself <ChevronRight className="h-4 w-4" />
              </button>

            </div>
          </div>
        )}

        {currentStep === "results" && showAllCatalog && (
          <div className="animate-in fade-in duration-300">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-foreground">All materials</h2>
                <p className="mt-1 text-sm text-muted-foreground">Select a grade and Compare.</p>
                {geometryType && (
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Geometry</span>
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                      {geometryType === "simple" ? "Simple" : "Complex"}
                    </span>
                  </div>
                )}
              </div>
              <button
                onClick={() => {
                  navigateStep("application");
                  scrollToTop();
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to applications
              </button>
            </div>

            <div className="grid items-start gap-8 xl:grid-cols-[372px_minmax(0,1fr)]">
              <aside className="space-y-4 xl:sticky xl:top-20">
                {densityChartFamily && (
                  <div className="rounded-xl border border-border bg-card p-4">
                    <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Material profile
                    </p>
                    <Select value={densityChartFamily.id} onValueChange={setDensityChartFamilyId}>
                      <SelectTrigger className="mb-3 h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {somaloyMaterialFamilies.map((family) => (
                          <SelectItem key={family.id} value={family.id} className="text-xs">
                            {family.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <RadarChart
                      size={300}
                      wideLabels
                      showSingleDatasetLegend
                      labels={densityChartPropertyKeys.map((key) => propertyLabels[key].label.replace(/ relative score$/, ""))}
                      datasets={densityChartVariant ? (() => {
                        const density = densityChartVariant.datasheet!.densityGPerCm3.toFixed(2).replace(/0$/, "").replace(/\.0$/, "");
                        const variantLabel = densityChartVariant.datasheet!.variantLabel
                          ? densityChartVariant.datasheet!.additives
                          : undefined;
                        return [{
                          label: `${density} g/cm³${variantLabel ? ` (${variantLabel})` : ""}`,
                          data: densityChartPropertyKeys.map((key) => getPropertyDisplayValue(densityChartVariant, key)?.barPercent ?? 0),
                          color: chartSeriesColors[0],
                        }];
                      })() : []}
                    />
                  </div>
                )}
              </aside>

              <div className="space-y-8">
                <section>
                  <h3 className="mb-4 text-base font-bold text-foreground">Somaloy grades</h3>
                  <div className="grid items-start gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                    {somaloyMaterialFamilies.map((family) => {
                      const selectedMaterial = geometryType
                        ? selectGeometryVariant(family.variants, geometryType)
                        : family.variants.find((variant) => variant.id === selectedDensityByFamily[family.id])
                          ?? family.variants[0];
                      return (
                        <MaterialCard
                          key={family.id}
                          material={selectedMaterial}
                          displayName={family.name}
                          densityVariants={[selectedMaterial]}
                          relevantProperties={availablePropertyKeys}
                          onCompare={() => onCompare(selectedMaterial)}
                          isInCompare={compareList.some((item) => item.id === selectedMaterial.id)}
                          onOpenDataSheet={(url, title) => setDataSheetModal({ url, title })}
                        />
                      );
                    })}
                  </div>
                </section>

                <section>
                  <h3 className="mb-4 text-base font-bold text-foreground">Uncoated materials</h3>
                  <div className="grid items-start gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                    {ironMaterials.map((material) => (
                      <MaterialCard
                        key={material.sinteredIron?.familyId ?? material.id}
                        material={material}
                        onAtmosphereChange={material.sinteredIron ? (atmosphere) => setIronAtmospheres((previous) => ({
                          ...previous, [material.sinteredIron!.familyId]: atmosphere,
                        })) : undefined}
                        relevantProperties={availablePropertyKeys}
                        onCompare={() => onCompare(material)}
                        isInCompare={compareList.some((item) => item.id === material.id)}
                        onOpenDataSheet={(url, title) => setDataSheetModal({ url, title })}
                      />
                    ))}
                  </div>
                </section>
              </div>
            </div>
            <ContactCallout />
          </div>
        )}

        {/* ====== STEP: PROPERTIES ====== */}
        {currentStep === "properties" && (
          <div className="animate-in fade-in duration-300">
            <AnimatedSection delay={0.05}>
              <div className="mb-8">
                <h2 className="mb-1 text-xl font-bold text-foreground">Fine-tune Requirements</h2>
                <p className="text-sm text-muted-foreground">
                  Select the properties most important for your application and adjust their importance.
                </p>
                {selectedApplication && (
                  <div className="mt-3 space-y-2">
                    <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/5 px-4 py-1.5">
                      <span className="text-xs font-medium text-foreground">{selectedApplication.name}</span>
                      <button
                        onClick={() => {
                          setSelectedApplication(null);
                          navigateStep("application");
                          scrollToTop();
                        }}
                        className="text-[10px] font-semibold text-primary hover:underline"
                      >
                        Change
                      </button>
                    </div>
                    <p className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                      <Info className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                      Requirements are prefilled for this application based on its typical performance profile. Uncheck
                      or re-weight any property to tailor the ranking to your specific design.
                    </p>
                  </div>
                )}
              </div>
            </AnimatedSection>

            <section
              ref={geometrySectionRef}
              className={`mb-6 rounded-xl border bg-card p-5 transition-all sm:p-6 ${
                geometryAttempted
                  ? "border-destructive shadow-[0_0_0_3px_hsl(var(--destructive)/0.18)] animate-[pulse_900ms_ease-in-out_1]"
                  : "border-border"
              }`}
              aria-labelledby="geometry-heading"
              aria-invalid={geometryAttempted}
            >
              <h3 id="geometry-heading" className="text-base font-bold text-foreground">Component geometry</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Select whether the component or application has a simple or complex geometry.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:max-w-2xl sm:gap-4">
                {([
                  ["simple", "Simple geometry", simpleGeometryImage],
                  ["complex", "Complex geometry", complexGeometryImage],
                ] as const).map(([value, label, image]) => (
                  <GeometryOption
                    key={value}
                    value={value}
                    label={label}
                    image={image}
                    selected={geometryType === value}
                    onSelect={() => {
                      setGeometryType(value);
                      setGeometryAttempted(false);
                    }}
                  />
                ))}
              </div>
              {geometryAttempted && (
                <p className="mt-3 text-xs font-semibold text-destructive" role="alert">
                  Choose Simple or Complex geometry before continuing.
                </p>
              )}
            </section>

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_372px]">
              {/* Grouped property panels */}
              <StaggerContainer className="space-y-6">
                {groupedWeights.map((group) => (
                  <StaggerItem key={group.label}>
                    <div className="rounded-xl border border-border bg-card overflow-hidden">
                      <div className="border-b border-border bg-muted/50 px-5 py-3">
                        <h3 className="text-sm font-bold text-foreground">{group.label}</h3>
                        <p className="text-[11px] text-muted-foreground">{group.description}</p>
                      </div>

                      <div className="divide-y divide-border">
                        {group.weights.map((w) => (
                          <div
                            key={w.key}
                            className={`px-5 py-4 transition-all ${w.active ? "bg-primary/5" : "hover:bg-muted/30"}`}
                          >
                            <button
                              onClick={() => toggleProperty(w.key)}
                              className="flex w-full items-center justify-between"
                            >
                              <div className="text-left">
                                <div className="flex items-center gap-2">
                                  <p
                                    className={`text-sm font-medium ${w.active ? "text-foreground" : "text-muted-foreground"}`}
                                  >
                                    {getPropertyInfo(w.key, selectedApplication?.id).label}
                                  </p>
                                </div>
                                <p className="text-[11px] text-muted-foreground">{getPropertyInfo(w.key, selectedApplication?.id).description}</p>
                              </div>
                              <div
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs transition-colors ${
                                  w.active ? "bg-primary text-primary-foreground" : "border border-border bg-card"
                                }`}
                              >
                                {w.active && <Check className="h-3 w-3" />}
                              </div>
                            </button>
                            {w.active && (
                              <div className="mt-3 space-y-1 pl-0">
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="text-muted-foreground">Priority</span>
                                  <span className="font-bold text-foreground">{w.value}%</span>
                                </div>
                                <Slider
                                  value={[w.value]}
                                  onValueChange={([v]) => updateWeight(w.key, v)}
                                  min={10}
                                  max={100}
                                  step={5}
                                />
                                {w.key === "coreLossLow" && (
                                  <p className="mt-1 flex items-start gap-1 text-[10px] text-muted-foreground">
                                    <Info className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                                    Higher priority favors lower measured core loss at 1 T / 100 Hz.
                                  </p>
                                )}
                                {w.key === "coreLossHigh" && (
                                  <p className="mt-1 flex items-start gap-1 text-[10px] text-muted-foreground">
                                    <Info className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                                    Higher priority favors lower measured core loss at 1 T / 1 kHz.
                                  </p>
                                )}
                                {w.key === "permeability" && selectedApplication?.id !== "transformers" && (
                                  <p className="mt-1 flex items-start gap-1 text-[10px] text-muted-foreground">
                                    <Info className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                                    Datasheet μmax values range from 220 to 950. Higher permeability enables stronger magnetic flux.
                                  </p>
                                )}
                                {w.key === "saturationInduction" && (
                                  <p className="mt-1 flex items-start gap-1 text-[10px] text-muted-foreground">
                                    <Info className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                                    {selectedApplication?.id === "solenoids-actuators"
                                      ? "Somaloy values are interpolated from the datasheet finite-element magnetising curve; iron values are reported Bmax."
                                      : "Portfolio B @10 kA/m values range from 1.33 to 1.63 T. Higher values support greater flux density."}
                                  </p>
                                )}
                                {w.key === "resistivity" && (
                                  <p className="mt-1 flex items-start gap-1 text-[10px] text-muted-foreground">
                                    <Info className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                                    Reported values range from 70 to 20,000 μΩm. 7P has no resistivity value in this datasheet.
                                  </p>
                                )}
                                {w.key === "transverseRuptureStrength" && (
                                  <p className="mt-1 flex items-start gap-1 text-[10px] text-muted-foreground">
                                    <Info className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                                    Datasheet TRS values range from 33 to 140 MPa.
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerContainer>

              {/* Sidebar */}
              <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
                {hasScoringFilters && (
                  <div className="rounded-xl border border-border bg-card p-4">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Requirement Profile
                    </p>
                    <RadarChart
                      size={300}
                      wideLabels
                      datasets={[
                        {
                          label: "Your requirements",
                          data: relevantPropertyKeys.map((key) => {
                            const w = weights.find((wt) => wt.key === key);
                            return w?.active ? w.value : 0;
                          }),
                          color: brandColors.orange,
                        },
                      ]}
                      labels={relevantPropertyKeys.map((key) => getPropertyInfo(key, selectedApplication?.id).label)}
                    />
                  </div>
                )}

                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Summary
                  </p>
                  <div className="space-y-2 text-xs">
                    <div>
                      <p className="text-muted-foreground">
                        <span className="font-semibold text-foreground">{activeWeights.length}</span> properties active
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick-activate all SMC properties */}
                {!selectedApplication && (
                  <button
                    onClick={() => {
                      setHasUserFineTuned(true);
                      setWeights((prev) =>
                        prev.map((w) =>
                          smcPropertyKeys.includes(w.key) ? { ...w, active: true, value: Math.max(w.value, 70) } : w,
                        ),
                      );
                    }}
                    className="w-full rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-left transition-colors hover:bg-accent/10"
                  >
                    <p className="text-xs font-semibold text-primary">Activate all magnetic properties</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      Enable all magnetic property filters at once
                    </p>
                  </button>
                )}
              </div>
            </div>

            <div className="mt-10 flex justify-center gap-3">
              <button
                onClick={goNext}
                aria-describedby={geometryAttempted ? "geometry-heading" : undefined}
                className="group flex items-center gap-2 rounded-lg bg-primary px-8 py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Show {!selectedApplication && !hasActiveFilters ? manualUniqueMaterialCount : visibleMaterials.length} materials
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        )}

        {/* ====== STEP: RESULTS ====== */}
        {currentStep === "results" && !showAllCatalog && (
          <div className="animate-in fade-in duration-300">
            {geometryType && (
              <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-border pb-4">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Geometry</span>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                  {geometryType === "simple" ? "Simple" : "Complex"}
                </span>
              </div>
            )}
            <div className="grid gap-8 lg:grid-cols-[372px_1fr]">
              {/* Sidebar filters */}
              <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
                {selectedApplication && (
                  <div className="rounded-xl border border-border bg-card p-4">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Selected application
                    </p>
                    <h3 className="text-sm font-semibold text-foreground">{selectedApplication.name}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      {selectedApplication.description}
                    </p>
                  </div>
                )}

                {hasScoringFilters && <div className="rounded-xl border border-border bg-card p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Active Filters
                    </p>
                    <button
                      onClick={() => navigateStep("properties")}
                      className="text-[10px] font-medium text-primary hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  {activeWeights.length > 0 ? (
                    <div className="space-y-2">
                      {activeWeights.map((w) => (
                        <div key={w.key} className="flex items-center gap-2">
                          <span className="flex-1 truncate text-xs text-foreground">{getPropertyInfo(w.key, selectedApplication?.id).label}</span>
                          <div className="w-14">
                            <div className="h-1.5 rounded-full bg-secondary">
                              <div
                                className="h-full rounded-full bg-primary transition-all"
                                style={{ width: `${w.value}%` }}
                              />
                            </div>
                          </div>
                          <span className="w-7 text-right text-[10px] font-medium text-muted-foreground">
                            {w.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">No property filters active</p>
                  )}
                </div>}

                {(selectedApplication || (hasScoringFilters && visibleMaterials.length > 0)) && (
                  <div className="rounded-xl border border-border bg-card p-4">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {hasScoringFilters && visibleMaterials.length > 0 ? "Requirements" : "Application Profile"}
                    </p>
                    <RadarChart
                      size={300}
                      wideLabels
                      showSingleDatasetLegend={hasScoringFilters && visibleMaterials.length > 0}
                      datasets={[
                        {
                          label: selectedApplication ? "Selected properties" : "Your requirements",
                          data: relevantPropertyKeys.map((key) => {
                            const w = weights.find((wt) => wt.key === key);
                            return w?.active ? w.value : 0;
                          }),
                          color: brandColors.orange,
                        },
                      ]}
                      labels={relevantPropertyKeys.map((key) => getPropertyInfo(key, selectedApplication?.id).label.replace(/ relative score$/, ""))}
                    />
                  </div>
                )}

                {!selectedApplication && !hasScoringFilters && (
                  <div className="rounded-xl border border-border bg-card p-4">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Property Profile
                    </p>
                    <RadarChart
                      size={300}
                      labels={comparisonProfileKeys.map((key) => propertyLabels[key].label.replace(/ relative score$/, ""))}
                      datasets={compareList.map((material, index) => ({
                        label: material.name,
                        data: comparisonProfileKeys.map((key) => getPropertyDisplayValue(material, key)?.barPercent ?? 0),
                        color: chartSeriesColors[index % chartSeriesColors.length],
                      }))}
                    />
                    {compareList.length === 1 && (
                      <div className="mt-2 flex items-center justify-center gap-1.5">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: brandColors.blue }} />
                        <span className="text-[10px] text-foreground">{compareList[0].name}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Results grid */}
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-foreground">
                      {hasScoringFilters
                        ? `Top ${visibleMaterials.length} matches`
                        : selectedApplication && !(hasUserFineTuned && !hasActiveFilters)
                          ? `${visibleMaterials.length} recommended grades`
                          : `All ${visibleMaterials.length} materials`}
                    </h2>
                    {selectedApplication && (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        for {selectedApplication.name}
                        {" · "}
                        <button
                          onClick={() => {
                            setSelectedApplication(null);
                            navigateStep("application");
                            scrollToTop();
                          }}
                          className="font-medium text-primary hover:underline"
                        >
                          Change application
                        </button>
                      </p>
                    )}
                    {hasScoringFilters && <p className="text-xs text-muted-foreground">Ranked by requirement fit · 1 = best match</p>}
                    {selectedApplication?.id === "solenoids-actuators" && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        ≈ indicates interpolation from the Somaloy finite-element magnetising curve; iron values are reported Bmax.
                      </p>
                    )}
                  </div>
                  {!hasScoringFilters && (!selectedApplication || hasUserFineTuned) && (
                    <button
                      onClick={() => setSortBy(sortBy === "score" ? "name" : "score")}
                      className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
                    >
                      {sortBy === "score" ? "Sort by name" : "Default order"}
                    </button>
                  )}
                </div>

                <StaggerContainer
                  key={hasScoringFilters ? "ranked-results" : "all-results"}
                  className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3"
                >
                  {visibleMaterials.map(({ material }, index) => (
                    <StaggerItem key={material.sinteredIron?.familyId ?? material.id}>
                      <MaterialCard
                        material={material}
                        applicationId={selectedApplication?.id}
                        onAtmosphereChange={material.sinteredIron ? (atmosphere) => setIronAtmospheres((previous) => ({
                          ...previous, [material.sinteredIron!.familyId]: atmosphere,
                        })) : undefined}
                        matchRank={hasScoringFilters ? index + 1 : undefined}
                        onCompare={() => onCompare(material)}
                        isInCompare={compareList.some((c) => c.id === material.id)}
                        relevantProperties={hasScoringFilters
                          ? activeWeights.map((weight) => weight.key)
                          : applicationRelevantKeys.length > 0
                            ? applicationRelevantKeys
                            : []}
                        onOpenDataSheet={(url, title) => setDataSheetModal({ url, title })}
                      />
                    </StaggerItem>
                  ))}
                </StaggerContainer>

                {visibleMaterials.length === 0 && (
                  <div className="rounded-xl border border-dashed border-border py-20 text-center">
                    <p className="text-sm font-medium text-foreground">No materials match your criteria</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Try broadening your selections or resetting filters
                    </p>
                    <button
                      onClick={resetAll}
                      className="mt-4 rounded-lg bg-primary px-5 py-2 text-xs font-medium text-primary-foreground"
                    >
                      Reset all
                    </button>
                  </div>
                )}
              </div>
            </div>

            <ContactCallout />
          </div>
        )}
      </div>

      {/* Floating compare bar */}
      {compareList.length >= 1 && (
        <div className="fixed bottom-0 left-0 right-0 z-50 w-full sm:bottom-6 sm:left-4 sm:right-4 sm:mx-auto sm:w-auto sm:max-w-[900px]">
          <div className="border-t border-border/60 bg-card/95 px-4 py-3 shadow-[0_-4px_24px_-6px_hsl(var(--primary)/0.1)] backdrop-blur-2xl sm:rounded-2xl sm:border sm:border-border/40 sm:px-5 sm:shadow-[0_8px_40px_-10px_hsl(var(--primary)/0.2)]">
            <div className="flex min-w-0 items-center justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto scrollbar-none">
                {compareList.map((m) => (
                  <div
                    key={m.id}
                    className="group flex shrink-0 items-center gap-1 rounded-full bg-primary/10 py-1 pl-2.5 pr-1 text-[11px] font-medium text-foreground sm:text-xs"
                  >
                    <span className="max-w-[80px] truncate sm:max-w-[120px]">
                      {m.name.replace("Somaloy® ", "")}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onCompare(m);
                      }}
                      className="flex h-4 w-4 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/20 hover:text-destructive sm:h-5 sm:w-5"
                    >
                      <X className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                    </button>
                  </div>
                ))}
              </div>

              {compareList.length >= 2 ? (
                <button
                  onClick={() => navigate("/compare")}
                  className="flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-md transition-colors hover:bg-primary/90 sm:px-5 sm:text-sm"
                >
                  Compare
                  <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
              ) : (
                <span className="shrink-0 text-[11px] italic text-muted-foreground sm:text-xs">
                  Add one more to compare
                </span>
              )}
            </div>
          </div>
        </div>
      )}
      {dataSheetModal && (
        <PdfModal url={dataSheetModal.url} title={dataSheetModal.title} onClose={() => setDataSheetModal(null)} />
      )}
    </div>
  );
};

export default SmartSelector;
