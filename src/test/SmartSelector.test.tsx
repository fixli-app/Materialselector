import { fireEvent, render as testingLibraryRender, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SmartSelector from "@/components/SmartSelector";
import MaterialCard from "@/components/MaterialCard";
import { TooltipProvider } from "@/components/ui/tooltip";
import Compare from "@/pages/Compare";
import Index from "@/pages/Index";
import { getPropertyDisplayValue, getScoreProperty, materials, selectSinteredIronVariant } from "@/data/materials";
import { loadComparedMaterials, saveComparedMaterials } from "@/lib/materialStorage";

vi.mock("@/components/RadarChart", () => ({
  default: ({ labels, datasets, showSingleDatasetLegend }: { labels: string[]; datasets: { label: string; data: number[] }[]; showSingleDatasetLegend?: boolean }) => (
    <div data-testid="radar-labels" data-lengths={datasets.map((dataset) => dataset.data.length).join(",")} data-datasets={JSON.stringify(datasets)} data-single-legend={showSingleDatasetLegend}>{labels.join("|")}</div>
  ),
}));

const render = (ui: ReactElement) => testingLibraryRender(ui, { wrapper: TooltipProvider });

const renderSelector = (path = "/selector?step=application") => render(
  <MemoryRouter initialEntries={[path]}>
    <SmartSelector onCompare={() => {}} compareList={[]} />
  </MemoryRouter>,
);

describe("application-specific frequency losses", () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    vi.stubGlobal("IntersectionObserver", class {
      observe() {}
      unobserve() {}
      disconnect() {}
    });
    vi.stubGlobal("ResizeObserver", class {
      observe() {}
      unobserve() {}
      disconnect() {}
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("shows concise recommendation names on the Solenoids application card", () => {
    renderSelector();
    const card = screen.getByRole("button", { name: /^Solenoids & Actuators/ });
    expect(within(card).getByText("ASC100.29 + P")).toBeTruthy();
    expect(within(card).getByText("ASC100.29")).toBeTruthy();
    expect(within(card).getByText("Somaloy 500 1P")).toBeTruthy();
    expect(within(card).queryByText("ASC100.29 + 0.45% P")).toBeNull();
    expect(within(card).queryByText("ASC100.29 + 0.8% P")).toBeNull();
  });

  it("uses optimized application images with PNG fallbacks", () => {
    renderSelector();
    const cards = screen.getAllByRole("button", { pressed: false }).filter((button) => button.querySelector("picture"));
    expect(cards).toHaveLength(8);
    cards.forEach((card, index) => {
      const picture = card.querySelector("picture")!;
      expect(picture.querySelector('source[type="image/webp"]')?.getAttribute("srcset")).toMatch(/\.webp$/);
      const image = picture.querySelector("img")!;
      expect(image.getAttribute("src")).toMatch(/\.png$/);
      expect(image.getAttribute("loading")).toBe(index < 3 ? "eager" : "lazy");
    });
  });

  it("reserves space below requirements when the compare bar is visible", () => {
    const compared = materials.filter((material) => ["somaloy-700-7p-75", "somaloy-130i-5p"].includes(material.id));
    render(
      <MemoryRouter initialEntries={["/selector?step=application"]}>
        <SmartSelector onCompare={() => {}} compareList={compared} />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: /^Traction Motors/ }));
    const heading = screen.getByRole("heading", { name: "Fine-tune Requirements" });
    expect(heading.closest(".mx-auto.max-w-7xl")?.className).toContain("pb-28");
    expect(screen.getByRole("button", { name: /^Show \d+ materials/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: "4 Compare" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Compare" })).toBeTruthy();
  });

  it.each([false, true])("returns from comparison to the selected results with materials present: %s", (withMaterials) => {
    if (withMaterials) {
      saveComparedMaterials(materials.filter((material) => ["somaloy-700-7p-75", "somaloy-130i-5p"].includes(material.id)));
    }
    render(
      <MemoryRouter initialEntries={["/selector?step=application"]}>
        <Routes>
          <Route path="/selector" element={<Index />} />
          <Route path="/compare" element={<Compare />} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Skip, fine-tune properties yourself" }));
    fireEvent.click(screen.getByRole("button", { name: "Complex geometry" }));
    fireEvent.click(screen.getByRole("button", { name: /^Show \d+ materials/ }));
    fireEvent.click(screen.getByRole("button", { name: "4 Compare" }));
    const navigation = screen.getByRole("navigation", { name: "Selector steps" });
    expect(within(navigation).getByRole("button", { name: "4 Compare" }).getAttribute("aria-current")).toBe("step");
    fireEvent.click(within(navigation).getByRole("button", { name: "3 Results" }));
    expect(screen.getByText("Geometry").nextElementSibling?.textContent).toBe("Complex");
    expect(screen.getByRole("button", { name: "Requirements" })).toBeTruthy();
  });

  it("navigates from comparison to requirements and still requires geometry for results", () => {
    render(
      <MemoryRouter initialEntries={["/selector?step=application"]}>
        <Routes>
          <Route path="/selector" element={<Index />} />
          <Route path="/compare" element={<Compare />} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: "4 Compare" }));
    const applicationStep = within(screen.getByRole("navigation", { name: "Selector steps" })).getByRole("button", { name: "1 Application" });
    expect(applicationStep.firstElementChild?.className).toContain("border-primary/30");
    fireEvent.click(screen.getByRole("button", { name: "3 Results" }));
    expect(screen.getByRole("heading", { name: "Fine-tune Requirements" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Simple geometry" }).getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(screen.getByRole("button", { name: "4 Compare" }));
    fireEvent.click(screen.getByRole("button", { name: "Application" }));
    expect(screen.getByRole("heading", { name: "Select Application" })).toBeTruthy();
  });

  it("shows geometry guidance without changing the selected geometry", () => {
    renderSelector();
    fireEvent.click(screen.getByRole("button", { name: "Skip, fine-tune properties yourself" }));
    const simple = screen.getByRole("button", { name: "Simple geometry" });
    const complex = screen.getByRole("button", { name: "Complex geometry" });
    const simpleInfo = screen.getByRole("button", { name: "Information about simple geometry" });
    fireEvent.click(simpleInfo);

    const simpleGuide = screen.getByRole("region", { name: "Simple geometry guidance" });
    expect(simpleGuide.textContent).toContain("without thin walls");
    expect(simpleGuide.textContent).toContain("0.3% lubricant in the powder mix");
    expect(simpleGuide.textContent).toContain("If the component height is above 10 mm, additional lubricant may be needed.");
    expect(simpleGuide.textContent).not.toContain("40 mm");
    expect(within(simpleGuide).getByRole("link", { name: "Read more in the FAQ (PDF)" }).getAttribute("href")).toBe(
      "https://www.hoganas.com/api/Brochure/?pdf=/globalassets/downloads/libary/somaloy_7p-faq_3796hog.pdf&mode=brochure&title=FAQ#page=5",
    );
    expect(simple.getAttribute("aria-pressed")).toBe("false");
    fireEvent.keyDown(simpleInfo, { key: "Escape" });
    expect(screen.queryByRole("region", { name: "Simple geometry guidance" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Information about complex geometry" }));
    const complexGuide = screen.getByRole("region", { name: "Complex geometry guidance" });
    expect(complexGuide.textContent).toContain("Parts over 40 mm or with thin walls or complex features");
    expect(complexGuide.textContent).toContain("0.3–0.5% lubricant in the powder mix");
    expect(complexGuide.textContent).toContain("For components above 40 mm, draft angles may be needed.");
    expect(complexGuide.textContent).toContain("2 mm");
    expect(complexGuide.textContent).toContain("5:1");
    expect(within(complexGuide).getByRole("link", { name: "Read more in the FAQ (PDF)" }).getAttribute("href")).toContain("#page=5");
    expect(complex.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(complex);
    expect(complex.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(simple);
    expect(simple.getAttribute("aria-pressed")).toBe("true");
    expect(complex.getAttribute("aria-pressed")).toBe("false");
  });

  it("defaults passive μin to the minimum without substituting μmax data", () => {
    renderSelector();
    fireEvent.click(screen.getByRole("button", { name: /^Passive Components/ }));
    const option = screen.getByRole("button", { name: "μin DC Bias performance improves with lower initial permeability." });
    expect(option.parentElement?.querySelector('[role="slider"]')?.getAttribute("aria-valuenow")).toBe("10");
    expect(screen.queryByText(/μin data is not available in the selector/)).toBeNull();
    expect(screen.queryByText(/Datasheet μmax values range/)).toBeNull();
    const material = materials.find((item) => item.id === "somaloy-110i-5p")!;
    expect(getScoreProperty(material, "permeability", "transformers")).toBeUndefined();
    expect(getPropertyDisplayValue(material, "permeability", "transformers")).toBeUndefined();
    expect(getPropertyDisplayValue(material, "permeability")?.value).toBe(material.datasheet!.magnetic.maximumRelativePermeability);
  });

  it("keeps passive recommendations unranked when μin is the only active requirement", () => {
    renderSelector();
    fireEvent.click(screen.getByRole("button", { name: /^Passive Components/ }));
    fireEvent.click(screen.getByRole("button", { name: /^High-frequency loss @0.1T\/20kHz/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Low-frequency loss @0.5T\/50Hz/ }));
    fireEvent.click(screen.getByRole("button", { name: /^B @10kA\/m/ }));
    fireEvent.click(screen.getByRole("button", { name: "Simple geometry" }));
    fireEvent.click(screen.getByRole("button", { name: /^Show \d+ materials/ }));
    expect(screen.getByText("3 recommended grades")).toBeTruthy();
    expect(screen.queryByText(/Ranked by requirement fit/)).toBeNull();
    expect(screen.queryByText(/μin is not included in ranking/)).toBeNull();
    expect(screen.getByTestId("radar-labels").textContent).toContain("μin");
    expect(screen.queryByText("No materials match your criteria")).toBeNull();
  });

  it("does not change passive ranking when μin is toggled", () => {
    renderSelector();
    fireEvent.click(screen.getByRole("button", { name: /^Passive Components/ }));
    fireEvent.click(screen.getByRole("button", { name: /^μin/ }));
    fireEvent.click(screen.getByRole("button", { name: "Simple geometry" }));
    fireEvent.click(screen.getByRole("button", { name: /^Show \d+ materials/ }));
    const rankedNames = () => screen.getAllByLabelText(/^Match rank \d/).map((badge) =>
      badge.closest(".group")?.querySelector("h3")?.textContent,
    );
    const withoutInitialPermeability = rankedNames();
    expect(withoutInitialPermeability.length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: "Requirements" }));
    fireEvent.click(screen.getByRole("button", { name: /^μin/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Show \d+ materials/ }));
    expect(rankedNames()).toEqual(withoutInitialPermeability);
  });

  it("keeps μmax unchanged for other applications", () => {
    renderSelector();
    fireEvent.click(screen.getByRole("button", { name: /^Robotics & Compact Motors/ }));
    expect(screen.getByRole("button", { name: "μmax Maximum relative permeability from datasheet" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^μin/ })).toBeNull();
  });

  it.each([
    { tuned: false, value: 70, expected: "10" },
    { tuned: true, value: 80, expected: "80" },
  ])("restores passive μin priority without overwriting fine-tuned settings", ({ tuned, value, expected }) => {
    sessionStorage.setItem("hoganas-selector-state", JSON.stringify({
      applicationId: "transformers",
      step: "properties",
      hasUserFineTuned: tuned,
      weights: [{ key: "permeability", value, active: true }],
    }));
    renderSelector("/selector?step=properties");
    const option = screen.getByRole("button", { name: /^μin/ });
    expect(option.parentElement?.querySelector('[role="slider"]')?.getAttribute("aria-valuenow")).toBe(expected);
  });

  it.each(["Simple geometry", "Complex geometry"])("shows solenoid induction at 1200 A/m for %s", (geometry) => {
    renderSelector();
    fireEvent.click(screen.getByRole("button", { name: /^Solenoids & Actuators/ }));
    expect(screen.getByRole("button", { name: /^B @1200 A\/m/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: geometry }));
    fireEvent.click(screen.getByRole("button", { name: /^Show \d+ materials/ }));
    expect(screen.getByText("≈0.70 T")).toBeTruthy();
    expect(screen.getAllByText(geometry === "Simple geometry" ? "1.36 T" : "1.11 T").length).toBeGreaterThan(0);
    expect(screen.getByTestId("radar-labels").textContent).toContain("B @1200 A/m");
    expect(screen.queryByRole("heading", { name: /^ABC100\.30/ })).toBeNull();
  });

  it.each([
    ["Simple geometry", "7.3", "FY-8000-15Y", "1.38 T", "1.36 T"],
    ["Complex geometry", "6.8", "FY-8000-17V", "1.15 T", "1.09 T"],
  ])("switches the ASC 0.8%% P atmosphere for %s and compares the selected variant", (geometry, density, designation, h2Value, daValue) => {
    const onCompare = vi.fn();
    render(<MemoryRouter initialEntries={["/selector?step=application"]}><SmartSelector onCompare={onCompare} compareList={[]} /></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: /^Solenoids & Actuators/ }));
    fireEvent.click(screen.getByRole("button", { name: geometry }));
    fireEvent.click(screen.getByRole("button", { name: /^Show \d+ materials/ }));
    let card = screen.getByRole("heading", { name: "ASC100.29 + 0.8% P + 0.6% Kenolube" }).closest<HTMLElement>(".group")!;
    expect(within(card).getByText(`Density: ${density} g/cm³`)).toBeTruthy();
    expect(within(card).getByText(`MPIF designation: ${designation}`)).toBeTruthy();
    expect(within(card).getByText(h2Value)).toBeTruthy();
    fireEvent.click(within(card).getByRole("button", { name: "Details" }));
    expect(within(card).getByText("Br")).toBeTruthy();
    fireEvent.click(within(card).getByRole("button", { name: "DA" }));
    card = screen.getByRole("heading", { name: "ASC100.29 + 0.8% P + 0.6% Kenolube" }).closest<HTMLElement>(".group")!;
    expect(within(card).getAllByText(daValue).length).toBeGreaterThan(0);
    expect(within(card).getByText("Br")).toBeTruthy();
    if (geometry === "Complex geometry") expect(within(card).getByText("Density: 6.7 g/cm³")).toBeTruthy();
    fireEvent.click(within(card).getByRole("button", { name: "Compare" }));
    expect(onCompare.mock.calls[0][0].sinteredIron).toMatchObject({ geometry: geometry === "Simple geometry" ? "simple" : "complex", atmosphere: "DA" });
    saveComparedMaterials([onCompare.mock.calls[0][0]]);
    expect(loadComparedMaterials()[0].specifications?.["Bmax@1200 A/m"]).toBe(daValue);
  });

  it("keeps ABC in the manual catalogue but excludes it from cleared Solenoids results", () => {
    renderSelector();
    fireEvent.click(screen.getByRole("button", { name: /^Solenoids & Actuators/ }));
    fireEvent.click(screen.getByRole("button", { name: /^μmax/ }));
    fireEvent.click(screen.getByRole("button", { name: /^B @1200 A\/m/ }));
    fireEvent.click(screen.getByRole("button", { name: "Simple geometry" }));
    fireEvent.click(screen.getByRole("button", { name: /^Show \d+ materials/ }));
    expect(screen.queryByRole("heading", { name: /^ABC100\.30/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Back to applications" }));
    fireEvent.click(screen.getByRole("button", { name: "Skip, fine-tune properties yourself" }));
    fireEvent.click(screen.getByRole("button", { name: "Simple geometry" }));
    fireEvent.click(screen.getByRole("button", { name: /^Show \d+ materials/ }));
    const abc = screen.getByRole("heading", { name: /^ABC100\.30/ }).closest<HTMLElement>(".group")!;
    expect(within(abc).queryByRole("button", { name: "DA" })).toBeNull();
    expect(within(abc).getByText("MPIF designation: Fulfills FY-8000-15Y, with significantly lower Hc")).toBeTruthy();
  });

  it.each(["simple", "complex"] as const)("shows the requested ABC designation for %s geometry", (geometry) => {
    const material = selectSinteredIronVariant("abc-phosphorus", geometry, "H2");
    expect(material).toBeDefined();
    render(<MaterialCard material={material!} onCompare={() => {}} isInCompare={false} />);
    expect(screen.getByText("MPIF designation: Fulfills FY-8000-15Y, with significantly lower Hc")).toBeTruthy();
  });

  it.each(["hover", "keyboard focus"])("reveals the full property label on %s", async (interaction) => {
    const material = materials.find((item) => getPropertyDisplayValue(item, "coreLossLow50"))!;
    render(<MaterialCard material={material} relevantProperties={["coreLossLow50"]} onCompare={() => {}} isInCompare={false} />);
    const label = screen.getByText("Low-frequency loss @0.5T/50Hz");

    if (interaction === "hover") fireEvent.pointerMove(label, { pointerType: "mouse" });
    else fireEvent.focus(label);
    expect((await screen.findByRole("tooltip")).textContent).toBe("Low-frequency loss @0.5T/50Hz");
  });

  it("shows the complex 7P variant without the Tall parts label", () => {
    const material = materials.find((item) => item.id === "somaloy-700-7p-74b")!;
    render(<MaterialCard material={material} densityVariants={[material]} onCompare={() => {}} isInCompare={false} />);
    expect(screen.getByRole("heading", { name: "Somaloy 700 7P 7.40 g/cm³" })).toBeTruthy();
    expect(screen.getByText(/0\.5% 7P Lube/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Details" }));
    fireEvent.click(screen.getByRole("button", { name: "Read more" }));
    expect(screen.queryByText(/Tall parts/)).toBeNull();
  });

  it.each([
    ["Simple geometry", "7.3", "FF-0000-20X"],
    ["Complex geometry", "6.7", "FF-0000-20U"],
  ])("shows ASC 100.29 as pure iron in the manual catalogue for %s", (geometry, density, designation) => {
    renderSelector();
    fireEvent.click(screen.getByRole("button", { name: "Skip, fine-tune properties yourself" }));
    fireEvent.click(screen.getByRole("button", { name: geometry }));
    fireEvent.click(screen.getByRole("button", { name: /^Show \d+ materials/ }));
    const card = screen.getByRole("heading", { name: "ASC 100.29" }).closest<HTMLElement>(".group")!;
    expect(within(card).getByText("Uncoated, Pure iron")).toBeTruthy();
    expect(within(card).getByText(`Density: ${density} g/cm³`)).toBeTruthy();
    expect(within(card).getByText(`MPIF designation: ${designation}`)).toBeTruthy();
    expect(within(card).getByText(/ASC100\.29 \+ 0\.6% Kenolube/)).toBeTruthy();
    fireEvent.click(within(card).getByRole("button", { name: "DA" }));
    expect(within(card).getByRole("button", { name: "DA" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("compares PASC and Somaloy on the same field basis", () => {
    const compared = materials.filter((material) => ["pasc-phosphorus", "somaloy-500-1p"].includes(material.id));
    localStorage.setItem("hoganas-selected-application", "solenoids-actuators");
    saveComparedMaterials(compared);
    render(<MemoryRouter><Compare /></MemoryRouter>);
    const row = screen.getByRole("cell", { name: "B @1200 A/m" }).closest("tr")!;
    expect(within(row).getByText("≈0.70 T")).toBeTruthy();
    expect(within(row).getByText("1.36 T")).toBeTruthy();
    expect(screen.getByText(/interpolation from the Somaloy finite-element magnetising curve/)).toBeTruthy();
    expect(screen.getByTestId("radar-labels").textContent).toContain("B @1200 A/m");
  });

  it("shows all material information without a best match when no criteria are selected", () => {
    const compared = materials.filter((material) => ["somaloy-700-7p-75", "somaloy-130i-5p"].includes(material.id));
    saveComparedMaterials(compared);
    localStorage.setItem("hoganas-selected-application", "afm-traction");
    sessionStorage.setItem("hoganas-selector-state", JSON.stringify({ applicationId: null, weights: [], step: "results" }));
    render(<MemoryRouter><Compare /></MemoryRouter>);

    expect(screen.queryByText("Best Match")).toBeNull();
    expect(screen.queryByText(/Recommendation for/)).toBeNull();
    compared.forEach((material) => expect(screen.getByText(material.description)).toBeTruthy());
    expect(screen.getAllByText("Key strengths:").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Applications:").some((label) => label.parentElement?.textContent?.includes("Drones"))).toBe(true);
  });

  it("uses only the selected property and its priority for a best match", () => {
    const compared = materials.filter((material) => ["somaloy-700-7p-75", "somaloy-700hr-3p"].includes(material.id));
    saveComparedMaterials(compared);
    sessionStorage.setItem("hoganas-selector-state", JSON.stringify({
      applicationId: null, weights: [{ key: "permeability", value: 100, active: true }], step: "results",
    }));
    render(<MemoryRouter><Compare /></MemoryRouter>);

    expect(screen.getAllByText("Best Match").length).toBeGreaterThan(0);
    expect(screen.getByText(/match for your selected properties/).textContent).toContain("Somaloy 700HR 3P");
  });

  it("keeps the selected application recommendation", () => {
    const compared = materials.filter((material) => ["somaloy-700-7p-75", "somaloy-130i-5p"].includes(material.id));
    saveComparedMaterials(compared);
    sessionStorage.setItem("hoganas-selector-state", JSON.stringify({
      applicationId: "afm-traction", weights: [], hasUserFineTuned: false, step: "results",
    }));
    render(<MemoryRouter><Compare /></MemoryRouter>);
    expect(screen.getByText("Recommendation for Traction Motors")).toBeTruthy();
  });

  it("does not recommend an application after all requirements have been cleared", () => {
    const compared = materials.filter((material) => ["somaloy-700-7p-75", "somaloy-130i-5p"].includes(material.id));
    saveComparedMaterials(compared);
    sessionStorage.setItem("hoganas-selector-state", JSON.stringify({
      applicationId: "afm-traction", weights: [], hasUserFineTuned: true, step: "results",
    }));
    render(<MemoryRouter><Compare /></MemoryRouter>);
    expect(screen.queryByText("Best Match")).toBeNull();
    expect(screen.queryByText(/Recommendation for/)).toBeNull();
  });

  it("ranks solenoid materials using induction at 1200 A/m when fine-tuned", () => {
    renderSelector();
    fireEvent.click(screen.getByRole("button", { name: /^Solenoids & Actuators/ }));
    fireEvent.click(screen.getByRole("button", { name: /^μmax/ }));
    fireEvent.click(screen.getByRole("button", { name: "Simple geometry" }));
    fireEvent.click(screen.getByRole("button", { name: /^Show \d+ materials/ }));
    const pascCard = screen.getByRole("heading", { name: "ASC100.29 + 0.45% P + 0.6% Kenolube" }).closest<HTMLElement>(".group")!;
    const somaloyCard = screen.getByRole("heading", { name: /^Somaloy 500 1P/ }).closest<HTMLElement>(".group")!;
    expect(within(pascCard).getByLabelText(/Match rank/)).toBeTruthy();
    expect(within(somaloyCard).getByLabelText("Match rank 4")).toBeTruthy();
    expect(screen.queryByRole("heading", { name: /^ABC100\.30/ })).toBeNull();
    expect(within(somaloyCard).getByText("≈0.70 T")).toBeTruthy();
  });

  it("hides high- and low-frequency loss filters for every non-passive application", () => {
    renderSelector();
    const applications = [
      "Traction Motors",
      "Light Mobility Motors",
      "Electric Pumps",
      "Compressors, Fans & Blowers",
      "Robotics & Compact Motors",
      "Drones",
      "Solenoids & Actuators",
    ];

    applications.forEach((name) => {
      fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`) }));
      expect(screen.queryByRole("button", { name: /^High-frequency loss/ })).toBeNull();
      expect(screen.queryByRole("button", { name: /^Low-frequency loss/ })).toBeNull();
      expect(screen.getAllByRole("button", { name: /^Core loss @1T\/(100Hz|400Hz|1kHz)/ })).toHaveLength(3);
      fireEvent.click(screen.getByRole("button", { name: "Application" }));
    });
  }, 30000);

  it("retains frequency loss filters for passive components and the manual path", () => {
    renderSelector();
    fireEvent.click(screen.getByRole("button", { name: /^Passive Components/ }));
    expect(screen.getAllByRole("button", { name: /^High-frequency loss/ })).toHaveLength(3);
    expect(screen.getAllByRole("button", { name: /^Low-frequency loss/ })).toHaveLength(2);
    expect(screen.queryAllByRole("button", { name: /^Core loss @1T\/(100Hz|400Hz|1kHz)/ })).toHaveLength(0);
    const passive10k = screen.getByRole("button", { name: "High-frequency loss @0.1T/10kHz Measured core loss in W/kg; lower is better" });
    expect(passive10k.parentElement?.querySelector('[role="slider"]')).toBeNull();
    fireEvent.click(passive10k);
    expect(passive10k.parentElement?.querySelector('[role="slider"]')?.getAttribute("aria-valuenow")).toBe("50");

    fireEvent.click(screen.getByRole("button", { name: "Application" }));
    fireEvent.click(screen.getByRole("button", { name: "Skip, fine-tune properties yourself" }));
    expect(screen.getAllByRole("button", { name: /^High-frequency loss/ })).toHaveLength(3);
    expect(screen.getAllByRole("button", { name: /^Low-frequency loss/ })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: /^Core loss @1T\/(100Hz|400Hz|1kHz)/ })).toHaveLength(3);
    const manual10k = screen.getByRole("button", { name: "High-frequency loss @0.1T/10kHz Measured core loss in W/kg; lower is better" });
    expect(manual10k.parentElement?.querySelector('[role="slider"]')).toBeNull();
    fireEvent.click(manual10k);
    expect(manual10k.parentElement?.querySelector('[role="slider"]')?.getAttribute("aria-valuenow")).toBe("50");
  });

  it("only allows active filters to be changed via Edit on the results page", () => {
    renderSelector();
    fireEvent.click(screen.getByRole("button", { name: "Skip, fine-tune properties yourself" }));
    fireEvent.click(screen.getByRole("button", { name: /Activate all magnetic properties/ }));
    fireEvent.click(screen.getByRole("button", { name: "Simple geometry" }));
    fireEvent.click(screen.getByRole("button", { name: /^Show \d+ materials/ }));

    const filters = screen.getByText("Active Filters").parentElement!.parentElement!;
    expect(within(filters).getAllByRole("button")).toHaveLength(1);
    fireEvent.click(within(filters).getByRole("button", { name: "Edit" }));
    expect(screen.getByRole("heading", { name: "Fine-tune Requirements" })).toBeTruthy();
    const permeability = screen.getByRole("button", { name: /^μmax/ });
    expect(permeability.parentElement?.querySelector('[role="slider"]')).toBeTruthy();
    fireEvent.click(permeability);
    expect(permeability.parentElement?.querySelector('[role="slider"]')).toBeNull();
  });

  it("ignores removed passive core losses in restored filters and charts", () => {
    sessionStorage.setItem("hoganas-selector-state", JSON.stringify({
      applicationId: "transformers",
      step: "properties",
      hasUserFineTuned: true,
      weights: [
        { key: "coreLossLow", value: 100, active: true },
        { key: "coreLoss400", value: 100, active: true },
        { key: "coreLossHigh", value: 100, active: true },
        { key: "saturationInduction", value: 80, active: true },
      ],
    }));
    renderSelector("/selector?step=properties");
    expect(screen.getByText(/properties active/).textContent).toContain("1 properties active");
    expect(screen.getByTestId("radar-labels").textContent).not.toMatch(/Core loss @1T\/(100Hz|400Hz|1kHz)/);
    fireEvent.click(screen.getByRole("button", { name: "Simple geometry" }));
    fireEvent.click(screen.getByRole("button", { name: /^Show \d+ materials/ }));
    expect(screen.getByTestId("radar-labels").textContent).not.toMatch(/Core loss @1T\/(100Hz|400Hz|1kHz)/);
  });

  it("excludes previously saved frequency filters from non-passive results", () => {
    sessionStorage.setItem("hoganas-selector-state", JSON.stringify({
      applicationId: "robotics-compact",
      step: "properties",
      hasUserFineTuned: true,
      weights: [
        { key: "coreLossHigh20k", value: 100, active: true },
        { key: "saturationInduction", value: 80, active: true },
      ],
    }));
    renderSelector("/selector?step=properties");
    expect(screen.getByText(/properties active/).textContent).toContain("1 properties active");
    expect(screen.getByTestId("radar-labels").textContent).not.toMatch(/frequency loss/i);

    fireEvent.click(screen.getByRole("button", { name: "Simple geometry" }));
    fireEvent.click(screen.getByRole("button", { name: /^Show \d+ materials/ }));
    expect(screen.getByTestId("radar-labels").textContent).not.toMatch(/frequency loss/i);
    expect(screen.queryByText(/^High-frequency loss/)).toBeNull();
  });

  it.each(["passive", "manual"])("shows each frequency property once in %s radar charts", (path) => {
    renderSelector();
    fireEvent.click(screen.getByRole("button", {
      name: path === "passive" ? /^Passive Components/ : "Skip, fine-tune properties yourself",
    }));
    if (path === "manual") {
      fireEvent.click(screen.getByRole("button", { name: /^High-frequency loss @0.1T\/20kHz/ }));
      fireEvent.click(screen.getByRole("button", { name: /^Low-frequency loss @0.5T\/50Hz/ }));
    } else {
      fireEvent.click(screen.getByRole("button", { name: /^High-frequency loss @0.1T\/10kHz/ }));
    }

    const verifyChart = () => {
      const chart = screen.getByTestId("radar-labels");
      const labels = chart.textContent!.split("|");
      expect(labels).toContain("High-frequency loss @0.1T/20kHz");
      expect(labels).toContain("Low-frequency loss @0.5T/50Hz");
      expect(new Set(labels).size).toBe(labels.length);
      chart.getAttribute("data-lengths")!.split(",").forEach((length) => {
        expect(Number(length)).toBe(labels.length);
      });
    };

    verifyChart();
    fireEvent.click(screen.getByRole("button", { name: "Simple geometry" }));
    fireEvent.click(screen.getByRole("button", { name: /^Show \d+ materials/ }));
    verifyChart();
  });

  it.each(["application", "manual"])("shows only requirement values in %s ranked results", (path) => {
    renderSelector();
    fireEvent.click(screen.getByRole("button", {
      name: path === "application" ? /^Robotics & Compact Motors/ : "Skip, fine-tune properties yourself",
    }));
    fireEvent.click(screen.getByRole("button", { name: /^Core loss @1T\/100Hz/ }));
    fireEvent.click(screen.getByRole("button", { name: "Simple geometry" }));
    fireEvent.click(screen.getByRole("button", { name: /^Show \d+ materials/ }));

    expect(screen.getByText("Requirements", { selector: "p" })).toBeTruthy();
    expect(screen.queryByText("Requirements vs. Best Match")).toBeNull();
    expect(screen.getByText(/Ranked by requirement fit/)).toBeTruthy();
    const chart = screen.getByTestId("radar-labels");
    const labels = chart.textContent!.split("|");
    const datasets: { label: string; data: number[] }[] = JSON.parse(chart.getAttribute("data-datasets")!);
    expect(datasets).toHaveLength(1);
    expect(datasets[0].label).toBe(path === "application" ? "Selected properties" : "Your requirements");
    expect(datasets[0].data[labels.indexOf("Core loss @1T/100Hz")]).toBe(50);
    expect(chart.getAttribute("data-single-legend")).toBe("true");
  });
});
