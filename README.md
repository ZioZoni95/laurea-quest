# Laurea Quest

Platform 2D in pixel art, in italiano, da giocare nel browser con tastiera, controller o tocco.
Due eroi e sedici mondi, dalle aule universitarie al ciber-ateneo: livelli di corsa e di logica,
un boss per mondo, poteri da sbloccare, prove a tempo e un villaggio di personaggi che cercano
oggetti rotti in tre pezzi.

### ▶ [Gioca subito nel browser](https://davideginna.github.io/laurea-quest/) · 🎬 [Guarda il video](docs/media/laurea-quest-promo.mp4)

| | |
|---|---|
| ![Corsa fra i crateri delle Terre di lava](docs/media/lava.gif) | ![Salti a gravità ridotta sulla Stazione spaziale](docs/media/spazio.gif) |
| ![Volo da un cannone all'altro nel Circo dei sogni](docs/media/circo.gif) | ![Laser e robot nel Ciber-ateneo](docs/media/ciber.gif) |
| ![Battaglia con il Drago Burocrate](docs/media/boss.gif) | ![Il villaggio in festa](docs/media/villaggio.gif) |

| Mappa dei mondi | Missioni |
|---|---|
| ![Mappa dei sedici mondi](docs/media/mappa.png) | ![Oggetti da ricomporre](docs/media/missioni.png) |
| **Villaggio** | **Prove a tempo** |
| ![Personaggi del villaggio](docs/media/villaggio.png) | ![Prove a tempo con medaglie](docs/media/prove.png) |

## Giocare online

<https://davideginna.github.io/laurea-quest/>, da PC, telefono o tablet. Ogni `push` su `main` prova il gioco e, se i test
passano, aggiorna il sito (`.github/workflows/pubblica.yml`). Le partite restano nel browser del dispositivo: quelle fatte
online e quelle fatte su `localhost` sono separate.

## Avvio

Serve [Node.js](https://nodejs.org) 22 o successivo. Non c'è nulla da installare o compilare.

```bash
npm start
```

Poi apri <http://localhost:8080>. Se la porta è occupata: `PORT=8090 npm start`.
Aprire `index.html` con un doppio clic non funziona: il browser blocca i moduli senza server.

## Comandi

| Azione | Tastiera | Controller stile Xbox | Telefono |
|---|---|---|---|
| Muoversi | ← → oppure A D | Levetta sinistra o croce | ◀ ▶ |
| Saltare | Spazio, ↑ oppure W | A | SALTA |
| Lanciare fiori | X oppure J | X oppure B | LANCIA |
| Giù: entrare nei tubi, parlare al villaggio, rimettere a posto i blocchi (tenendo premuto) | ↓ oppure S | Giù | ▼, solo dove serve |
| Scatto | K oppure Maiusc sinistro | RB | » |
| Abbraccio amico | C | Y | ♥ |
| Calma da esame | V | LB | CALMA |
| Schianto | ↓ in aria | Giù in aria | ▼ in aria |
| Salto a parete | Salto contro un muro | A contro un muro | SALTA contro un muro |
| Pausa | Esc oppure P | Start | II |
| Menu | Frecce, Invio, Esc | Croce, A, B | Tocco |

Dal secondo livello premi di nuovo salto in aria per il doppio salto. I nemici si sconfiggono
saltandoci sopra o con un fiore; quelli corazzati solo con i fiori.

I poteri si ottengono battendo certi boss: la pagina **Poteri** del menu dice quali. Per lo scatto è
meglio **K**: su Windows il Maiusc premuto cinque volte di fila apre la finestra dei Tasti permanenti.

## Villaggio e prove a tempo

Nel **Villaggio** abitano i personaggi delle missioni. Vicino a uno di loro premi Giù: dice quali pezzi
mancano e in che livello stanno, oppure ricompone l'oggetto e ti dà il premio. La missione è completa
solo dopo la consegna; consegnate tutte, si apre il livello bonus.

Battuto il boss di un mondo si sblocca la sua **prova a tempo**: tutti i livelli di fila, senza boss e con
vite infinite. Ogni vita persa costa 5 secondi, ogni 10 monete ne tolgono 1. Uscendo la prova si annulla,
ma la partita principale non cambia. I tempi migliori di chi gioca sul dispositivo sono in classifica.

## Partite salvate

Ogni persona crea la propria partita col suo nome (fino a 6, da **Partite**): livelli, vite, pezzi,
missioni e obiettivi sono separati. Il gioco salva da solo, anche a metà livello: puoi uscire o chiudere
la pagina e con **Continua** riparti dallo stesso punto. Finite le vite si riparte dall'inizio
del mondo, senza perdere pezzi e obiettivi. Dalla **Mappa** si rigiocano le tappe già raggiunte.

I salvataggi stanno nel browser di quel dispositivo e per quell'indirizzo: cancellando i dati
del sito si perdono, e in una finestra anonima spariscono alla chiusura.

## Controller USB, anche non originale

1. Collega il controller e **premi un tasto**: il browser lo riconosce solo allora.
2. In **Opzioni → Controller** compare il suo nome, e le voci si illuminano quando le usi.
3. Se un tasto è sbagliato scegli la voce e premi quello giusto, oppure usa **Configura tutto**.

La configurazione è salvata per quel modello. **Ripristina** torna a quella iniziale. Se il
controller non viene rilevato e ha un selettore X/D sul retro, prova l'altra posizione.
Se avevi già cambiato i tasti, un potere senza tasto è segnato **da scegliere**.

## Dal telefono o tablet

1. Collega telefono e PC alla stessa rete Wi-Fi e avvia `npm start` sul PC.
2. Apri sul telefono l'indirizzo mostrato nel terminale, per esempio `http://192.168.1.20:8080`.
3. Tieni il telefono in orizzontale. Se la pagina non si apre controlla il firewall del PC.

Su iPhone, per lo schermo intero: Condividi → Aggiungi a schermata Home.
Il server pubblica solo i file del gioco, a chiunque sia sulla stessa rete: spegnilo con Ctrl+C.

## Test

```bash
npm test
```

Provano senza browser le regole del gioco, i livelli, i salvataggi, le musiche e la lettura dei controller.

## Modificare un livello

I livelli sono mappe di testo in `src/data/levels/`, un file per mondo: 11 righe tutte della stessa
lunghezza, un carattere per casella. I caratteri sono elencati in `docs/02-analisi.md` (quelli di base)
in `docs/04-analisi-mondi.md` (blocchi, tubi, molle, boss) e in `docs/06-analisi-villaggio-poteri.md`
(nastri, cannoni, chiavi, leve).

Salva, ricarica la pagina e lancia `npm test`: un test controlla che il livello si possa finire.
Chi era a metà del livello modificato lo ricomincia dall'inizio.
Velocità, salto, vite e punti sono in `src/data/constants.js`.

## Modificare una musica

I brani sono testo in `src/ui/songs.js`: accordi, melodia e percussioni, con la notazione spiegata
in cima al file. Per ogni mondo, la prova a tempo usa lo stesso brano accelerato. Gli strumenti sono in `src/ui/instruments.js`, gli effetti in `src/ui/sounds.js`.

## Dove mettere le mani

| Percorso | Contenuto |
|---|---|
| `src/main.js` | Avvio e collegamento dei moduli |
| `src/app/stateMachine.js` | Stati del gioco e passaggi ammessi |
| `src/app/menuFlow.js`, `src/app/playFlow.js` | Passaggi fra le schermate, fuori e dentro la partita |
| `src/app/levelRunner.js` | Ciclo di gioco dentro a un livello |
| `src/app/session.js` | Partita aperta, salvataggio e ripresa |
| `src/core/`, `src/data/` | Regole, mondi, livelli, missioni, potenziamenti, obiettivi |
| `src/render/`, `assets/` | Disegno e immagini |
| `src/input/` | Tastiera, controller, tocco |
| `src/ui/` | Schermate (`*Screens.js`), barra di gioco, salvataggi (`storage.js`), audio |
| `docs/` | Requisiti, analisi e piano |
