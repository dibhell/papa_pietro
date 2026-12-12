# Papa Pietro – Pizza Calculator

Kalkulator składników ciasta do pizzy. Wybierz styl lub mąkę, podaj liczbę i masę kulek oraz ustaw fermentację. Aplikacja przeliczy proporcje na gramy i oszacuje ilość drożdży.

Od wersji 0.2.1 dostępne są cztery osobne style: Napoletana, Canotto, Classica i Tonda Romana.

## Plan wydania 0.2.0

1. Rozszerzyć listę mąk o Caputo Nuvola Super i Saccorosso. Użyć danych o białku od producenta, a hydrację podawać jako punkt wyjścia aplikacji. [Nuvola Super](https://www.mulinocaputo.it/en/prodotti/nuvola-super/) · [Saccorosso](https://www.mulinocaputo.it/en/prodotti/saccorosso/)
2. Dodać edytowalne przepisy Canotto, Classica i Tonda Romana. Styl określa proporcje i masę kulki, a z rozwijanego opisu można również wczytać proponowany czas i temperaturę fermentacji. Tryb „Według mąki” startuje od czterech kulek po 250 g. Czasy w opisach są punktami wyjścia dla tych przepisów. [Formowanie i fermentacja według AVPN](https://www.pizzanapoletana.org/public/pdf/Disciplinare-2024-ENG.pdf) · [Formowanie Canotto](https://www.gozney.com/blogs/recipes/canotto-style-neapolitan-dough) · [Cienka i chrupiąca Tonda Romana](https://www.napo.pizza/en/recipes/en-tonda-romana)
3. Przeprojektować formularz i panel składników pod telefon i komputer. Zastąpić ilustrację kucharza galerią skompresowanych JPEG-ów, zilustrować pieczenie na kamieniu pod górną grzałką i dodać historię wersji pod `changelog/`.
4. Sprawdzić domyślne wyniki, wszystkie trzy przepisy, ręczne korekty, galerię i podstronę w przeglądarce bez okna. Wypchnąć zmiany na `main`, skąd GitHub Actions publikuje stronę.

## Szybki start
```bash
npm install
npm run dev
```
Dev server wystartuje na porcie wskazanym przez Vite (domyślnie `5173`).

## Build produkcyjny
```bash
npm run build
npm run preview   # podgląd buildu
```
Artefakty lądują w katalogu `dist/`.

Test przeglądarkowy uruchom przy działającym podglądzie buildu. Wymaga Pythona z Playwrightem i zainstalowanym Chromium.

```bash
python tests/smoke.py http://localhost:4173/papa_pietro/
```

## CI
Workflow `.github/workflows/pages.yaml` buduje projekt po pushu na `main` (Node 20, `npm ci`, `npm run build`) i publikuje `dist` w GitHub Pages.
