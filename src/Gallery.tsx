import { useState } from "react";

const photos = [
  { file: "rukola", alt: "Upieczona pizza z rukolą i rumianym brzegiem" },
  { file: "w-piecu", alt: "Pizza z rosnącym brzegiem w trakcie pieczenia" },
  { file: "przekroj", alt: "Przekrojony brzeg z dużymi pęcherzami powietrza" },
  { file: "gotowa", alt: "Gotowa pizza z pomidorami i listkami bazylii" },
  { file: "kulki", alt: "Kulki ciasta ułożone w pojemniku do wyrastania" },
  { file: "brzeg", alt: "Zbliżenie na środek i spód przekrojonego brzegu" },
  { file: "na-talerzu", alt: "Gotowa pizza z papryką na talerzu" },
  { file: "spod", alt: "Przypieczony spód pizzy na perforowanej blasze" },
];

const galleryPath = `${import.meta.env.BASE_URL}gallery/`;

export default function Gallery() {
  const [active, setActive] = useState(0);
  const photo = photos[active];
  const move = (offset: number) =>
    setActive((current) => (current + offset + photos.length) % photos.length);

  return (
    <section className="gallery" aria-labelledby="gallery-title">
      <div className="gallery-heading">
        <h2 id="gallery-title">Moje wypieki</h2>
        <span aria-hidden="true">{active + 1} / {photos.length}</span>
      </div>
      <figure className="gallery-frame">
        <img
          src={`${galleryPath}${photo.file}.jpg`}
          alt={photo.alt}
          width={1050}
          height={590}
          decoding="async"
        />
        <figcaption className="sr-only" aria-live="polite">
          Zdjęcie {active + 1} z {photos.length}. {photo.alt}
        </figcaption>
        <button type="button" className="gallery-prev" onClick={() => move(-1)} aria-label="Poprzednie zdjęcie">‹</button>
        <button type="button" className="gallery-next" onClick={() => move(1)} aria-label="Następne zdjęcie">›</button>
      </figure>
      <div className="gallery-thumbs">
        {photos.map((item, index) => (
          <button
            type="button"
            key={item.file}
            aria-label={`Pokaż zdjęcie ${index + 1}. ${item.alt}`}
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
