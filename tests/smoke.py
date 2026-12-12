import sys
from urllib.parse import urljoin

from playwright.sync_api import expect, sync_playwright


base = sys.argv[1]
with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(base, wait_until="domcontentloaded")

    style = page.get_by_label("Styl pizzy")
    expect(style.locator("option")).to_have_text(
        ["Według mąki", "Napoletana", "Canotto", "Classica", "Tonda Romana"]
    )
    flour = page.get_by_label("Rodzaj mąki")
    hydration = page.get_by_label("Hydracja (%)", exact=True)
    ingredients = page.locator(".ingredient-list dd")
    expect(ingredients).to_have_count(5)
    expect(page.locator(".result-meta")).to_contain_text("250 g")
    expect(hydration).to_have_value("62")

    flour.select_option("Caputo Nuvola Super")
    expect(hydration).to_have_value("72")
    flour.select_option("Caputo Saccorosso")
    expect(hydration).to_have_value("65")

    for name, water, ball, salt, oil, fridge, room in [
        ("Napoletana", "62", "250", "2.8", "0", "0", "12"),
        ("Canotto", "72", "270", "2.8", "0", "22", "2"),
        ("Classica", "64", "250", "2.5", "2", "0", "8"),
        ("Tonda Romana", "60", "180", "2.5", "2", "0", "6"),
    ]:
        guide = page.locator(".style-guides details").filter(has_text=name)
        guide.locator("summary").click()
        expect(guide).to_contain_text("Zalecane minimum fermentacji")
        guide.get_by_role("button", name="Ustaw przepis i fermentację").click()
        expect(style).to_have_value(name)
        expect(hydration).to_have_value(water)
        expect(page.get_by_label("Masa kulki (g)", exact=True)).to_have_value(ball)
        expect(page.get_by_label("Sól (%)", exact=True)).to_have_value(salt)
        expect(page.get_by_label("Oliwa (%)", exact=True)).to_have_value(oil)
        expect(page.get_by_label("Lodówka (h)", exact=True)).to_have_value(fridge)
        expect(page.get_by_label("Pokój (h)", exact=True)).to_have_value(room)
        mass = sum(float(value.split()[0].replace(",", ".")) for value in ingredients.all_text_contents())
        assert abs(mass - 4 * int(ball)) < 0.3
        guide.locator("summary").click()

    hydration.fill("")
    hydration.press_sequentially("60,5")
    expect(hydration).to_have_value("60,5")
    hydration.press("Tab")
    expect(hydration).to_have_value("60.5")
    flour.select_option("Caputo Nuvola Super")
    expect(hydration).to_have_value("60.5")
    style.select_option("")
    expect(hydration).to_have_value("72")

    photo = page.locator(".gallery-frame > img")
    page.get_by_role("button", name="Poprzednie zdjęcie").press("Enter")
    expect(photo).to_have_attribute("alt", "Przypieczony spód pizzy na perforowanej blasze")
    for thumb in page.locator(".gallery-thumbs button").all():
        thumb.click()
        expect(thumb).to_have_attribute("aria-current", "true")
        expect(photo).to_have_js_property("complete", True)
        assert photo.evaluate("(image) => image.naturalWidth > 0")

    oven = page.locator("#piekarnik")
    expect(oven).to_contain_text("maksymalnej temperatury dopuszczonej przez producenta")
    oven.get_by_role("button", name="Przed wyjęciem").click()
    expect(oven.get_by_role("button", name="Przed wyjęciem")).to_have_attribute("aria-pressed", "true")
    expect(oven).to_contain_text("Jeśli brzegi są jeszcze blade")
    clips = oven.locator("video")
    expect(clips).to_have_count(4)
    assert not page.evaluate("performance.getEntriesByType('resource').some(({ name }) => name.endsWith('.mp4'))")
    for clip in clips.all():
        expect(clip).to_have_attribute("preload", "none")
        expect(clip).to_have_attribute("controlslist", "nodownload")
        clip.evaluate("""async (video) => {
            await video.play();
            video.pause();
            if (video.videoHeight !== 480 || !Number.isFinite(video.duration)) {
                throw new Error('Baking clip did not start playing at the expected resolution');
            }
        }""")

    for width in (320, 390, 740, 1280):
        page.set_viewport_size({"width": width, "height": 850})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width

    page.get_by_role("link", name="Changelog").click()
    expect(page.get_by_role("heading", name="0.2.3")).to_be_visible()
    expect(page.get_by_role("heading", name="0.2.2")).to_be_visible()
    expect(page.get_by_role("heading", name="0.2.1")).to_be_visible()
    expect(page.get_by_role("heading", name="0.2.0")).to_be_visible()
    expect(page.get_by_role("heading", name="0.1.0")).to_be_visible()
    assert page.reload().ok
    page.get_by_role("link", name="Wróć do kalkulatora").click()
    expect(page.get_by_role("heading", name="Kalkulator ciasta na pizzę")).to_be_visible()

    page.get_by_label("Styl pizzy").select_option("Napoletana")
    page.get_by_label("Liczba kulek", exact=True).fill("6")
    page.get_by_role("button", name="English").click()
    expect(page.locator("html")).to_have_attribute("lang", "en")
    expect(page).to_have_title("Papa Pietro – Pizza dough calculator")
    expect(page.get_by_label("Pizza style")).to_have_value("Napoletana")
    expect(page.get_by_label("Number of dough balls", exact=True)).to_have_value("6")
    expect(page.locator(".result-meta")).to_have_text("6 × 250 g · 1,500 g of dough")
    expect(page.get_by_label("Flour type").locator("option")).to_contain_text(["Type 450 (cake flour)"])
    expect(page.get_by_role("button", name="Next photo")).to_be_visible()
    expect(page.locator(".gallery-frame > img")).to_have_attribute("alt", "Baked pizza with rocket and a golden crust")
    napoletana = page.locator(".style-guides details").filter(has_text="Napoletana")
    napoletana.locator("summary").click()
    expect(napoletana).to_contain_text("12 h at room temperature (22°C)")
    napoletana.get_by_role("button", name="Apply recipe and fermentation settings").click()
    expect(page.get_by_label("Room temperature (h)", exact=True)).to_have_value("12")
    expect(oven).to_contain_text("highest temperature the oven manufacturer allows")
    expect(oven.get_by_role("heading", name="Pizza baking videos")).to_be_visible()
    expect(oven.get_by_text("Stone under the top element")).to_be_visible()
    page.get_by_role("button", name="Polski").click()
    expect(page.locator("html")).to_have_attribute("lang", "pl")
    expect(page.get_by_label("Liczba kulek", exact=True)).to_have_value("6")

    assert page.goto(urljoin(base, "?lang=en")).ok
    expect(page.get_by_role("heading", name="Pizza dough calculator")).to_be_visible()
    page.set_viewport_size({"width": 320, "height": 850})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.get_by_role("link", name="Changelog").click()
    expect(page.locator("html")).to_have_attribute("lang", "en")
    expect(page.get_by_role("heading", name="0.2.2")).to_be_visible()
    expect(page.get_by_text("4 December 2025")).to_be_visible()
    assert page.reload().ok
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.get_by_role("link", name="Polski").click()
    expect(page.locator("html")).to_have_attribute("lang", "pl")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.get_by_role("link", name="English").click()
    page.get_by_role("link", name="Back to calculator").click()
    expect(page.get_by_role("heading", name="Pizza dough calculator")).to_be_visible()
    assert not errors, errors
    print("OK: calculator, recipes, gallery, oven guide and changelog in PL/EN at 320–1280 px")
