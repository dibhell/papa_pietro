import { useEffect, useMemo, useState } from "react";
import Gallery from "./Gallery";
import OvenGuide from "./OvenGuide";
import { copy, englishFlours, type Language } from "./copy";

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

const yeastOptions: YeastId[] = ["instant", "dry", "fresh"];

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
  language: Language;
  value: string;
  onChange: (value: string) => void;
  min?: number;
  step?: number;
};

function NumericInput({ label, language, value, onChange, min = 0, step = 1 }: NumericInputProps) {
  const { decrease, increase } = copy[language];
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
        <button type="button" aria-label={`${decrease}: ${label}`} onClick={() => adjust(-1)}>−</button>
        <button type="button" aria-label={`${increase}: ${label}`} onClick={() => adjust(1)}>+</button>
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
    description: {
      pl: "Tradycyjna pizza neapolitańska z miękkim środkiem i wyrośniętym brzegiem o wysokości około 1–2 cm.",
      en: "Traditional Neapolitan pizza with a soft centre and a raised rim about 1–2 cm high.",
    },
    fridgeHours: 0,
    roomHours: 12,
    method: {
      pl: "Rozciągnij ciasto ręcznie od środka, oszczędzając brzeg. Piecz krótko w mocno rozgrzanym piecu do pizzy.",
      en: "Stretch by hand from the centre, leaving the rim untouched. Bake briefly in a very hot pizza oven.",
    },
  },
  {
    name: "Canotto",
    hydration: 72,
    salt: 2.8,
    oil: 0,
    ballWeight: 270,
    description: {
      pl: "Neapolitańska pizza z bardzo puszystym, wysokim brzegiem i cienkim środkiem.",
      en: "Neapolitan pizza with a tall, airy rim and a thin centre.",
    },
    fridgeHours: 22,
    roomHours: 2,
    method: {
      pl: "Rozciągnij ręcznie, zostawiając szeroki brzeg. Piecz krótko w mocno rozgrzanym piecu do pizzy.",
      en: "Stretch by hand, leaving a wide rim. Bake briefly in a very hot pizza oven.",
    },
  },
  {
    name: "Classica",
    hydration: 64,
    salt: 2.5,
    oil: 2,
    ballWeight: 250,
    description: {
      pl: "Okrągła włoska pizza o cienkim środku i niskim, lekko chrupiącym brzegu.",
      en: "Round Italian pizza with a thin centre and a low, lightly crisp rim.",
    },
    fridgeHours: 0,
    roomHours: 8,
    method: {
      pl: "Rozciągnij ciasto ręcznie, zostawiając niewielki brzeg. Piecz na rozgrzanym kamieniu lub stali, aż spód się zarumieni.",
      en: "Stretch by hand, leaving a small rim. Bake on a preheated stone or steel until the base browns.",
    },
  },
  {
    name: "Tonda Romana",
    hydration: 60,
    salt: 2.5,
    oil: 2,
    ballWeight: 180,
    description: {
      pl: "Cienka, chrupiąca pizza rzymska z niskim brzegiem.",
      en: "Thin, crisp Roman pizza with a low rim.",
    },
    fridgeHours: 0,
    roomHours: 6,
    method: {
      pl: "Rozwałkuj cienko aż po brzeg. Piecz na rozgrzanym kamieniu lub stali, aż spód będzie rumiany i chrupiący.",
      en: "Roll the dough thin all the way to the edge. Bake on a preheated stone or steel until the base is golden and crisp.",
    },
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
  const [language, setLanguage] = useState<Language>(() =>
    new URLSearchParams(window.location.search).get("lang") === "en" ? "en" : "pl"
  );
  const text = copy[language];
  const locale = language === "en" ? "en-GB" : "pl-PL";
  const changelogPath = language === "en" ? "changelog/en/" : "changelog/";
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

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `Papa Pietro – ${text.title}`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", text.intro);
  }, [language, text]);

  function changeLanguage(next: Language) {
    const url = new URL(window.location.href);
    if (next === "en") url.searchParams.set("lang", next);
    else url.searchParams.delete("lang");
    window.history.replaceState(window.history.state, "", url);
    setLanguage(next);
  }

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

  const format = (value: number) => value.toLocaleString(locale, {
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
    { label: text.flour, value: flour },
    { label: text.water, value: water },
    { label: text.salt, value: salt },
    { label: text.oil, value: oil },
    { label: text.yeast, value: yeast },
  ];

  return (
    <div className="site">
      <header className="site-bar">
        <span className="wordmark">Papa Pietro<span>.</span></span>
        <div className="site-actions">
          <a href={`${import.meta.env.BASE_URL}${changelogPath}`}>Changelog</a>
          <div className="language-toggle" role="group" aria-label={language === "en" ? "Language" : "Język"}>
            <button type="button" lang="pl" aria-label="Polski" aria-pressed={language === "pl"} onClick={() => changeLanguage("pl")}>PL</button>
            <button type="button" lang="en" aria-label="English" aria-pressed={language === "en"} onClick={() => changeLanguage("en")}>EN</button>
          </div>
        </div>
      </header>

      <main>
        <div className="hero">
          <div className="hero-copy">
            <h1>{text.title}</h1>
            <p>{text.intro}</p>
            <a className="jump-link" href="#ustawienia">{text.jumpToSettings} <span aria-hidden="true">↓</span></a>
          </div>
          <Gallery language={language} />
        </div>

        <div className="calculator">
          <section className="panel settings" id="ustawienia" aria-labelledby="settings-title">
            <h2 id="settings-title">{text.settings}</h2>

            <fieldset>
              <legend>{text.styleAndFlour}</legend>
              <div className="fields">
                <label className="field">
                  {text.style}
                  <select value={styleName} onChange={(event) => applyStyle(event.target.value)}>
                    <option value="">{text.byFlour}</option>
                    {styles.map((style) => <option key={style.name}>{style.name}</option>)}
                  </select>
                </label>

                <label className="field">
                  {text.flourType}
                  <select
                    value={flourType}
                    onChange={(event) => {
                      const nextFlour = event.target.value;
                      setFlourType(nextFlour);
                      if (!selectedStyle) setHydrationInput(String(FLOUR_PRESETS[nextFlour].hydration));
                    }}
                  >
                    {Object.keys(FLOUR_PRESETS).map((name) => (
                      <option key={name} value={name}>{language === "en" ? englishFlours[name] ?? name : name}</option>
                    ))}
                  </select>
                </label>
              </div>
              <p className="hint">
                {text.protein} {currentFlour.protein.toLocaleString(locale)}% · {text.flourHydration} {currentFlour.hydration}%.
                {selectedStyle && ` ${text.styleHydration}`}
              </p>
              <div className="style-guides">
                {styles.map((style) => (
                  <details key={style.name}>
                    <summary>{style.name} <span aria-hidden="true">ⓘ</span></summary>
                    <div className="style-guide">
                      <p>{style.description[language]}</p>
                      <p>
                        <strong>{text.fermentationMinimum}</strong><br />
                        {text.fermentationTime(style.fridgeHours, style.roomHours)}
                      </p>
                      <p>{style.method[language]}</p>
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
                        {text.applyRecipe}
                      </button>
                    </div>
                  </details>
                ))}
              </div>
              <p className="hint">{text.styleHint}</p>
            </fieldset>

            <fieldset>
              <legend>{text.portions}</legend>
              <div className="fields">
                <NumericInput language={language} label={text.balls} value={ballsInput} min={1} onChange={setBallsInput} />
                <NumericInput language={language} label={text.ballWeight} value={ballWeightInput} min={1} onChange={setBallWeightInput} />
                <NumericInput language={language} label={text.hydration} value={hydrationInput} step={0.5} onChange={setHydrationInput} />
                <NumericInput language={language} label={text.saltPercent} value={saltPctInput} step={0.1} onChange={setSaltPctInput} />
                <NumericInput language={language} label={text.oilPercent} value={oilPctInput} step={0.1} onChange={setOilPctInput} />
              </div>
            </fieldset>

            <fieldset>
              <legend>{text.fermentation}</legend>
              <label className="field">
                {text.yeastType}
                <select value={yeastType} onChange={(event) => setYeastType(event.target.value as YeastId)}>
                  {yeastOptions.map((id) => <option key={id} value={id}>{text.yeastOptions[id]}</option>)}
                </select>
              </label>
              <div className="fields">
                <NumericInput language={language} label={text.fridgeHours} value={tkHoursInput} step={0.5} onChange={setTkHoursInput} />
                <NumericInput language={language} label={text.fridgeTemp} value={tkTempInput} step={0.5} onChange={setTkTempInput} />
                <NumericInput language={language} label={text.roomHours} value={toHoursInput} step={0.5} onChange={setToHoursInput} />
                <NumericInput language={language} label={text.roomTemp} value={toTempInput} step={0.5} onChange={setToTempInput} />
              </div>
            </fieldset>
            <a className="jump-link mobile-results" href="#skladniki">{text.jumpToIngredients} <span aria-hidden="true">↓</span></a>
          </section>

          <section className="panel results" id="skladniki" aria-labelledby="results-title">
            <h2 id="results-title">{text.ingredients}</h2>
            <p className="result-meta">{balls.toLocaleString(locale)} × {toNumberValue(ballWeightInput, 1).toLocaleString(locale)} g · {totalDoughWeight.toLocaleString(locale)} {text.doughWeight}</p>
            <dl className="ingredient-list">
              {ingredients.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{format(value)} <span>g</span></dd>
                </div>
              ))}
            </dl>
            <p className="hint">{text.yeastEstimate}: {yeastPct.toLocaleString(locale)}%.</p>
            <details className="kneading">
              <summary>{text.kneading}</summary>
              <ul>
                <li>{text.byHand} · {kneadingPlan.kneadMinutes} min</li>
                <li>{text.standMixer} · {kneadingPlan.planetary} min</li>
                <li>{text.handMixer} · {kneadingPlan.handMixer} min</li>
                <li>{text.folds(kneadingPlan.folds, kneadingPlan.foldInterval, kneadingPlan.totalFoldTime)}</li>
              </ul>
              <p>{kneadingPlan.wetDough ? text.wetDough : text.standardDough}</p>
            </details>
            <a className="oven-link" href="#piekarnik">{text.ovenLink} ↓</a>
          </section>
        </div>
        <OvenGuide language={language} />
      </main>
    </div>
  );
}

export default DoughCalculator;
