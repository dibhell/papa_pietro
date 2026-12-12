import { useState } from "react";
import type { Language } from "./copy";

const photos = [
  { file: "rukola", pl: "Upieczona pizza z rukolą i rumianym brzegiem", en: "Baked pizza with rocket and a golden crust" },
  { file: "w-piecu", pl: "Pizza z rosnącym brzegiem w trakcie pieczenia", en: "Pizza in the oven with its rim rising" },
  { file: "przekroj", pl: "Przekrojony brzeg z dużymi pęcherzami powietrza", en: "Cross-section of the crust with large air pockets" },
  { file: "gotowa", pl: "Gotowa pizza z pomidorami i listkami bazylii", en: "Baked pizza with tomatoes and basil leaves" },
  { file: "kulki", pl: "Kulki ciasta ułożone w pojemniku do wyrastania", en: "Dough balls arranged in a proofing box" },
  { file: "brzeg", pl: "Zbliżenie na środek i spód przekrojonego brzegu", en: "Close-up of the crumb and underside of a cut crust" },
  { file: "na-talerzu", pl: "Gotowa pizza z papryką na talerzu", en: "Baked pizza with peppers on a plate" },
  { file: "spod", pl: "Przypieczony spód pizzy na perforowanej blasze", en: "Browned pizza base on a perforated tray" },
];

const galleryPath = `${import.meta.env.BASE_URL}gallery/`;

const galleryCopy = {
  pl: { title: "Moje wypieki", previous: "Poprzednie zdjęcie", next: "Następne zdjęcie", photo: "Zdjęcie", of: "z", show: "Pokaż zdjęcie" },
  en: { title: "My pizzas", previous: "Previous photo", next: "Next photo", photo: "Photo", of: "of", show: "Show photo" },
};

export default function Gallery({ language }: { language: Language }) {
  const [active, setActive] = useState(0);
  const photo = photos[active];
  const text = galleryCopy[language];
  const move = (offset: number) =>
    setActive((current) => (current + offset + photos.length) % photos.length);

  return (
    <section className="gallery" aria-labelledby="gallery-title">
      <div className="gallery-heading">
        <h2 id="gallery-title">{text.title}</h2>
        <span aria-hidden="true">{active + 1} / {photos.length}</span>
      </div>
      <figure className="gallery-frame">
        <img
          src={`${galleryPath}${photo.file}.jpg`}
          alt={photo[language]}
          width={1050}
          height={590}
          decoding="async"
        />
        <figcaption className="sr-only" aria-live="polite">
          {text.photo} {active + 1} {text.of} {photos.length}. {photo[language]}
        </figcaption>
        <button type="button" className="gallery-prev" onClick={() => move(-1)} aria-label={text.previous}>‹</button>
        <button type="button" className="gallery-next" onClick={() => move(1)} aria-label={text.next}>›</button>
      </figure>
      <div className="gallery-thumbs">
        {photos.map((item, index) => (
          <button
            type="button"
            key={item.file}
            aria-label={`${text.show} ${index + 1}. ${item[language]}`}
            aria-current={index === active ? "true" : undefined}
            onClick={() => setActive(index)}
          >
            <img src={`${galleryPath}${item.file}-mini.jpg`} alt="" width={144} height={96} loading="lazy" />
          </button>
        ))}
      </div>
    </section>
  );
}
