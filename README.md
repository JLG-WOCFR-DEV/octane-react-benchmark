<!-- readme-explicatif-fr -->

# Octane et React · Comparer deux interfaces équivalentes

Comparer deux implémentations de la même interface sous un protocole reproductible et consulter le rapport HTML.

*Version documentée sur la branche `main`, révision `f2d1cdd0`.*

![Rapport HTML consolidé fourni avec le benchmark, ouvert dans Chrome.](docs/readme/01-apercu.webp)

*Rapport HTML consolidé fourni avec le benchmark, ouvert dans Chrome.* [Source](https://github.com/JLG-WOCFR-DEV/octane-react-benchmark/blob/f2d1cdd00f783e9e7417fbe36ac50438f232d41e/benchmark-report-v0.6.html)

## L’idée centrale

Un benchmark gagne à partager les données et le scénario. Les métriques mesurent des parcours, navigateurs et conditions déterminés. L’écart peut venir de plusieurs couches, dont le scheduler UI, la gestion des requêtes ou la virtualisation.

## Suivre le code

- [`benchmark-report-v0.6.html`](https://github.com/JLG-WOCFR-DEV/octane-react-benchmark/blob/f2d1cdd00f783e9e7417fbe36ac50438f232d41e/benchmark-report-v0.6.html)
- [`packages/shared/src/index.ts`](https://github.com/JLG-WOCFR-DEV/octane-react-benchmark/blob/f2d1cdd00f783e9e7417fbe36ac50438f232d41e/packages/shared/src/index.ts)
- [`apps/octane/package.json`](https://github.com/JLG-WOCFR-DEV/octane-react-benchmark/blob/f2d1cdd00f783e9e7417fbe36ac50438f232d41e/apps/octane/package.json)
- [`apps/react/package.json`](https://github.com/JLG-WOCFR-DEV/octane-react-benchmark/blob/f2d1cdd00f783e9e7417fbe36ac50438f232d41e/apps/react/package.json)

## Stack technique

Octane, React, TypeScript, Vite, TanStack, StyleX, Playwright, axe-core et CDP.

## Essayer

Démarrer les deux applications, reproduire le même parcours et comparer avec le rapport existant. Comparer séparément les résultats d’accessibilité et de performance.

## Pour aller plus loin

- [Guide d’origine](README-GUIDE.md)
- [Tutoriel Nodevember de yapitw, modèle éditorial](https://github.com/yapitw/nodevember/blob/main/2026/day02-furniture-v3-corner/tutorial/README.md)
