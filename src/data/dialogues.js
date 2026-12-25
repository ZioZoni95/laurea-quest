// Battute dei personaggi nel villaggio, una voce per ciascuno.
//
// greeting: saluto, se mancano ancora pezzi; missing: introduce l'elenco dei pezzi che mancano;
// ready: i pezzi ci sono tutti, prima dell'animazione; thanks: a missione completata;
// after: ogni volta che si torna a trovarli.
// Le richieste brevi, dette nei livelli, sono in quests.js.

export const DIALOGUES = {
  pina: {
    greeting: 'Ah, sei tu! Piano con quelle scarpe: ho appena passato lo straccio.',
    missing: 'La campanella è ancora incompleta. Ho guardato anche nel secchio, ma manca…',
    ready: 'Un momento! Quello che ti spunta dallo zaino è il batacchio? Dai qua!',
    thanks: 'DRIIIN! Senti che musica! Da oggi le lezioni finiscono in orario. O anche cinque minuti prima.',
    after: 'La suono ogni volta che un professore dice «ancora un’ultima cosa». Funziona benissimo.',
  },
  ettore: {
    greeting: 'Buuu! …Scusa, è l’abitudine. Ti ho fatto paura? No? Peccato.',
    missing: 'Sto ancora al buio, e al buio ci sono i fantasmi! Mi manca…',
    ready: 'Vedo un lumicino… Non sarà mica la mia lanterna? Presto, che tremo tutto!',
    thanks: 'Luce! Finalmente vedo dove metto i piedi. Cioè, li vedrei, se li avessi.',
    after: 'Adesso dormo con la lanterna accesa. Non dirlo agli altri spettri, ho una reputazione.',
  },
  brace: {
    greeting: 'Ehi, guarda chi passa dalla fucina! Non toccare niente: scotta tutto, me compreso.',
    missing: 'Per ora batto il ferro con una padella. Non è la stessa cosa. Mi manca…',
    ready: 'Questo peso, questo suono… È il mio martello! Fammi spazio sull’incudine!',
    thanks: 'CLANG! Bello saldo, meglio di prima. Il drago può venire a lamentarsi quando vuole.',
    after: 'Ho riparato mezzo villaggio e una padella. Alla padella ho chiesto scusa.',
  },
  celeste: {
    greeting: 'Qui torre di controllo: atterraggio perfetto, complimenti!',
    missing: 'Aereo ancora fermo in pista. Pezzi non ricevuti:',
    ready: 'Radar impazzito: tre pezzi d’elica in avvicinamento! Autorizzo la consegna!',
    thanks: 'Contatto! Gira che è una meraviglia. Allacciate le cinture, si vola!',
    after: 'Ieri ho fatto il giro della morte. Oggi ho fatto il giro della spesa. Bellissimi entrambi.',
  },
  gino: {
    greeting: 'Ohi, chi si vede! Scusa se non mi alzo: trent’anni di miniera nella schiena.',
    missing: 'Senza piccone scavo col cucchiaino. Ci vorrà un po’. Mi serve ancora…',
    ready: 'Aspetta che mi pulisco gli occhiali… Per tutte le gemme, è il mio piccone!',
    thanks: 'Guarda come luccica! Il primo diamante che trovo lo chiamo come te.',
    after: 'Stamattina ho trovato una patata. Però una patata bellissima, eh.',
  },
  iride: {
    greeting: 'Oh, che bel colore hai oggi! Direi… entusiasmo con un velo di stanchezza.',
    missing: 'Dipingo in bianco e nero da settimane: è molto artistico e molto triste. Mi manca…',
    ready: 'Il rosso! Il blu! Il pennello! Non dire niente, sto per commuovermi.',
    thanks: 'Ecco l’arcobaleno, con una tinta nuova: l’ho chiamata «grazie». Sta fra il giallo e il sole.',
    after: 'Sto dipingendo il tuo ritratto. Non muoverti… No, così sembri un cavolfiore. Muoviti pure.',
  },
  tubo: {
    greeting: 'Occhio, lì perde. Anche lì. E lì… quello invece è il mio pranzo.',
    missing: 'Stringo i bulloni a mano, guarda che calli! Mi manca ancora…',
    ready: 'Ganascia, asta, anello: è lei, la mia chiave inglese! Reggi un attimo il secchio!',
    thanks: 'Una stretta qui, una lì… Silenzio. Lo senti? Niente più plic. Che pace.',
    after: 'Ora che non perde più niente mi annoio. Hai mica un rubinetto da farmi vedere?',
  },
  marina: {
    greeting: 'Blub! Scusa, tolgo il casco. Ecco. Dicevo: ciao!',
    missing: 'Chiamo la superficie e mi risponde un tonno. Per la conchiglia manca…',
    ready: 'Accosta l’orecchio: la perla canta già! Hai trovato tutto, vero?',
    thanks: 'Pronto, superficie? Vi sento! C’è mia mamma. Chiede se mangio abbastanza.',
    after: 'Il tonno mi chiama ancora, ogni tanto. In fondo è simpatico.',
  },
  amina: {
    greeting: 'Alt! Ah, no, è solo un gradino. Con le trappole non si sa mai.',
    missing: 'Il mio taccuino dice: «scettro, un pezzo alla volta». Da ritrovare:',
    ready: 'Combaciano! Tremila anni di storia, e io non rovescio niente. Promesso. Forse.',
    thanks: 'Intero! Lo rimetto al suo posto e questa volta lo guardo soltanto. Da lontano.',
    after: 'Il faraone mi ha scritto un biglietto: «Grazie. Però non toccare più nulla».',
  },
  zoe: {
    greeting: 'Assaggia questo! E questo! Allora, più zucchero o più zucchero?',
    missing: 'Una torta di laurea a fette sparse non si può servire. Mi manca…',
    ready: 'Sento profumo di pan di Spagna! Non ne avrai mica assaggiato un pezzetto?',
    thanks: 'Un giro di crema, una ciliegina… Ecco la torta più bella di tutti i mondi!',
    after: 'Ne ho lasciata una fetta per te. Era grande. Ora è media. Sbrigati.',
  },
  stella: {
    greeting: 'Un piccolo passo per te, un grande ciao per me!',
    missing: 'Conto alla rovescia sospeso a meno tre: tre come i pezzi del razzo. Manca…',
    ready: 'Ogiva, serbatoio, motore: tutti i sistemi verdi! Accendo?',
    thanks: 'Tre, due, uno… No, aspetta: mi fermo ancora a cena, poi parto!',
    after: 'Il razzo è pronto da giorni. Ma qui si mangia così bene che rimando sempre.',
  },
  lina: {
    greeting: 'Shhh, i soldatini fanno il riposino. Vieni, ma in punta di piedi!',
    missing: 'Il mio primo carillon… lo costruii a sei anni, con la colla dappertutto. Manca…',
    ready: 'La ballerina! La manovella! Che emozione: gira tu, a me tremano le mani.',
    thanks: 'Senti? È la ninna nanna della nonna. Stona un pochino, proprio come lei.',
    after: 'Tutti i giocattoli ballano intorno al carillon. Anche il carro armato, a modo suo.',
  },
  oreste: {
    greeting: 'Sei in ritardo! O in anticipo. Senza pendolo non saprei proprio dirlo.',
    missing: 'Qui è lunedì mattina da tre settimane, ti rendi conto? Mi manca…',
    ready: 'Quadrante, lancette, peso… Alla buon’ora! Anzi: alla buonissima ora!',
    thanks: 'Tic… tac… È martedì! Capisci? Finalmente è MARTEDÌ!',
    after: 'Ho regolato il pendolo cinque minuti indietro. Così arriviamo tutti puntuali.',
  },
  nina: {
    greeting: 'Oplà! Ti saluto da quassù, se scendo perdo l’equilibrio.',
    missing: 'Lo spettacolo inizia fra poco e il cilindro non si trova. Signore e signori, manca…',
    ready: 'Rullo di tamburi! Che cosa si muove lì dentro? Ma è il coniglio!',
    thanks: 'Et voilà! Il cilindro è tornato e il coniglio saluta. Un applauso a chi lo ha trovato!',
    after: 'Il coniglio adesso ha un numero tutto suo. Prende più applausi di me.',
  },
  ada: {
    greeting: 'Capitolo primo: qualcuno bussò alla porta. Eri tu. Che inizio promettente!',
    missing: 'Un romanzo senza capitoli è solo una bella copertina. Le pagine perdute sono…',
    ready: 'Inizio, svolta, finale… Li hai trovati tutti! Non dirmi come finisce, ti prego.',
    thanks: 'Allora era il maggiordomo! Che colpo di scena. E l’ho scritto io!',
    after: 'Sto scrivendo il seguito: c’è un eroe che salta sulla testa dei ricci. Ti ricorda qualcuno?',
  },
  bit: {
    greeting: 'Bip. Riconoscimento in corso… Amicizia al 98 per cento. Il resto è curiosità.',
    missing: 'Memoria insufficiente. Ricordo solo una ricetta e metà di una canzone. Componenti assenti:',
    ready: 'Rilevati tre componenti compatibili. Ventola del cuore al massimo. Procedere?',
    thanks: 'Ricordi ripristinati! Ricordo tutto: il primo giorno, il primo bip… e adesso anche te.',
    after: 'Ho salvato la giornata di oggi in tre copie. Cartella: «Cose belle».',
  },
};

/** Battute del personaggio: { greeting, missing, ready, thanks, after }. */
export function dialogueOf(npcId) {
  return DIALOGUES[npcId];
}
