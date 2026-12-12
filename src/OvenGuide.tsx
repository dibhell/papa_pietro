import { useState } from "react";
import type { Language } from "./copy";

const ovenVideos = [
  { file: "pieczenie-1", pl: "Pizza na kamieniu podczas pieczenia", en: "Pizza baking on the stone" },
  { file: "pieczenie-2", pl: "Zbliżenie na wysoki rant", en: "Close-up of the tall crust" },
  { file: "pieczenie-3", pl: "Kamień pod górną grzałką", en: "Stone under the top element" },
  { file: "pieczenie-4", pl: "Pizza z zarumienionym rantem", en: "Pizza with a browned crust" },
];

const ovenMediaPath = `${import.meta.env.BASE_URL}oven/`;

const ovenCopy = {
  pl: {
    title: "Pizza z domowego piekarnika",
    preheat: "Włóż kamień kordierytowy do zimnego piekarnika na najwyższą półkę dozwoloną do grillowania, zachowując wymagany odstęp od grzałki. Rozgrzej piekarnik razem z kamieniem do maksymalnej temperatury dopuszczonej przez producenta dla wybranego trybu. Jeśli kamień ma niższy limit temperatury, ustaw ten limit.",
    when: "Kiedy przełączyć tryb grilla",
    hint: "Grzałka reaguje zależnie od modelu i temperatury. Używaj grilla tylko z kamieniem dopuszczonym do grzania pod górną grzałką i stosuj instrukcję piekarnika.",
    fanGrill: "Grill z termoobiegiem",
    grill: "Grill",
    element: "Grzałka grillowa",
    stone: "Kamień kordierytowy",
    videos: "Nagrania z piekarnika",
    stages: [
      {
        name: "Przed włożeniem",
        caption: "Zimna pizza, gorące przyjęcie.",
        tip: "Przy formowaniu podsypuję placki odrobiną mąki kukurydzianej, żeby nabrały złocistego koloru podczas pieczenia. Gdy kamień jest rozgrzany, przełącz między grillem z termoobiegiem a grillem bez nawiewu. Jeśli górna grzałka się włączy, zsuń surową pizzę na kamień.",
      },
      {
        name: "Przed wyjęciem",
        caption: "Rant, teraz twoje pięć sekund sławy.",
        tip: "Jeśli brzegi są jeszcze blade, przełącz tryb grilla pod koniec pieczenia. Jeżeli grzałka się włączy, obserwuj pizzę przez szybę i wyjmij ją, gdy rant się zarumieni.",
      },
    ],
  },
  en: {
    title: "Pizza in a home oven",
    preheat: "Put the cordierite stone in a cold oven on the highest rack allowed for grilling, leaving the required clearance from the top element. Preheat the oven with the stone inside to the highest temperature the oven manufacturer allows for your chosen mode. Use the stone’s lower temperature limit if it has one.",
    when: "When to switch grill modes",
    hint: "Whether the element turns on depends on the oven model and temperature. Use the grill only with a stone rated for use under the top element and follow your oven manual.",
    fanGrill: "Fan-assisted grill",
    grill: "Grill",
    element: "Top grill element",
    stone: "Cordierite stone",
    videos: "Pizza baking videos",
    stages: [
      {
        name: "Before launching",
        caption: "Cold pizza, warm welcome.",
        tip: "When shaping the bases, I dust them with a little finely ground maize flour for a more golden colour after baking. Once the stone is hot, switch between the fan-assisted grill and the grill without the fan. If the top element turns on, slide the pizza onto the stone.",
      },
      {
        name: "Before taking it out",
        caption: "Crust, here are your five seconds of fame.",
        tip: "If the crust is still pale, switch grill modes near the end of the bake. If the element turns on, watch through the oven door and take the pizza out once the crust browns.",
      },
    ],
  },
};

export default function OvenGuide({ language }: { language: Language }) {
  const [stage, setStage] = useState(0);
  const text = ovenCopy[language];

  return (
    <section className="panel oven-guide" id="piekarnik" aria-labelledby="oven-title">
      <div>
        <h2 id="oven-title">{text.title}</h2>
        <p>{text.preheat}</p>
        <div className="oven-stages" role="group" aria-label={text.when}>
          {text.stages.map(({ name }, index) => (
            <button type="button" key={name} onClick={() => setStage(index)} aria-pressed={stage === index}>{name}</button>
          ))}
        </div>
        <p aria-live="polite">{text.stages[stage].tip}</p>
        <p className="hint">{text.hint}</p>
      </div>
      <figure className="oven-figure" data-stage={stage}>
        <div className="oven-mode" aria-hidden="true">{text.fanGrill} <span>↔</span> {text.grill}</div>
        <div className="oven-window" aria-hidden="true">
          <div className="oven-element">{text.element}</div>
          <div className="oven-deck">
            <div className="oven-pizza"><i /><i /><i /></div>
            <div className="oven-stone">{text.stone}</div>
          </div>
        </div>
        <figcaption>{text.stages[stage].caption}</figcaption>
      </figure>
      <section className="oven-videos" aria-labelledby="oven-videos-title">
        <h3 id="oven-videos-title">{text.videos}</h3>
        <div className="oven-video-grid">
          {ovenVideos.map((clip) => (
            <figure key={clip.file}>
              <video
                src={`${ovenMediaPath}${clip.file}.mp4`}
                poster={`${ovenMediaPath}${clip.file}.jpg`}
                width={854}
                height={480}
                preload="none"
                controls
                controlsList="nodownload"
                playsInline
                aria-labelledby={clip.file}
              />
              <figcaption id={clip.file}>{clip[language]}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </section>
  );
}
