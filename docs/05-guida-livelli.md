# Laurea Quest – Guida per chi scrive i livelli

Un livello è una mappa di testo in `src/data/levels/mondo-<n>-<nome>.js`. Si modifica con un normale
editor e si controlla con un comando, senza aprire il gioco:

```bash
node tools/prova-livello.js primo-giorno       # un livello
node --test tests/livelli/mondo-03/*.test.js   # un mondo
npm test                                       # tutto
```

## Il livello

```js
{
  id: 'nome-unico',          // minuscole e trattini: i salvataggi lo usano, non cambiarlo più
  name: 'Nome mostrato',
  world: 3,
  stage: 2,                  // 1-5, 'boss' o 'bonus'
  theme: 'lava',
  difficulty: 2,             // 1-3
  objective: 'Una frase che spiega la novità del livello.',
  doubleJump: true,          // sempre, tranne nel primo livello del gioco
  puzzle: true,              // solo se serve: ice, dark, water, lowGravity, puzzle
  rows: [ /* 11 righe della stessa lunghezza, almeno 20 colonne */ ],
}
```

Nel file i livelli vanno in ordine di `stage`, il boss per ultimo. Quanti ne servono è scritto in
`levelCount` (`src/data/worlds.js`). Una lunghezza di 100-150 colonne dura circa un minuto.

## Caratteri

Righe e colonne si contano da 0. Una casella misura 48 px; l'eroe è alto una casella e mezza.
**Le righe 9 e 10 sono il terreno** (`#`, buchi `.` o lava `V`): chi sta in piedi a terra è nella riga 8.

| Car. | Significato | Regole |
|---|---|---|
| `.` `#` `C` | vuoto, terreno, cassa | |
| `=` | piattaforma | si attraversa dal basso |
| `P` `T` `k` | partenza, traguardo, checkpoint | uno ciascuno, col pavimento sotto; niente `k` contro i boss |
| `o` `c` `f` `h` | moneta, calice, 3 fiori, cuore | |
| `L` | libri | fanno male; pavimento sotto |
| `g` | pezzo di missione | uno nei livelli 1, 2 e 3 di ogni mondo; quale pezzo è si decide da solo |
| `N` | personaggio | solo nel livello 1; pavimento sotto e spazio sopra |
| `r` | cammina, fino a 4 caselle da casa | si gira davanti a buchi, muri, blocchi e libri |
| `b` | vola, fino a 3 caselle da casa | ondeggia di quasi una casella in su e in giù |
| `j` | salta (2 caselle in alto), fino a 2 caselle e mezza da casa | non cade nei buchi |
| `s` | sta fermo e spara raso terra a chi è entro 8 caselle | prima avvisa; un muro ferma i colpi |
| `q` | corazzato, cammina fino a 3 caselle | solo i fiori lo sconfiggono: mettine nei paraggi |
| `M` | blocco da spingere | si muove di una casella alla volta |
| `u` | pulsante | premuto finché ci sta sopra l'eroe o un blocco |
| `D` | porta | si apre quando sono premuti insieme **tutti** i pulsanti del livello, poi resta aperta |
| `V` | lava | costa una vita, come una caduta |
| `S` | molla | basta toccarla |
| `m` | piattaforma mobile, larga 2 caselle | parte da qui e va a destra fino a 4 caselle |
| `e` | piattaforma mobile, larga 2 caselle | parte da qui e sale fino a 3 caselle |
| `n` | nuvola | regge 1 s dal primo tocco, torna dopo 2 s |
| `x` `y` | arcobaleni alternati | 2,8 s accesi e 2 s spenti; a ogni cambio restano insieme 0,4 s. All'inizio c'è `x` |
| `l` | laser, una casella | 1,5 s spento e 0,9 s acceso, tutti insieme; in colonna formano una barriera |
| `1`-`4` | tubi, sempre a coppie | due caselle libere sopra; si entra con Giù stando sopra |
| `<` `>` | nastro trasportatore | terreno solido (di solito nelle righe 9 e 10): porta con sé eroe, nemici a terra e blocchi |
| `A` | cannone | pavimento sotto, cielo libero sopra e a destra; toccandolo si entra e dopo un attimo si parte |
| `I` | blocco scivoloso | spinto, scorre finché trova un ostacolo, un buco o qualcuno in mezzo |
| `a` | chiave | se ne possono portare più d'una; vale solo nel livello |
| `K` | serratura | casella solida; una chiave apre tutte le `K` attaccate fra loro |
| `i` | leva | pavimento sotto; ogni volta che la si tocca scambia `X` e `Y` |
| `X` `Y` | muri alternati | all'inizio `X` è chiuso e `Y` aperto; non si chiudono addosso a nessuno |
| `F` | cassa fragile | la rompono cannone, scatto e schianto; dietro, solo roba facoltativa |

Ogni mondo ha solo alcuni nemici (`src/data/worlds.js`): lo strumento avvisa se ne usi uno che non c'è.
Piattaforme mobili: la corsa si accorcia da sola davanti a un ostacolo. Reggono solo chi arriva da
sopra, come `=`, quindi non schiacciano mai.

## Misure dei salti

Misurate col gioco vero, in caselle, partendo di corsa e tenendo premuto il salto. Il **buco** è il
massimo consigliato: lascia margine a chi non è esperto.

| Modalità | Altezza | Buco in piano | Buco arrivando 2 caselle più su |
|---|---|---|---|
| Salto semplice | 3 | 4 | 3 |
| Doppio salto | 5 | 7 | 6 |
| Bassa gravità | 4 | 8 | 7 |
| Bassa gravità, doppio salto | 7 | 13 | 12 |
| Molla | 6 | 5 | 5 |
| Molla e doppio salto | 8 | 9 | 8 |
| Molla, bassa gravità | 6 | 9 | 8 |
| Molla in acqua | 5 | – | – |
| Cannone | 5 | da 9 a 11 caselle dal cannone, senza toccare niente | 9-10 |
| Cannone, bassa gravità | 5 | 15-16 | 13-14 |

In acqua ogni pressione è una bracciata: sale di 1 casella e mezza, si può ripetere quanto si vuole e si
affonda piano (3 caselle al secondo). Non ci sono buchi troppo larghi, quindi le difficoltà sono
passaggi stretti, nemici e strapiombi. Lascia passaggi alti almeno 3 caselle.

## Regole di progettazione

- **Una novità alla volta**: ogni meccanica compare la prima volta dove sbagliare non costa niente.
- Niente nemici che raggiungano `P` o `k`: chi sta fermo 30 secondi non deve essere colpito. Con `s`
  servono più di 8 caselle, oppure un muro in mezzo.
- Il checkpoint sta a circa metà e si attiva **superandone la colonna**, da qualunque altezza. Non metterlo
  dopo una porta che si può raggiungere solo in un altro modo.
- Il pezzo `g` premia chi esplora: visibile, ma fuori dalla strada più breve.
- Mai un punto da cui non si può né uscire né morire (pozzi, stanze chiuse): lo strumento li trova,
  tranne nei livelli di logica, dove devi controllarli tu.
- Con le piattaforme mobili lascia un posto sicuro dove aspettarle, da entrambi i lati.
- Dopo una fila di nuvole o arcobaleni serve terreno fermo per riprendere fiato.
- Almeno un gruppo di fiori ogni 40 colonne; un cuore nei livelli difficili, in un posto da guadagnare.
- Negli ultimi 5 posti prima di `T` niente sorprese.

### Blocchi, pulsanti e porte

- Un blocco scorre sempre di una casella intera e cade nei buchi, anche larghi una casella sola: li riempie
  e fa da gradino. Se finisce nel vuoto o nella lava torna al suo posto.
- Si ferma contro muri, porte chiuse, `=`, libri, molle, tubi, altri blocchi. Non se ne spingono due insieme.
- Per i blocchi il percorso delle piattaforme mobili, le nuvole e gli arcobaleni sono sempre pieni.
- Se l'eroe o un nemico è in mezzo, il blocco aspetta. Un nemico può quindi bloccare un rompicapo:
  tienilo lontano o dai fiori a sufficienza.
- Un blocco si può solo spingere, mai tirare: contro un muro è perso. Chi gioca tiene premuto **Giù** per un
  secondo e i blocchi tornano al loro posto; le porte già aperte restano aperte.
- Un livello ha un solo gruppo di porte: `D` si apre con tutti i `u`. Un `u` dietro la sua porta rende il
  livello impossibile.
- Una porta alta una casella si scavalca: per chiudere davvero, riempi di `D` la colonna fino in alto.

### Nastri, cannoni, chiavi e leve

- **Nastro**: va a circa un terzo della corsa. Controcorrente si cammina ma si salta più corto: togli una casella ai
  buchi. Un blocco sul nastro avanza da solo e controcorrente non si spinge.
- **Cannone**: atterra 10 caselle più a destra e passa 5 caselle più in alto. Fai una zona d'arrivo di almeno 5 caselle
  centrata lì. Tenendo sinistra si torna indietro, col doppio salto si allunga. Non mettere `A` davanti a `P` o `k`.
- **Blocco scivoloso**: si ferma prima di `#`, casse, altri blocchi, porte. Per fermarlo dove serve metti un ostacolo
  subito dopo, oppure un buco largo una casella. Passando su un pulsante lo preme per un attimo: per aprire una
  porta basta.
- **Chiavi**: servono almeno tante chiavi quanti gruppi di `K`. Se le serrature sono più d'una, controlla che non si
  possa restare bloccati usando la chiave su quella sbagliata.
- **Leva**: camminandoci sopra scatta una volta. Se è su un passaggio obbligato scatta anche al ritorno: a volte è
  l'enigma, altrimenti mettila su una piattaforma. Tutte le leve comandano gli stessi muri.
- Una colonna di `K`, `X` o `Y` va fatta alta quanto serve, come le porte.
- **Giù** per un secondo rimette a posto anche `I`, leve e chiavi non usate; le serrature aperte restano aperte.
- `F` va messa in colonne alte almeno 2 caselle (l'eroe è alto una casella e mezza). `g` e `a` non possono stare
  dietro `F`, e chi la rompe deve poter uscire: lo strumento controlla anche questo.

### Poteri

**Nessun livello deve richiedere un potere.** Lo strumento prova senza. I poteri servono a prendere scorciatoie e ad
aprire i segreti dietro `F`.

### Arene dei boss

20-30 colonne, terreno piano sotto il boss (si muove finché trova pavimento e nessun muro alla sua
altezza), almeno due `f` e qualche piattaforma `=` a 2 o 3 caselle da terra. Il traguardo compare solo dopo la vittoria.
Lascia almeno 10 caselle fra `P` e `B`. I movimenti sono in `src/core/bossPatterns.js`, i colpi necessari in `worlds.js`.

## Lo strumento

`node tools/prova-livello.js <id>` risponde con righe `OK` o `NO`:

- **mappa valida**: caratteri, righe, oggetti obbligatori, pavimento sotto chi ne ha bisogno;
- **partenza e checkpoint al sicuro**: prova a stare fermo per 30 secondi;
- **traguardo, pezzo e oggetti raggiungibili**, **nessun punto senza uscita**: esplora il livello senza nemici;
- **percorso trovato**: attraversa il livello con i nemici senza perdere vite;
- per i boss, **un giocatore automatico semplice** deve vincere con 3 vite, in tutte e sei le partite.

La ricerca muove l'eroe a scatti di 8 passi: se trova un percorso, esiste davvero; se non lo trova quasi
sempre è un passaggio troppo stretto anche per una persona. Con moltissime piattaforme a tempo può fermarsi
prima (lo scrive): accorcia o semplifica il livello.

## Livelli di logica: la soluzione registrata

Con `puzzle: true` serve anche `tests/solutions/<id>.txt`, che i test rigiocano. Non va scritta a mano:
indica le tappe nell'ordine in cui si risolve e lo strumento trova i movimenti e salva il file.

```bash
node tools/prova-livello.js stanza-dei-pesi --tappe "M2@48 M1@45 D T"
```

| Tappa | Significato |
|---|---|
| `M2@48` | il secondo blocco fermo alla colonna 48 |
| `M2@48,9` | come sopra, e alla riga 9 (per esempio dentro un buco) |
| `E@30,8` | l'eroe in piedi con i piedi nella casella di colonna 30, riga 8 |
| `D` | la porta aperta |
| `a` | un'altra chiave presa |
| `K` | un'altra serratura aperta |
| `i` | la leva azionata una volta |
| `T` | il traguardo |

I blocchi, normali e scivolosi, si contano da `M1` leggendo la mappa riga per riga, dall'alto; lo strumento
li elenca con la posizione. In ogni tappa si muove solo il blocco indicato. Se una tappa non riesce, aggiungine una intermedia
con `E@`. Ogni volta che cambi la mappa, registra di nuovo.

Gli oggetti si cercano a partire dalle posizioni dei blocchi in cui la soluzione si ferma: se il pezzo
richiede una disposizione particolare, passaci con una tappa.

Il file contiene mosse come `R40 RJ25 .10 D61`: direzione (`R` destra, `L` sinistra, `D` giù, `.` nessuna),
`J` se preme il salto o `j` se lo tiene soltanto, `T` se lancia un fiore, e il numero di passi (60 al secondo).

## Quanto durano i test

Ogni livello ha un file di una riga in `tests/livelli/mondo-NN/`, così Node li prova in parallelo: per un livello nuovo
aggiungilo (se manca, un test lo segnala). Un livello normale richiede 3-15 secondi,
uno grande e pieno di meccaniche a tempo fino a 30, uno di logica 1-10. L'insieme deve restare sotto i 2 minuti.

Un livello sbagliato richiede più tempo di uno sano: prima di segnalare un problema la ricerca riprova distinguendo
anche la velocità dell'eroe, per non confondere un passaggio che richiede la rincorsa con uno impossibile.
