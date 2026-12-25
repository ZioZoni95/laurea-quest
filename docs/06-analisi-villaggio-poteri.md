# Laurea Quest 3 – Villaggio, poteri, prove a tempo

Estende `04-analisi-mondi.md`. I numeri (mondi, pezzi, missioni) si ricavano SEMPRE da `WORLDS` e `QUESTS`, mai scritti a mano.

## Mondi nuovi
12 giocattoli (nastri, molle), 13 orologi (leve, piattaforme mobili, laser), 14 circo (cannoni, molle), 15 biblioteca
(chiavi, serrature, blocchi scivolosi), 16 ciber (tutto). Le meccaniche nuove si possono usare anche nei mondi 5-11.

| Car. | Significato |
|---|---|
| `<` `>` | nastro trasportatore: terreno solido che sposta eroe, nemici a terra e blocchi (anche `M`/`I`, una casella alla volta) |
| `A` | cannone: ci si entra toccandolo, spara l'eroe in alto a destra; durante il volo si può correggere la direzione |
| `I` | blocco scivoloso: spinto, scorre finché trova un ostacolo o un buco |
| `a` | chiave; se ne possono avere più d'una, valgono solo nel livello |
| `K` | serratura: casella solida, toccandola con una chiave si apre (tutte le `K` attaccate insieme, una chiave) |
| `i` | leva: toccandola scambia i muri `X` e `Y` |
| `X` `Y` | muri alternati: all'inizio `X` solido e `Y` aperto; non si chiudono finché c'è dentro qualcuno |
| `F` | cassa fragile: la rompono schianto, scatto e cannone; dietro c'è solo roba facoltativa |

`Giù` ripristina anche `I`, leve e chiavi non usate (stesso gesto dei blocchi).
Corpi: `solids[].type` anche `'slidingBlock'|'lock'|'toggleWall'|'fragile'` (`group:'X'|'Y'`), `devices[].type` anche `'cannon'|'lever'`,
nastri come caselle (`tileAt` restituisce `'<'`/`'>'`), `pickups[].type` anche `'key'`, `world.keys` numero di chiavi.
Eventi: `cannon`, `lever`, `key`, `lockOpen`, `blockSlide`, `fragileBreak`.

## Poteri permanenti (`src/data/powers.js`)
`POWERS = [{ id, name, description, icon, unlockWorld, control }]`. Si ottengono battendo il boss del mondo; `progress.powers:Set`.
Per le partite già iniziate si ricavano dai boss già battuti.

| id | Nome | Sblocco | Tastiera | Controller | Effetto |
|---|---|---|---|---|---|
| `abbraccio` | Abbraccio amico | mondo 1 | C | Y | Mossa dei poster: arriva l'altro eroe, l'abbraccio sconfigge i nemici vicini e dà +100. Si carica con 8 nemici sconfitti; ai boss toglie 1 colpo |
| `scatto` | Scatto | mondo 3 | Maiusc sin. o K | RB | Scatto orizzontale breve, uno per volta in aria; attraversa i nemici senza danno |
| `schianto` | Schianto | mondo 5 | Giù in aria | Giù in aria | Discesa rapida: sconfigge anche i corazzati, rompe `F` |
| `parete` | Salto a parete | mondo 7 | Salto contro un muro | A contro un muro | Si scivola piano sul muro e si salta via |
| `calma` | Calma da esame | mondo 10 | V | LB | Per 3 s tutto rallenta tranne l'eroe; ricarica 15 s |

- Regola: **nessuna tappa richiede un potere**. I livelli si provano senza; i poteri aprono scorciatoie e segreti (`F`).
- `input` di gioco: `dashPressed`, `hugPressed`, `calmPressed`, `down`. Azioni nuove riassegnabili: `dash`, `hug`, `calm`.
- `run.powers` (array di id) copiato dal progresso all'inizio; `run.hugCharge` 0-1; `player.dashTime`, `player.isSlamming`, `player.wallSide`; `world.slowTime` secondi rimasti; `world.friend` (`{x,y,time}` o `null`) durante l'abbraccio.
- Eventi: `dash`, `slam`, `wallJump`, `hug`, `calmStart`, `calmEnd`, `powerUnlocked {powerId}` (emesso da `progress`, non dal mondo).
- Schermata `powerUnlocked` dopo il boss, con dimostrazione del comando. Sul tocco i pulsanti compaiono solo se il potere c'è.

## Potenziamenti nuovi (carte)
Almeno 8 oltre agli attuali: calamita per monete, seconda possibilità (una caduta non costa la vita), ventaglio di fiori, fiori rimbalzanti,
fiore di ghiaccio (blocca il nemico, che diventa un gradino), pioggia di monete, gomma da masticare (salto più alto), assicurazione (scudo che ricompare una volta).

## Prove a tempo
- Sbloccate per mondo quando se ne batte il boss. Si corrono tutti i livelli del mondo di seguito, boss escluso, cronometro unico.
- Vite infinite; ogni vita persa costa 5 s. Niente carte, niente punti. Poteri consentiti. Monete: ogni 10 tolgono 1 s.
- `src/data/timeTrials.js`: `medalTimes(worldNumber) → { bronzo, argento, oro }` in secondi, tarati sui tempi della ricerca automatica (oro impegnativo ma umano, bronzo per tutti).
- `src/core/timeTrial.js`: `createTrial(worldNumber)`, `trialTime(trial)`, `finishTrialLevel(trial, world, run)`, `medalFor(worldNumber, seconds)`.
- `run.mode`: `'story' | 'replay' | 'trial'` (sostituisce `run.isReplay`, da migrare). `progress.trials`: `{ [worldNumber]: { bestSeconds, medal } }`.
- Uscire annulla la prova e lo dice; la partita principale non si tocca. Schermata `trials` (mondi, record, medaglie, chiusi) e `trialResult`. Classifica dei tempi per mondo, fra tutte le persone del dispositivo.

## Villaggio (`src/data/levels/villaggio.js`, `VILLAGE_LEVEL`)
- Livello speciale `stage: 'village'`, tema `villaggio`, senza nemici né pericoli, `run.mode = 'village'`; si apre da menu, mappa e dopo ogni boss. Etichetta "Villaggio".
- Carattere `N` ripetuto: uno per missione, nell'ordine di `QUESTS`. `world.npcs[]` = `{ id, questId, x, y, w, h, isNear, state }`;
  `state`: `'away'` (mai incontrato: casa chiusa con cartello che dice in quale mondo cercarlo), `'waiting'`, `'ready'` (pezzi tutti trovati, "!" sopra), `'done'`.
  Nei livelli normali resta `world.npc`. Due porte `T`: non finiscono il livello, portano alla mappa (evento `villageExit`).
- Vicino a un personaggio **Giù** parla (`talk {npcId}`): il gioco si ferma e compare il dialogo. `waiting`: oggetto con i pezzi presi e le sagome,
  e per ogni pezzo mancante "Mondo X, livello Y". `ready`: i tre pezzi volano e si ricompongono (circa 3 s, saltabile), coriandoli, musica,
  frase di ringraziamento, premio. `done`: battuta diversa e l'oggetto resta esposto accanto alla casa, che si illumina.
- **La missione si completa alla consegna**, non più al terzo pezzo. `progress.deliveredQuests:Set`; `deliverQuest(progress, questId) → { reward }` (1000 punti alla partita principale, +2 fiori iniziali).
  Il bonus si apre con tutte le missioni consegnate. Le missioni già completate nelle partite vecchie risultano pronte da consegnare.
- Testi in `src/data/dialogues.js`: per ogni personaggio `greeting, missing, ready, thanks, after`, ognuno con la sua voce, simpatici e brevi.
- Con tutte le missioni consegnate il villaggio è in festa.

## Grafica
`bg/mid/tiles-{giocattoli,orologi,circo,biblioteca,villaggio}`; nemici, boss, personaggi, oggetti e pezzi dei mondi 12-15; `conveyor` (animato dal renderer), `cannon`,
`sliding-block`, `key`, `lock`, `lever-left`, `lever-right`, `wall-x`, `wall-y`, `fragile`, `house-<npcId>`, `power-<id>`, `medal-{bronzo,argento,oro}`.
