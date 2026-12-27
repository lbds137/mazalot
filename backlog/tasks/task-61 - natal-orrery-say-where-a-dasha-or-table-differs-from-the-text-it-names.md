---
id: TASK-61
title: 'natal-orrery: say where a dasha or table differs from the text it names'
status: Done
assignee: []
created_date: '2026-12-27T07:39:33Z'
updated_date: '2026-12-27T13:52:44Z'
labels:
  - natal-orrery
  - accuracy
dependencies: []
priority: medium
ordinal: 61000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
For these three nobody was found who teaches the version on the page, so each wants a fix or a label:
- Kalachakra: Revati stands in another star group than in Parashara (1 birth in 27).
- Sudasa: names the book by Rao but starts from the strongest kendra, as PyJHora (0 of 40 test skies agree with the book).
- Karaka: a karaka in the lagna is skipped; the translation gives twelve years (18 of 40).

These want one line each:
- Atmakaraka Kendradi: Ketu left out, as PyJHora.
- Karaka Kendradi: order as PyJHora; translations differ.
- Varnada: the sign of the Varnada lagna itself gets no period.
- Panchasvara: Parashara starts from the first letter of the name, not the star of the Moon.
- Lagnamsaka: seed and years as PyJHora; other authors differ.
- Shoola: the Shula of Parashara is Niryana Shoola here.
- Niryana Shoola: the second round is an addition of the program.
- Narayana, Lagna Kendradi, Yogardha, Padanadhamsa: Rahu counts as exalted in Taurus and Gemini; nodes are not weighed.
- Mandooka: Parashara gives 7, 8, 9 years. Sthira: always forward here. Shadbala: drekkana strength as Raman.
- Ashtakavarga: commonly taught tables; the text of Parashara differs in a few cells.
- Profections name the same Brennan book that the releasing panel did, and nobody here opened it: check it or drop the line.
- Varshaphal: the drekkana part of the year strength uses the Parashari drekkana; Mehta, whose steps it follows, gives a Tajika table.
- Lots of siblings and of marriage for men: the Dorotheus of Pingree reverses these by night (in brackets), al-Biruni does not.

Put each line at the dasha it belongs to, not in the shared paragraph.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Kalachakra is fixed or labelled
- [x] #2 Sudasa is fixed or labelled
- [x] #3 Karaka is fixed or labelled
- [x] #4 Each of the other items has its line on the panel it belongs to
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Fixed: Kalachakra (Revati with Ashwini's group, as in both copies of Parashara) and Karaka (twelve years in the lagna, as in the translation's example). Labelled: Sudasa, because only a summary of the book's rule was at hand. The other dashas have their line in DX_NOTE (src/jyotish/dashas.js), shown on their own entry; Shadbala, Ashtakavarga, Varshaphal and the lots have it in their method text. The Brennan line for profections is dropped, since nobody here opened the book.
<!-- SECTION:NOTES:END -->
