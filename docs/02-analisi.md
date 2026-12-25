# Laurea Quest – Analisi e architettura

> Descrive la **prima versione** e resta come base. Dove `04-analisi-mondi.md` o
> `06-analisi-villaggio-poteri.md` dicono altro (salvataggi, avvio, barra di gioco), valgono loro.

## Scelte e compromessi
- **Canvas 2D + moduli ES, senza framework.** Il gioco è piccolo e non serve un motore
  come Phaser: meno cose da aggiornare. Compromesso: collisioni e animazioni sono nostre.
  Se il gioco crescesse molto (fisica complessa, editor), conviene rivalutare Phaser.
- **Simulazione separata dal disegno.** `src/core` non usa DOM né canvas, quindi si prova con Node.
- **Menu in HTML/CSS**, sopra al canvas: testo nitido, accessibile, facile da modificare.
- **Livelli come mappe di testo**, modificabili con un normale editor.
- **Passo fisso a 1/60 s**: stesso comportamento su schermi a 60 e 144 Hz.

## Cartelle
| Percorso | Responsabilità |
|---|---|
| `src/main.js` | Avvio, ciclo di gioco, passaggio fra schermate |
| `src/core/` | Regole: mondo, fisica, eroe, nemici, partita. Niente DOM |
| `src/data/` | Livelli, potenziamenti, obiettivi, costanti |
| `src/render/` | Disegno su canvas |
| `src/input/` | Tastiera, controller, tocco → un unico stato dei comandi |
| `src/ui/` | Schermate HTML, HUD, salvataggi, audio |
| `assets/` | Sprite e `sprites.json`, generati da `tools/estrai_sprite.py` (sfondi e caselle in `tools/dipingi_sfondi.py`) |
| `tests/` | Test con `node --test` |

Identificatori in inglese; commenti, documenti e testi del gioco in italiano.

## Contratti fra moduli
Coordinate in pixel logici: vista 960×540, tile 48×48, y verso il basso, `x,y` = angolo in alto a sinistra.

### Mappa di un livello (`src/data/levels.js`)
`export const LEVELS = [{ id, name, theme, difficulty (1-3), objective, doubleJump, ice, rows }]`

`rows`: 11 stringhe di uguale lunghezza (la vista mostra le righe; 11×48=528, più 12 px di terra).
Temi, nell'ordine: `campus`, `tramonto`, `neve`, `notte`, `giungla`, `aperitivo`.

| Car. | Significato | Car. | Significato |
|---|---|---|---|
| `.` | vuoto | `#` | terreno solido |
| `=` | piattaforma attraversabile dal basso | `C` | cassa solida |
| `P` | partenza | `T` | traguardo |
| `o` | moneta | `f` | fiore (+3 munizioni) |
| `h` | cuore | `k` | checkpoint |
| `r` | riccio | `b` | pipistrello |
| `L` | pila di libri (ostacolo che fa male) | `c` | calice (moneta bonus, 50 punti) |

### Mondo (`src/core/world.js`)
- `createWorld(level, run)` → oggetto dati puro, clonabile con `structuredClone`:
  `{ level, width, height, time, player, enemies, pickups, projectiles, hazards, goal, checkpoint, camera:{x}, status, events }`
- `status`: `'playing' | 'levelComplete' | 'gameOver'`
- `stepWorld(world, run, input)` avanza di 1/60 s. All'inizio svuota `world.events`, poi vi scrive ciò che accade.
- `input`: `{ left, right, jump, jumpPressed, throwPressed }` (booleani; `*Pressed` vero solo nel passo della pressione).
- `player`: `{ x, y, w, h, vx, vy, facing: 1|-1, onGround, pose: 'idle'|'run'|'jump'|'throw', animTime, invulnerable, shield }`
- `enemies[]`: `{ id, type:'hedgehog'|'bat', x, y, w, h, vx, facing, alive }`
- `pickups[]`: `{ id, type:'coin'|'flower'|'heart'|'glass', x, y, w, h, taken }`
- `projectiles[]`: `{ x, y, w, h, vx, vy }`; `hazards[]`: `{ type:'books', x, y, w, h }`
- `goal`: `{ x, y, w, h }`; `checkpoint`: `{ x, y, active }` oppure `null`
- `tileAt(world, col, row)` → carattere della mappa (`'#'`, `'='`, `'C'` oppure `'.'`)
- Eventi `{ type, x, y, ... }`, con `x,y` = centro del corpo: `jump, doubleJump, throw, coin, flower, heart, glass, extraLife, enemyDefeated {enemyType, method:'stomp'|'flower'}, hurt {cause:'enemy'|'books'|'fall'}, shieldBreak, checkpoint, levelComplete, gameOver`

### Partita (`src/core/run.js`)
- `createRun(heroId)` → `{ heroId:'occhiali'|'ricci', levelIndex:0, lives:3, score:0, coins:0, flowers:5, upgrades:[], stats:{ enemiesDefeated, stomps, livesLost, livesLostInLevel, coinsInLevel, levelTime } }`
- `beginLevel(run)` azzera i dati per livello; `finishLevel(run, world)` → `{ timeBonus, livesBonus, total }` e aggiunge i punti.
- Costanti di gioco in `src/data/constants.js`.

### Potenziamenti (`src/data/upgrades.js`)
`UPGRADES = [{ id, name, description, icon, apply(run) }]`; `pickUpgradeChoices(run, random)` → 3 carte diverse, sensate per lo stato attuale.

### Obiettivi (`src/data/achievements.js`)
`ACHIEVEMENTS = [{ id, name, description, icon }]`;
`checkAchievements({ events, world, run, unlocked:Set })` → array di nuovi id. Funzione pura. `icon` è il nome di uno sprite.

### Sprite (`assets/sprites.json`)
`{ "nome": { "src": "assets/x.png", "w": 1, "h": 1 } }`, un PNG trasparente per voce, ritagliato senza margini.
Tutti gli sprite dell'eroe guardano a destra e hanno i piedi sul bordo inferiore.
Nomi: `hero-{occhiali|ricci}-{idle|run1|run2|jump|throw}`, `portrait-{occhiali|ricci}`, `hedgehog`, `bat`,
`coin`, `flower`, `heart`, `glass`, `snack`, `crate`, `books`, `platform`, `goal`, `sign`, `lamp`, `logo`, `cover`, `university`,
`bg-{campus|tramonto|neve|notte|giungla|aperitivo}` (sfondi opachi, senza personaggi né monete),
`mid-<tema>` (secondo piano della parallasse), `tiles-<tema>` (terreno e piattaforme).

Il renderer presume che il terreno occupi le ultime due righe della mappa: serve a scurire i buchi.

### Disegno (`src/render/renderer.js`)
`loadSprites()` → Promise; `createRenderer(canvas, sprites)` → `{ draw(world, run), resize() }`. Particelle create dagli eventi, dentro al renderer.
`drawEvents(events)` riceve gli eventi di ogni passo di simulazione, perché un fotogramma può contenerne più d'uno.

### Comandi (`src/input/input.js`)
`createInput(touchRoot)` → `{ poll() , consumePressed(), gamepadName(), startGamepadRemap(action, onDone), cancelGamepadRemap(), resetGamepadMapping(), onGamepadDisconnect(callback) }`
- `poll()` va chiamato una volta per fotogramma.
- `consumePressed()` → `{ held:{left,right,up,down,jump,throw}, pressed:{left,right,up,down,jump,throw,confirm,back,pause} }`; `pressed` si azzera dopo la lettura.
- Azioni riassegnabili: `jump`, `throw`, `pause`, `left`, `right`, `up`, `down`.

### Interfaccia (`src/ui/`)
- `screens.js`: `createScreens(root, sprites)` → `{ show(name, props), hide(), current(), navigate(pressed) }`.
  Schermate: `menu, hero, help, options, scores, achievements, levelIntro, pause, upgrade, levelComplete, gameOver, victory`.
  `props` contiene dati e callback; `navigate` sposta il fuoco fra i pulsanti.
- `hud.js`: `createHud(root, sprites)` → `{ update(run, world), setVisible(bool), toast(achievement) }`
- `storage.js`: `loadScores(), addScore({name, score, level, hero}) → posizione 1-10 o null, qualifiesForScores(score), loadUnlocked() → Set, saveUnlocked(set), loadSettings(), saveSettings(s)`. Deve reggere localStorage assente o corrotto.
- `audio.js`: `createAudio(settings)` → `{ unlock(), playEvents(events), playUi(name), startMusic(theme), stopMusic(), setVolumes({music, effects}) }`; suoni sintetizzati con WebAudio.

## Rischi
| Rischio | Contromisura |
|---|---|
| I controller non originali numerano i tasti in modo diverso | Riassegnazione guidata, letta anche dagli assi |
| Ritagliare sprite da immagini con sfondo lascia aloni | Script ripetibile e controllo visivo |
| Livello impossibile da finire | Test automatico che cerca un percorso con la fisica vera |
| iPhone non permette lo schermo intero da pagina | `manifest.webmanifest` e "Aggiungi a schermata Home" |
