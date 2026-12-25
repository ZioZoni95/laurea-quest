# Laurea Quest 2 – Analisi dei mondi

Estende `02-analisi.md`: i contratti di quel documento restano validi salvo quanto scritto qui.

## Dati
- `src/data/worlds.js` e `src/data/quests.js`: già scritti, sono la fonte di nomi e id.
- `src/data/levels/`: un file per mondo (`mondo-1-universita.js` … `mondo-12-ciber.js`) più `bonus.js`;
  `src/data/levels.js` li riunisce ed esporta `LEVELS` (56 tappe in ordine; il numero di livelli per mondo è `levelCount` in `worlds.js`), `BONUS_LEVELS`,
  `levelById(id)`, `levelLabel(level)` (`'2-1'`, `'Boss 1'`, `'Bonus'`).
- Livello: `{ id, name, world, stage: 1-5|'boss'|'bonus', theme, difficulty, objective, doubleJump, ice, dark, water, lowGravity, puzzle, rows }`.
  `water`: si nuota, ogni pressione del salto è una bracciata e si affonda piano. `lowGravity`: salti alti e lenti. I campi booleani assenti valgono `false`.
- Livelli v1 riusati: campus = 1-1, tramonto = 2-1, giungla = 3-1, notte = 1-2, neve = 1-4, aperitivo = bonus.
- Temi: quelli v1 più `spettrale, lava, nuvole, miniera, arcobaleno, tubi, abisso, deserto, dolciumi, spazio, ciber`.

## Nuovi caratteri di mappa
| Car. | Significato |
|---|---|
| `j` `s` `q` | nemico che salta, che spara, corazzato (tipo deciso dal mondo) |
| `g` | pezzo di missione, uno in ognuno dei primi 3 livelli del mondo |
| `N` | personaggio della missione, nel livello 1 del suo mondo |
| `B` | boss, solo nelle tappe boss |
| `M` | blocco da spingere |
| `u` | pulsante a terra: premuto finché ci sta sopra l'eroe o un blocco |
| `D` | porta: solida finché non sono premuti insieme TUTTI i pulsanti del livello; una volta aperta resta aperta |
| `V` | lava: conta come una caduta |
| `S` | molla |
| `m` `e` | piattaforma mobile (2 caselle) orizzontale, verticale |
| `n` | nuvola che svanisce poco dopo averla toccata e poi ritorna |
| `x` `y` | piattaforme arcobaleno che si alternano a tempo |
| `l` | laser verticale di una casella, acceso e spento a tempo |
| `1`–`4` | imbocco di tubo (solido); due con lo stesso numero sono collegati: Giù stando sopra porta all'altro |

Ogni meccanica compare la prima volta in un punto sicuro. Il mondo la usa in prevalenza così: spettrale pulsanti e porte,
lava `V` e `m`, nuvole `n` e `S`, miniere `M` e buio, arcobaleni `x y`, tubi `1-4`, abisso `water`, deserto rompicapi con `M u D`, dolciumi `S n m`,
spazio `lowGravity` ed `e`, ciber `l` e un po' di tutto.

## Mondo di gioco: aggiunte
- `input.down` (booleano tenuto premuto).
- `world.solids[]`: corpi solidi mobili `{ id, type:'block'|'door'|'movingPlatform'|'cloud'|'rainbow', x, y, w, h, vx, vy, active, phase }`.
  `active:false` = non solido (porta aperta, nuvola svanita, arcobaleno spento). `phase` 0-1 anticipa il cambio, per avvisare a video.
- `world.devices[]`: `{ id, type:'button'|'spring'|'laser'|'pipe', x, y, w, h, active, phase, link }`.
- `world.npc`: `{ id, x, y, w, h, isNear }` o `null`.
- `world.boss`: `{ id, x, y, w, h, vx, vy, facing, hits, maxHits, pose:'idle'|'attack'|'hurt', invulnerable, alive }` o `null`.
  Il traguardo di una tappa boss compare (`goal.active`) solo quando il boss è sconfitto.
- `world.enemyShots[]`: `{ type:'shot', x, y, w, h, vx, vy }`.
- `enemies[].type` è il nome in `worlds.js`; `enemies[].behavior`: `'walker'|'flyer'|'jumper'|'shooter'|'armored'`.
- `world.resetProgress`: 0-1 mentre si tiene Giù per rimettere a posto i blocchi (solo livelli con `M`).
- `pickups[].type` può essere `'piece'`, con `pieceId`.
- Tutto resta clonabile con `structuredClone` e senza DOM.
- Campi letti anche dal disegno: `enemy.phase`, `boss.phase`, `boss.fade`, `boss.floorY`, `rainbow.group`, `pickup.isGhost`,
  `toX`/`toY` nell'evento `pipe`. Se cambiano nome va aggiornato `src/render/`.
- Nuovi eventi: `piece {pieceId}`, `npcMet {npcId}`, `buttonDown`, `buttonUp`, `doorOpen`, `spring`, `pipe`, `blockPush`,
  `blocksReset`, `cloudFade`, `laserOn`, `enemyShot`, `armorBlocked`, `bossHit {hits}`, `bossDefeated {bossId}`, `bossAttack`.
  `hurt.cause` può essere anche `'lava'|'laser'|'shot'|'boss'`.
- Boss: si colpisce saltandogli in testa o coi fiori; dopo un colpo è invulnerabile per poco. Nell'arena i fiori ricompaiono,
  così non si resta mai senza modo di vincere.

## Partita e progressi
- `run.levelIndex` indica la tappa in `LEVELS`; per il bonus `run.bonusLevelId` è valorizzato. `currentLevel(run)` restituisce il livello.
- `createRun(heroId, { levelIndex = 0, bonusLevelId = null, completedQuests = 0 } = {})`: 2 fiori iniziali in più per ogni missione completata.
- `src/core/progress.js`, funzioni pure sul progresso permanente
  `{ highestLevelIndex, completedLevels:Set<id>, pieces:Set<pieceId>, metNpcs:Set<npcId>, savedRun: {run, worldSnapshot}|null }`:
  `createProgress()`, `applyEvents(progress, events) → { newPieces, completedQuestIds, newNpcs }`, `completeLevel(progress, level)`,
  `questStatus(progress) → [{ quest, pieces:[bool,bool,bool], isComplete, isKnown }]`, `isBonusUnlocked(progress)`,
  `serializeProgress(progress)`, `deserializeProgress(data)` (regge dati mancanti o corrotti).
- I pezzi si salvano appena raccolti. Un pezzo già preso riappare "a fantasma" e non dà punti.
- **Partita salvata (profilo)**: `{ id, name, heroId, progress, unlocked:Set, bestScore, createdAt, updatedAt }`, al massimo 6.
  `unlocked` sono gli obiettivi. Quelli della versione 1 passano alla prima partita creata.
- `progress.savedRun` = `{ run, worldSnapshot|null }`. `src/core/snapshot.js`: `createSnapshot(world)` toglie i dati fissi del livello
  e ne tiene id e impronta della mappa; `restoreWorld(snapshot)` → mondo, oppure `null` se il livello è cambiato (si riparte dall'inizio della tappa).
- Si salva: all'inizio di ogni tappa, al checkpoint, in pausa, uscendo, quando la pagina si nasconde o si chiude (`pagehide`) e ogni 10 s.
  Con lo snapshot si riparte in pausa, così c'è il tempo di prepararsi.
- **Game over**: si riparte dal primo livello del mondo raggiunto, con 3 vite e i punti che si avevano entrandovi (`run.scoreAtWorldStart`).
  Non si perde mai la partita salvata.
- **Rigiocare dalla mappa** è un allenamento (`run.isReplay`): valgono pezzi, missioni e obiettivi, ma non cambiano né la partita
  principale né la classifica. Così ripetere un livello facile non gonfia il punteggio.
- Classifica: una riga per partita col suo punteggio migliore, aggiornata a fine tappa e a fine partita (`profileId` nella riga;
  le righe della versione 1, senza `profileId`, restano).
- `storage.js`: `listProfiles()`, `createProfile({name, heroId})`, `loadProfile(id)`, `saveProfile(profile)`, `deleteProfile(id)`,
  `lastProfileId()`, `recordScore(profile, score, levelLabel) → posizione o null`. Un salvataggio illeggibile non deve far perdere gli altri:
  ogni partita ha la propria chiave.

## Grafica
- Sprite dei nemici = tipo (`skeleton`, `ghost`…), guardano a destra, come `hedgehog`.
- `boss-<id>-idle`, `boss-<id>-attack`; `npc-<id>`; `quest-<questId>` (oggetto intero) e `piece-<questId>-<1|2|3>`:
  tre ritagli dello stesso oggetto con le STESSE misure di `quest-<questId>`, così sovrapposti lo ricompongono.
- `block`, `button-up`, `button-down`, `door`, `spring`, `pipe`, `laser`, `moving-platform`, `cloud-platform`, `rainbow-a`, `rainbow-b`, `shot`.
- `bg-`, `mid-`, `tiles-` per gli 11 temi nuovi. Misure dei corpi in `constants.js`.

## Interfaccia
- Menu: Continua (ultima partita usata), Partite (crea, scegli, elimina), Mappa dei mondi, Missioni, Classifica, Obiettivi, Opzioni, Come si gioca;
  striscia sempre visibile con i 12 oggetti: pezzi presi a colori, mancanti in sagoma, conteggio `n/36`.
- Schermate nuove: `map`, `quests`, `profiles`, `newProfile` (nome, poi eroe). `gameOver` e `victory` non chiedono più il nome. Nell'HUD: tappa, pezzo del livello preso o no, barra del boss.
- Fumetto del personaggio quando `npc.isNear`, con richiesta e pezzi mancanti; avviso quando si trova un pezzo o si completa una missione.
- `Giù` anche sul tocco: pulsante visibile solo nei livelli con `M` o tubi.
- Musica: un brano per tema con strumenti propri, più `boss` e `boss-finale`.

## Fasi
1. In parallelo: motore, grafica e disegno, interfaccia e audio.
2. Livelli: mondi 1-4, 5-8 e 9-12, sul motore finito.
3. Integrazione, prova nel browser di ogni mondo, correzioni.
