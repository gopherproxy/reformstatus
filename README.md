# Reformstatus: PBA SOFT og PBA WEB

En interaktiv side med status på uddannelsesreformen 2026–2028 efter reformdagen 1. december 2026, med fokus på Datamatiker og den nye PBA i IT.

Siden består af `index.html` og `timeline.js` uden build-trin.

Funktioner:
- Statusfilter (Besluttet, Planlagt, Udkast, Åbent), der fremhæver de relevante afsnit
- Nedtælling til næste milepæl og til opstart, beregnet ud fra dags dato
- Tidslinje, der tegner sig selv og markerer afholdte og kommende milepæle
- Animeret ECTS-fordeling, faneblade for studieretninger og for SOFT/WEB
- Respekterer "reducer bevægelse" og fungerer på mobil

## Test

Unit-tests med Node's indbyggede testrunner og Playwright til end-to-end, tilgængelighed og visuel regression. Siden publiceres til GitHub Pages fra CI, når testene er grønne.

```bash
npm ci
npx playwright install chromium
npm test
```

Teststrategien og hele setuppet er beskrevet i [NOTES.md](NOTES.md).
