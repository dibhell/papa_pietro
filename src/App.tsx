import { useMemo, useState } from "react";
import Gallery from "./Gallery";
import OvenGuide from "./OvenGuide";

type YeastId = "instant" | "dry" | "fresh";

type FlourPreset = {
  hydration: number; // sugerowana hydracja %
  protein: number; // uśredniona zawartość białka %
};

const FLOUR_PRESETS: Record<string, FlourPreset> = {
  // Specjalistyczne włoskie
  "Caputo Pizzeria (00)": { hydration: 62, protein: 12.5 },
  "Caputo Manitoba Oro": { hydration: 65, protein: 14.5 },
  "Caputo Nuvola": { hydration: 68, protein: 13.0 },
  "Caputo Nuvola Super": { hydration: 72, protein: 13.5 },
  "Caputo Saccorosso": { hydration: 65, protein: 13 },
  "Inna włoska 00 (pizza)": { hydration: 60, protein: 12.0 },

  // Domowe / marketowe
  "Zwykła typ 00 (marketowa)": { hydration: 58, protein: 11.0 },
  "Typ 450 (tortowa)": { hydration: 56, protein: 9.0 },
  "Typ 500/550 (uniwersalna)": { hydration: 60, protein: 10.5 },
  "Typ 650 (chlebowa/uniwersalna)": { hydration: 62, protein: 12.0 },
  "Typ 750 (mocniejsza chlebowa)": { hydration: 64, protein: 12.5 },
  'Mieszanka "mąka do pizzy" (marketowa)': { hydration: 61, protein: 11.5 },
};

const yeastOptions: { id: YeastId; label: string }[] = [
  { id: "instant", label: "Drożdże instant" },
  { id: "dry", label: "Drożdże suche aktywne" },
  { id: "fresh", label: "Drożdże świeże" },
];

function computeYeastPct(
  tkHours: number,
  toHours: number,
  tkTemp: number,
  toTemp: number,
  yeastType: YeastId
): number {
  const clamp = (v: number, min: number, max: number) =>
    Math.min(max, Math.max(min, v));

  const q10 = 2;
  const baseTemp = 22;

  // Równoważne czasy fermentacji dla temperatur referencyjnych
  const rtEqTo = toHours * Math.pow(q10, (toTemp - baseTemp) / 10);
  const rtEqTk = tkHours * Math.pow(q10, (tkTemp - baseTemp) / 10);

  let effectiveHours = rtEqTo + rtEqTk;
  if (!isFinite(effectiveHours) || effectiveHours <= 0) effectiveHours = 4;

  // Baza dla drożdży instant
  let instantPct = 0.8 / effectiveHours;
  instantPct = clamp(instantPct, 0.01, 1.0);

  let factor = 1;
  if (yeastType === "dry") factor = 1.5;
  if (yeastType === "fresh") factor = 3;

  return Number((instantPct * factor).toFixed(3));
}

const toNumberValue = (value: string, min = 0) => {
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? Math.max(min, parsed) : min;
};

type NumericInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: number;
  step?: number;
};

function NumericInput({ label, value, onChange, min = 0, step = 1 }: NumericInputProps) {
  function adjust(direction: number) {
    onChange(String(Math.max(min, Number((toNumberValue(value, min) + direction * step).toFixed(2)))));
  }

  return (
    <div className="field">
      <label className="number-field">
        <span>{label}</span>
        <input
          type="text"
          inputMode={step === 1 ? "numeric" : "decimal"}
          value={value}
          onChange={(event) => {
            const next = event.target.value;
            const pattern = step === 1 ? /^\d*$/ : /^\d*(?:[.,]\d*)?$/;
            if (pattern.test(next) && (next === "" || next === "," || next === "." || Number.isFinite(Number(next.replace(",", "."))))) {
              onChange(next);
            }
          }}
          onBlur={() => onChange(String(toNumberValue(value, min)))}
          onKeyDown={(event) => {
            if (event.key === "ArrowUp" || event.key === "ArrowDown") {
              event.preventDefault();
              adjust(event.key === "ArrowUp" ? 1 : -1);
            }
          }}
        />
      </label>
      <div className="steppers">
        <button type="button" aria-label={`Zmniejsz: ${label}`} onClick={() => adjust(-1)}>−</button>
        <button type="button" aria-label={`Zwiększ: ${label}`} onClick={() => adjust(1)}>+</button>
      </div>
    </div>
  );
}

const styles = [
  {
    name: "Napoletana",
    hydration: 62,
    salt: 2.8,
    oil: 0,
    ballWeight: 250,
    description: "Tradycyjna pizza neapolitańska z miękkim środkiem i wyrośniętym brzegiem o wysokości około 1–2 cm.",
    fridgeHours: 0,
    roomHours: 12,
    method: "Rozciągnij ciasto ręcznie od środka, oszczędzając brzeg. Piecz krótko w mocno rozgrzanym piecu do pizzy.",
  },
  {
    name: "Canotto",
    hydration: 72,
    salt: 2.8,
    oil: 0,
    ballWeight: 270,
    description: "Neapolitańska pizza z bardzo puszystym, wysokim brzegiem i cienkim środkiem.",
    fridgeHours: 22,
    roomHours: 2,
    method: "Rozciągnij ręcznie, zostawiając szeroki brzeg. Piecz krótko w mocno rozgrzanym piecu do pizzy.",
  },
  {
    name: "Classica",
    hydration: 64,
    salt: 2.5,
    oil: 2,
    ballWeight: 250,
    description: "Okrągła włoska pizza o cienkim środku i niskim, lekko chrupiącym brzegu.",
    fridgeHours: 0,
    roomHours: 8,
    method: "Rozciągnij ciasto ręcznie, zostawiając niewielki brzeg. Piecz na rozgrzanym kamieniu lub stali, aż spód się zarumieni.",
  },
  {
    name: "Tonda Romana",
    hydration: 60,
    salt: 2.5,
    oil: 2,
    ballWeight: 180,
    description: "Cienka, chrupiąca pizza rzymska z niskim brzegiem.",
    fridgeHours: 0,
    roomHours: 6,
    method: "Rozwałkuj cienko aż po brzeg. Piecz na rozgrzanym kamieniu lub stali, aż spód będzie rumiany i chrupiący.",
  },
];

// Proste "testy" computeYeastPct do ręcznej weryfikacji w konsoli podczas dev
if (typeof console !== "undefined" && import.meta.env.DEV) {
  const yeastTestCases: {
    label: string;
    args: [number, number, number, number, YeastId];
  }[] = [
    {
      label: "Pokój 8h, instant",
      args: [0, 8, 4, 22, "instant"],
    },
    {
      label: "24h lodówka 4°C + 2h 22°C, instant",
      args: [24, 2, 4, 22, "instant"],
    },
    {
      label: "5h RT 24°C, świeże",
      args: [0, 5, 4, 24, "fresh"],
    },
  ];

  yeastTestCases.forEach((t) => {
    const v = computeYeastPct(...t.args);
    console.log(`[yeast test] ${t.label}:`, v, "%");
  });
}

function DoughCalculator() {
  const [flourType, setFlourType] = useState<string>("Caputo Pizzeria (00)");
  const [ballsInput, setBallsInput] = useState<string>("4");
  const [styleName, setStyleName] = useState("");
  const [ballWeightInput, setBallWeightInput] = useState("250");

  const [hydrationInput, setHydrationInput] = useState<string>(
    FLOUR_PRESETS["Caputo Pizzeria (00)"].hydration.toString()
  );
  const [saltPctInput, setSaltPctInput] = useState<string>("2.8");
  const [oilPctInput, setOilPctInput] = useState<string>("2");
  const [yeastType, setYeastType] = useState<YeastId>("instant");

  const [tkHoursInput, setTkHoursInput] = useState<string>("24");
  const [toHoursInput, setToHoursInput] = useState<string>("2");
  const [tkTempInput, setTkTempInput] = useState<string>("4");
  const [toTempInput, setToTempInput] = useState<string>("22");

  const balls = useMemo(() => toNumberValue(ballsInput, 1), [ballsInput]);
  const hydration = useMemo(
    () => toNumberValue(hydrationInput),
    [hydrationInput]
  );
  const saltPct = useMemo(() => toNumberValue(saltPctInput), [saltPctInput]);
  const oilPct = useMemo(() => toNumberValue(oilPctInput), [oilPctInput]);
  const tkHours = useMemo(() => toNumberValue(tkHoursInput), [tkHoursInput]);
  const toHours = useMemo(() => toNumberValue(toHoursInput), [toHoursInput]);
  const tkTemp = useMemo(() => toNumberValue(tkTempInput), [tkTempInput]);
  const toTemp = useMemo(() => toNumberValue(toTempInput), [toTempInput]);

  const totalDoughWeight = balls * toNumberValue(ballWeightInput, 1);

  const yeastPct = useMemo(
    () => computeYeastPct(tkHours, toHours, tkTemp, toTemp, yeastType),
    [tkHours, toHours, tkTemp, toTemp, yeastType]
  );

  const { flour, water, salt, oil, yeast } = useMemo(() => {
    const bakerFactor =
      1 + hydration / 100 + saltPct / 100 + oilPct / 100 + yeastPct / 100;
    const flour = totalDoughWeight / bakerFactor;
    return {
      flour,
      water: (flour * hydration) / 100,
      salt: (flour * saltPct) / 100,
      oil: (flour * oilPct) / 100,
      yeast: (flour * yeastPct) / 100,
    };
  }, [totalDoughWeight, hydration, saltPct, oilPct, yeastPct]);

  const format = (value: number) => value.toLocaleString("pl-PL", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  const currentFlour = FLOUR_PRESETS[flourType];
  const selectedStyle = styles.find((style) => style.name === styleName);

  function applyStyle(name: string) {
    const style = styles.find((candidate) => candidate.name === name);
    setStyleName(name);
    setHydrationInput(String(style?.hydration ?? currentFlour.hydration));
    setSaltPctInput(String(style?.salt ?? 2.8));
    setOilPctInput(String(style?.oil ?? 2));
    setBallWeightInput(String(style?.ballWeight ?? 250));
  }

  const kneadingPlan = useMemo(() => {
    const clamp = (v: number, min: number, max: number) =>
      Math.min(max, Math.max(min, v));
    const hydrationFactor = Math.max(0, hydration - 60) * 0.35;
    const proteinFactor = Math.max(0, currentFlour.protein - 11) * 0.8;
    const kneadMinutes = clamp(6 + hydrationFactor + proteinFactor, 6, 22);
    const planetary = clamp(kneadMinutes * 0.55, 4, 15);
    const handMixer = clamp(kneadMinutes * 0.75, 5, 18);
    const wetDough = hydration >= 67;
    const folds = wetDough ? 3 : 2;
    const foldInterval = wetDough ? 12 : 15; // minutes
    const totalFoldTime = (folds - 1) * foldInterval;
    return {
      kneadMinutes: Math.round(kneadMinutes),
      planetary: Math.round(planetary),
      handMixer: Math.round(handMixer),
      folds,
      foldInterval,
      totalFoldTime,
      wetDough,
    };
  }, [hydration, currentFlour.protein]);

  const ingredients = [
    { label: "Mąka", value: flour },
    { label: "Woda", value: water },
    { label: "Sól", value: salt },
    { label: "Oliwa", value: oil },
    { label: "Drożdże", value: yeast },
  ];

  return (
    <div className="site">
      <header className="site-bar">
        <span className="wordmark">Papa Pietro<span>.</span></span>
        <a href={`${import.meta.env.BASE_URL}changelog/`}>Changelog</a>
      </header>

      <main>
        <div className="hero">
          <div className="hero-copy">
            <h1>Kalkulator ciasta na pizzę</h1>
            <p>Wybierz styl i mąkę, ustaw fermentację i sprawdź, ile składników potrzebujesz.</p>
            <a className="jump-link" href="#ustawienia">Ustaw ciasto <span aria-hidden="true">↓</span></a>
          </div>
          <Gallery />
        </div>

        <div className="calculator">
          <section className="panel settings" id="ustawienia" aria-labelledby="settings-title">
            <h2 id="settings-title">Ustawienia ciasta</h2>

            <fieldset>
              <legend>Styl i mąka</legend>
              <div className="fields">
                <label className="field">
                  Styl pizzy
                  <select value={styleName} onChange={(event) => applyStyle(event.target.value)}>
                    <option value="">Według mąki</option>
                    {styles.map((style) => <option key={style.name}>{style.name}</option>)}
                  </select>
                </label>

                <label className="field">
                  Rodzaj mąki
                  <select
                    value={flourType}
                    onChange={(event) => {
                      const nextFlour = event.target.value;
                      setFlourType(nextFlour);
                      if (!selectedStyle) setHydrationInput(String(FLOUR_PRESETS[nextFlour].hydration));
                    }}
                  >
                    {Object.keys(FLOUR_PRESETS).map((name) => <option key={name}>{name}</option>)}
                  </select>
                </label>
              </div>
              <p className="hint">
                Białko {currentFlour.protein.toLocaleString("pl-PL")}% · sugerowana hydracja mąki {currentFlour.hydration}%.
                {selectedStyle && " Wybrany styl ustawia własną hydrację."}
              </p>
              <div className="style-guides">
                {styles.map((style) => (
                  <details key={style.name}>
                    <summary>{style.name} <span aria-hidden="true">ⓘ</span></summary>
                    <div className="style-guide">
                      <p>{style.description}</p>
                      <p>
                        <strong>Zalecane minimum fermentacji</strong><br />
                        {style.fridgeHours > 0 && `${style.fridgeHours + style.roomHours} godz. łącznie: ${style.fridgeHours} godz. w lodówce (4°C) i `}
                        {style.roomHours} godz. w temperaturze pokojowej (22°C).
                      </p>
                      <p>{style.method}</p>
                      <button
                        type="button"
                        className="guide-action"
                        onClick={() => {
                          applyStyle(style.name);
                          setTkHoursInput(String(style.fridgeHours));
                          setToHoursInput(String(style.roomHours));
                          setTkTempInput("4");
                          setToTempInput("22");
                        }}
                      >
                        Ustaw przepis i fermentację
                      </button>
                    </div>
                  </details>
                ))}
              </div>
              <p className="hint">Wybór stylu ustawia masę kulki, hydrację, sól i oliwę. Zalecany czas fermentacji możesz wczytać z opisu stylu.</p>
            </fieldset>

            <fieldset>
              <legend>Porcje i proporcje</legend>
              <div className="fields">
                <NumericInput label="Liczba kulek" value={ballsInput} min={1} onChange={setBallsInput} />
                <NumericInput label="Masa kulki (g)" value={ballWeightInput} min={1} onChange={setBallWeightInput} />
                <NumericInput label="Hydracja (%)" value={hydrationInput} step={0.5} onChange={setHydrationInput} />
                <NumericInput label="Sól (%)" value={saltPctInput} step={0.1} onChange={setSaltPctInput} />
                <NumericInput label="Oliwa (%)" value={oilPctInput} step={0.1} onChange={setOilPctInput} />
              </div>
            </fieldset>

            <fieldset>
              <legend>Fermentacja</legend>
              <label className="field">
                Rodzaj drożdży
                <select value={yeastType} onChange={(event) => setYeastType(event.target.value as YeastId)}>
                  {yeastOptions.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                </select>
              </label>
              <div className="fields">
                <NumericInput label="Lodówka (h)" value={tkHoursInput} step={0.5} onChange={setTkHoursInput} />
                <NumericInput label="Lodówka (°C)" value={tkTempInput} step={0.5} onChange={setTkTempInput} />
                <NumericInput label="Pokój (h)" value={toHoursInput} step={0.5} onChange={setToHoursInput} />
                <NumericInput label="Pokój (°C)" value={toTempInput} step={0.5} onChange={setToTempInput} />
              </div>
            </fieldset>
            <a className="jump-link mobile-results" href="#skladniki">Zobacz składniki <span aria-hidden="true">↓</span></a>
          </section>

          <section className="panel results" id="skladniki" aria-labelledby="results-title">
            <h2 id="results-title">Składniki</h2>
            <p className="result-meta">{balls} × {toNumberValue(ballWeightInput, 1)} g · {totalDoughWeight.toLocaleString("pl-PL")} g ciasta</p>
            <dl className="ingredient-list">
              {ingredients.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{format(value)} <span>g</span></dd>
                </div>
              ))}
            </dl>
            <p className="hint">Orientacyjna dawka drożdży z bieżących ustawień fermentacji: {yeastPct.toLocaleString("pl-PL")}%.</p>
            <details className="kneading">
              <summary>Sugestia wyrabiania</summary>
              <ul>
                <li>Ręcznie · {kneadingPlan.kneadMinutes} min</li>
                <li>Mikser planetarny · {kneadingPlan.planetary} min</li>
                <li>Mikser ręczny z hakami · {kneadingPlan.handMixer} min</li>
                <li>Składanie · {kneadingPlan.folds}× co {kneadingPlan.foldInterval} min (ok. {kneadingPlan.totalFoldTime} min)</li>
              </ul>
              <p>{kneadingPlan.wetDough
                ? "Przy wysokiej hydracji postaw na składanie i krótsze wyrabianie."
                : "Przy standardowej hydracji spróbuj krótkiej przerwy i dwóch składań."}</p>
            </details>
            <a className="oven-link" href="#piekarnik">Jak upiec pizzę w domowym piekarniku? ↓</a>
          </section>
        </div>
        <OvenGuide />
      </main>
    </div>
  );
}

export default DoughCalculator;
