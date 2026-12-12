import { useState } from "react";

const stages = [
  {
    name: "Przed włożeniem",
    caption: "Zimna pizza, gorące przyjęcie.",
    tip: "Gdy kamień jest rozgrzany, przełącz między grillem z termoobiegiem a grillem bez nawiewu. Jeśli górna grzałka się włączy, zsuń surową pizzę na kamień.",
  },
  {
    name: "Przed wyjęciem",
    caption: "Rant, teraz twoje pięć sekund sławy.",
    tip: "Jeśli brzegi są jeszcze blade, przełącz tryb grilla pod koniec pieczenia. Jeżeli grzałka się włączy, obserwuj pizzę przez szybę i wyjmij ją, gdy rant się zarumieni.",
  },
];

export default function OvenGuide() {
  const [stage, setStage] = useState(0);

  return (
    <section className="panel oven-guide" id="piekarnik" aria-labelledby="oven-title">
      <div>
        <h2 id="oven-title">Pizza z domowego piekarnika</h2>
        <p>
          Włóż kamień kordierytowy do zimnego piekarnika na najwyższą półkę dozwoloną do grillowania, zachowując wymagany odstęp od grzałki.
          {" "}Rozgrzej piekarnik razem z kamieniem do maksymalnej temperatury dopuszczonej przez producenta dla wybranego trybu.
          {" "}Jeśli kamień ma niższy limit temperatury, ustaw ten limit.
        </p>
        <div className="oven-stages" role="group" aria-label="Kiedy przełączyć tryb grilla">
          {stages.map(({ name }, index) => (
            <button type="button" key={name} onClick={() => setStage(index)} aria-pressed={stage === index}>{name}</button>
          ))}
        </div>
        <p aria-live="polite">{stages[stage].tip}</p>
        <p className="hint">Grzałka reaguje zależnie od modelu i temperatury. Używaj grilla tylko z kamieniem dopuszczonym do grzania pod górną grzałką i stosuj instrukcję piekarnika.</p>
      </div>
      <figure className="oven-figure" data-stage={stage}>
        <div className="oven-mode" aria-hidden="true">Grill z termoobiegiem <span>↔</span> Grill</div>
        <div className="oven-window" aria-hidden="true">
          <div className="oven-element">Grzałka grillowa</div>
          <div className="oven-deck">
            <div className="oven-pizza"><i /><i /><i /></div>
            <div className="oven-stone">Kamień kordierytowy</div>
          </div>
        </div>
        <figcaption>{stages[stage].caption}</figcaption>
      </figure>
    </section>
  );
}
