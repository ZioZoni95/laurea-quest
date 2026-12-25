# Laurea Quest – Requisiti

## Obiettivo
Platform 2D in pixel art, in italiano, giocabile nel browser da PC, telefono e tablet.
Due eroi (uno con gli occhiali, uno con i capelli ricci) attraversano il percorso
universitario fino al brindisi di laurea. Stile e soggetti: `materiale-originale/`.

## Requisiti funzionali
| ID | Requisito | Verifica |
|----|-----------|----------|
| RF01 | Menu: Gioca, Classifica, Obiettivi, Opzioni, Come si gioca | Tutte le voci si raggiungono con tastiera, controller, mouse e tocco |
| RF02 | Scelta fra due eroi, differenza solo estetica | L'eroe scelto appare in partita |
| RF03 | Si parte con 3 vite, massimo 5 | Test automatico |
| RF04 | Un colpo o una caduta toglie una vita; a 0 la partita finisce | Test automatico |
| RF05 | Vite recuperabili: cuori nei livelli e una vita ogni 30 monete | Test automatico |
| RF06 | 6 livelli con ambienti e difficoltà crescenti | Test: ogni livello è completabile |
| RF07 | Azioni: muoversi, saltare, lanciare fiori; doppio salto dal livello 2 | Test automatico |
| RF08 | Dopo ogni livello si sceglie 1 potenziamento fra 3 carte | Il potenziamento vale nel livello successivo |
| RF09 | Punteggio e classifica dei 10 migliori con nome del giocatore | Resta dopo la chiusura del browser |
| RF10 | Obiettivi (achievement) con notifica durante il gioco | Restano dopo la chiusura del browser |
| RF11 | Tastiera e controller USB, anche non originale | Schermata per riassegnare i tasti del controller |
| RF12 | Comandi a schermo su telefono e tablet, in orizzontale | In verticale compare l'invito a ruotare |
| RF13 | Pausa, anche automatica se si cambia scheda o si scollega il controller | Prova manuale |
| RF14 | Musica ed effetti, regolabili separatamente | Prova manuale |

## Requisiti non funzionali
- **RNF01** Testi in italiano, raccolti dove si usano, con accenti corretti.
- **RNF02** 60 fps su PC e telefoni recenti; la fisica non dipende dal refresh dello schermo.
- **RNF03** Nessuna dipendenza esterna e nessuna compilazione: JavaScript standard.
- **RNF04** Nessun dato inviato in rete: classifica e obiettivi stanno sul dispositivo.
- **RNF05** Regole di gioco verificabili con `npm test`, senza browser.

## Fuori dalla prima versione
Due giocatori insieme, classifica condivisa fra dispositivi, pubblicazione su internet,
app negli store.

---

# Versione 2 – I mondi

Dove contraddice la versione 1 (per esempio i 6 livelli di RF06), vale questa parte.

| ID | Requisito | Verifica |
|----|-----------|----------|
| RF20 | 12 mondi: università, spettrale, lava, nuvole, miniere, arcobaleni, tubi, abisso, deserto, dolciumi, spazio, ciber | Ogni mondo ha grafica, nemici e musica propri |
| RF21 | Ogni mondo ha da 3 a 5 livelli più un boss: 1-1, 2-1, 3-1, boss, 1-2, 2-2, 3-2, boss… (livello-mondo) | Test: 56 tappe (44 livelli e 12 boss) nell'ordine giusto, tutte completabili |
| RF22 | Livelli di logica con blocchi da spostare, pulsanti e porte: almeno uno per mondo dal 2 in poi | Test: soluzione registrata per ogni rompicapo |
| RF23 | Un rompicapo non blocca mai la partita | Tenendo premuto Giù per un secondo i blocchi tornano a posto |
| RF24 | Un personaggio per mondo affida una missione: ritrovare 3 pezzi sparsi in altri livelli e mondi | Test: 36 pezzi, uno in ognuno dei primi 3 livelli di ogni mondo, tutti raggiungibili |
| RF25 | Pezzi e missioni completate si vedono nel menu iniziale e nella schermata Missioni | Restano dopo la chiusura del browser |
| RF26 | Mappa dei mondi: si rigiocano le tappe già raggiunte | Prova nel browser |
| RF27 | Si esce quando si vuole e si riprende dal punto esatto, anche a metà livello | Resta dopo la chiusura del browser |
| RF28 | Completate le 12 missioni si apre il livello bonus "Aperitivo in terrazza" | Test automatico |
| RF29 | Classifica, obiettivi, volumi e controller della versione 1 restano validi | Test sui salvataggi |
| RF30 | Ogni persona crea la propria partita col suo nome (fino a 6); progressi, missioni e obiettivi sono separati | Test sui salvataggi |
| RF31 | Il nome si chiede solo alla creazione: la classifica si aggiorna da sola col punteggio migliore di ogni partita | Test sui salvataggi |
| RF32 | Una partita si può eliminare, con conferma | Prova nel browser |

---

# Versione 3 – Villaggio, poteri e prove a tempo

Sostituisce i numeri della versione 2: **16 mondi, 59 livelli, 16 boss (75 tappe), 48 pezzi, 16 missioni.**

| ID | Requisito | Verifica |
|----|-----------|----------|
| RF40 | Quattro mondi nuovi: giocattoli, orologi, circo, biblioteca; il ciber-ateneo resta l'ultimo | Tutte le tappe completabili |
| RF41 | Nuovi enigmi: nastri trasportatori, cannoni, blocchi scivolosi, chiavi e serrature, leve con muri alternati | Test per ogni meccanica, soluzioni registrate |
| RF42 | Poteri permanenti, sbloccati battendo certi boss | Test; nessun livello li richiede per essere finito |
| RF43 | Nuovi potenziamenti fra le carte | Test |
| RF44 | Prova a tempo per ogni mondo, sbloccata finendolo, con medaglie e record | Test su sblocco, tempi e medaglie |
| RF45 | Villaggio esplorabile dove si parla con i personaggi delle missioni | Prova nel browser |
| RF46 | Il personaggio dice quali pezzi mancano e dove cercarli; se ci sono tutti l'oggetto si ricompone con un'animazione e la missione si chiude | Test e prova nel browser |
| RF47 | Le partite già salvate continuano a funzionare | Test di migrazione |
