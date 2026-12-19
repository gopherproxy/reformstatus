# Noter om test-setup

Siden er én statisk HTML-fil med lidt JavaScript. Testene er bygget op derefter: pyramiden er vendt på hovedet. Der er få unit-tests, fordi der næsten ikke er forretningslogik, og mange tests i browseren, fordi det er der, ting kan gå galt.

```
        ┌───────────────────────────────┐
        │   End-to-end i browseren      │  ← hovedparten
        │   interaktioner, ur, bevægelse│
        ├───────────────────────────────┤
        │   Visuel regression           │
        ├───────────────────────────────┤
        │   Tilgængelighed (axe)        │
        ├───────────────────────────────┤
        │   Indholdstjek                │
        └──────────┬───────────┬────────┘
                   │   Unit    │  ← kun datologikken
                   └───────────┘
```

## Hvad der testes

| Lag | Filer | Hvad |
|---|---|---|
| Unit | `tests/unit/timeline.test.js` | Dagberegning og milepælenes tilstand: "Afholdt", "Næste", "om N dage", "I dag". Grænsetilfælde: selve dagen, ental, sommertid, efter sidste milepæl. |
| Indhold | `tests/e2e/content.spec.js` | ECTS-tallene giver 195, søjlebredderne passer til tallene, og hvert afsnit har præcis ét statusmærke, der matcher dets status. |
| Røgtest | `tests/e2e/smoke.spec.js` | Siden loader uden konsolfejl, menuens links peger på afsnit, der findes, menulinjen dukker op ved scroll, baggrundsnetværket bliver tegnet, og siden har sit eget ikon. |
| Interaktion | `tests/e2e/interactions.spec.js` | Statusfilter (også med tastatur), faneblade, knappen i landskabet, klik på milepæle og hover på ECTS-søjlen. |
| Ur | `tests/e2e/clock.spec.js` | Tidslinje og nedtælling på faste datoer med Playwrights `page.clock`: 18. december 2026, 14. januar 2027 og oktober 2028. |
| Layout | `tests/e2e/layout.spec.js` | Hvert afsnit fylder mindst hele skærmen som et slide, og knappen på forsiden er synlig, fører til første afsnit og står stille med "reducer bevægelse". |
| Bevægelse | `tests/e2e/motion.spec.js` | Med "reducer bevægelse" er alt synligt med det samme. Uden toner afsnit frem, når man ruller til dem. |
| Tilgængelighed | `tests/e2e/a11y.spec.js` | Automatisk axe-scanning mod WCAG 2.1 A og AA. Fejlbeskeden viser både reglen og elementet. |
| Visuelt | `tests/e2e/visual.spec.js` | Skærmbilleder af forsiden og fire afsnit sammenlignes med godkendte baselines. Mærket `@visual`. |

Alle Playwright-tests kører i to projekter: `desktop` (1440 × 900) og `mobil` (Pixel 7).

## Greb, der gør testene stabile

- **Datologikken er trukket ud** i `timeline.js`, så den kan testes i Node uden en browser. Siden og testene bruger den samme fil.
- **Fast ur.** Tidslinjen ændrer sig hver dag. Testene fryser tiden med `page.clock.setFixedTime`, så resultatet ikke afhænger af, hvornår de kører.
- **Fast tidszone.** Både unit-tests og Playwright kører i `Europe/Copenhagen`, så sommertid og datoskift rammer som hos brugerne.
- **Ingen net.** Google Fonts blokeres i testene. Caladea og Carlito er installeret lokalt i stedet, så teksten ser ens ud overalt.
- **Pynt holdes ude af skærmbilleder.** Baggrundsnetværket i toppen er skjult i det visuelle test af forsiden. Det er pynt, og dets tynde streger kantudglattes forskelligt fra Chromium-version til Chromium-version. At netværket faktisk bliver tegnet, tjekkes i stedet i røgtesten.
- **Ingen animationer i skærmbilleder.** De visuelle tests kører med "reducer bevægelse" og `animations: 'disabled'`.
- **Lidt tolerance.** Op til 2 % af pixlerne må afvige, fordi skrift renderes en anelse forskelligt fra maskine til maskine.

## Kør testene lokalt

```bash
npm ci
npx playwright install chromium
npm test                       # unit + alle Playwright-tests
npm run test:unit              # kun unit
npm run test:e2e               # kun Playwright
npm run test:visual            # kun de visuelle
npm run serve                  # se siden på http://localhost:4173
```

Ved fejl ligger en HTML-rapport med trace i `playwright-report/`: `npx playwright show-report`.

Baselinerne laves i CI. Har du en anden Chromium-version lokalt, kan skærmbilledet af forsiden afvige nogle få procent på din maskine. Så kør `npx playwright test --grep-invert @visual` lokalt og lad CI stå for de visuelle tests.

## Visuelle baselines

Baselines ligger i `tests/e2e/__screenshots__/<projekt>/`. De skal kun opdateres, når man bevidst har ændret udseendet:

```bash
npm run test:update-snapshots
```

Se billederne igennem, før de committes. En baseline er en påstand om, hvordan siden skal se ud.

Baselinerne er lavet på Ubuntu 24.04 med de samme skrifttyper som i CI. Det er ikke altid nok: CI kan køre en nyere Chromium end den lokale maskine, og så kan især store flader og stor tekst afvige lidt. Derfor kan baselinerne laves i CI's eget miljø med ét klik:

**Actions → Test og deploy → Run workflow**, slå "Lav nye visuelle baselines i CI og commit dem" til og tryk **Run workflow**.

Workflowet laver så baselinerne, committer dem til `main`, kører hele testsuiten mod dem og deployer, hvis alt er grønt. Kig de nye billeder igennem bagefter i committen.

## CI og deploy

`.github/workflows/ci.yml` kører ved hvert push og pull request:

0. **baselines:** kun ved manuel kørsel med afkrydsning. Laver og committer nye visuelle baselines.
1. **test:** unit-tests og derefter alle Playwright-tests. Ved fejl uploades testrapporten som artefakt.
2. **deploy:** kun på `main` og kun hvis testene er grønne. Kun `index.html` og `timeline.js` publiceres, ikke tests og konfiguration.

Det kræver, at Pages bruger GitHub Actions som kilde: **Settings → Pages → Source: GitHub Actions**. Så længe Pages står på "Deploy from a branch", publiceres siden uden om testene, og deploy-jobbet fejler.

## Hvad testene allerede har fundet

- **"om 0 dage".** På selve dagen for en milepæl stod der "Næste · om 0 dage". Nu står der "I dag", og der er unit-tests for grænsetilfældet og for ental ("om 1 dag").
- **Falsk alarm i CI.** Den første kørsel i CI fejlede på skærmbilledet af forsiden: 3 % af pixlerne afveg, fordi CI bruger en nyere Chromium end den, baselinerne var lavet med. Første forsøg var at holde baggrundsnetværket ude af skærmbilledet, men afvigelsen var den samme. Forskellen sad altså et andet sted. Løsningen blev at lave baselinerne i CI's eget miljø. Det er en typisk fælde ved visuel regression: baselines er kun sammenlignelige, når de er lavet i samme browser og med samme skrifttyper som testen.
- **En knap, ingen forstod.** Den lille ovale rul-ned-markør nederst på forsiden blev ikke forstået af den første bruger, der så siden. Med "reducer bevægelse" slået til var den bare en tom oval. Den er erstattet af en knap med tekst. Det er en påmindelse om, at en tænke-højt-test med én bruger kan finde det, som ingen automatisk test finder.
- **En 404, testene ikke så.** I en almindelig browser viste konsollen en 404 på `/favicon.ico`, fordi siden ikke havde et ikon. Røgtesten tjekker for konsolfejl, men fangede det ikke, fordi headless Chromium slet ikke beder om `/favicon.ico`. Ikonet ligger nu direkte i HTML'en, og en test tjekker, at det er der. Det er et godt eksempel på, at et testmiljø kan opføre sig anderledes end den rigtige browser.
- **For lav kontrast.** Axe fandt, at det hvide tal på studieretningens felt i ECTS-søjlen kun havde en kontrast på 3,46:1 mod kravet på 4,5:1. Farven er gjort mørkere.

## Hvad testene ikke dækker

- Andre browsere end Chromium. Firefox og WebKit kan tilføjes som projekter i `playwright.config.js`, men så skal der også laves baselines til dem.
- Om indholdet er korrekt i forhold til reformen. Det er stadig et menneskeligt ansvar.
- Skærmlæsere. Axe fanger meget, men ikke alt. En manuel runde med VoiceOver eller NVDA er stadig en god idé.
