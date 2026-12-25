# Laurea Quest – Stato del lavoro

## Fatto

- Requisiti (`01`), analisi della prima versione (`02`), dei mondi (`04`) e di villaggio e poteri (`06`).
- 16 mondi: 59 livelli, 16 boss, un livello bonus.
- 16 missioni in tre pezzi, villaggio, 5 poteri, prove a tempo con medaglie.
- Partite separate per persona, ripresa dal punto lasciato.
- Prove automatiche: ogni livello si può finire, ogni oggetto si può raggiungere, nessun vicolo cieco.
- Pubblicazione automatica su GitHub Pages quando le prove passano.

## Da provare con le mani

Le prove automatiche dicono che un livello è possibile, non che sia divertente o della difficoltà giusta.

- Telefono e tablet veri, controller vero, musica ascoltata a orecchio.
- Salti più impegnativi: 3-6, 3-7, 4-7, 2-11, 4-13, 2-14, 2-16, 5-16.
- Enigmi più difficili: 2-3, 3-9, 3-10, 3-13, 4-15, 3-16.
- Durata del boss finale, il Relatore 3000.

## Dopo una modifica ai livelli

1. Prova il mondo: `node --test tests/livelli/mondo-03/*.test.js`.
2. Ricalcola le medaglie: `node tools/calcola-medaglie.js` (circa 6 minuti).
