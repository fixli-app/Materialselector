import { useState } from "react";
import { type Material } from "@/data/materials";
import { loadComparedMaterials, saveComparedMaterials } from "@/lib/materialStorage";
import ComparisonView from "@/components/ComparisonView";
import { loadComparisonContext } from "@/lib/comparisonContext";
import { useLocation, useNavigate } from "react-router-dom";
import SelectorSteps, { type SelectorStep } from "@/components/SelectorSteps";

const Compare = () => {
  const [compareList, setCompareList] = useState<Material[]>(loadComparedMaterials);
  const [comparisonContext] = useState(loadComparisonContext);
  const { state } = useLocation();
  const navigate = useNavigate();
  const returnTo = typeof state?.returnTo === "string" && /^\/selector\?step=(application|properties|results)$/.test(state.returnTo)
    ? state.returnTo
    : "/selector";
  const lastSelectorStep: SelectorStep = returnTo.endsWith("step=results") ? "results"
    : returnTo.endsWith("step=properties") ? "properties" : "application";

  const removeMaterial = (id: string) => {
    setCompareList((prev) => {
      const next = prev.filter((m) => m.id !== id);
      saveComparedMaterials(next);
      return next;
    });
  };

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 print:hidden">
        <SelectorSteps
          currentStep="compare"
          lastSelectorStep={lastSelectorStep}
          onSelect={(step) => {
            if (step !== "compare") navigate(`/selector?step=${step}`);
          }}
        />
      </div>
      <ComparisonView materials={compareList} onRemove={removeMaterial} context={comparisonContext} returnTo={returnTo} />
    </>
  );
};

export default Compare;
