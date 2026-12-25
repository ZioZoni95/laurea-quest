// Missioni secondarie: ogni personaggio cerca un oggetto rotto in tre pezzi.
//
// I primi tre livelli di ogni mondo nascondono un pezzo ciascuno (carattere g). I pezzi di una missione
// stanno in tre mondi diversi, contando in cerchio da quello del personaggio: livello 2 del suo
// mondo, livello 3 del mondo dopo, livello 1 di quello ancora dopo. Gli ultimi due personaggi
// rimandano quindi ai primi mondi, che si rigiocano dalla mappa.

import { WORLDS } from './worlds.js';

export const PIECES_PER_QUEST = 3;
export const QUEST_REWARD_SCORE = 1000;

const OBJECTS = [
  { id: 'campanella', name: 'La campanella', pieces: ['Manico', 'Campana', 'Batacchio'], request: 'Senza campanella le lezioni non finiscono mai! Mi trovi i tre pezzi?' },
  { id: 'lanterna', name: 'La lanterna', pieces: ['Gancio', 'Vetro', 'Fiammella'], request: 'Sono un fantasma e ho paura del buio. Mi ritrovi la lanterna?' },
  { id: 'martello', name: 'Il martello', pieces: ['Testa', 'Manico', 'Impugnatura'], request: 'Il drago mi ha spezzato il martello e ha sparso i pezzi. Mi aiuti?' },
  { id: 'elica', name: 'L’elica', pieces: ['Pala alta', 'Mozzo', 'Pala bassa'], request: 'Il mio aereo ha perso l’elica fra le nuvole. La cerchi per me?' },
  { id: 'piccone', name: 'Il piccone', pieces: ['Punta', 'Manico', 'Puntale'], request: 'La talpa mi ha rotto il piccone! Senza, niente gemme.' },
  { id: 'tavolozza', name: 'La tavolozza', pieces: ['Colori caldi', 'Colori freddi', 'Pennello'], request: 'L’arcobaleno sta sbiadendo: mi serve la mia tavolozza!' },
  { id: 'chiave', name: 'La chiave inglese', pieces: ['Ganascia', 'Asta', 'Anello'], request: 'Qui perde tutto! Trovami la chiave inglese, un pezzo alla volta.' },
  { id: 'conchiglia', name: 'La conchiglia parlante', pieces: ['Spirale', 'Guscio', 'Perla'], request: 'Con la conchiglia parlavo con la superficie. Si è rotta: la ricomponi?' },
  { id: 'scettro', name: 'Lo scettro', pieces: ['Gemma', 'Asta', 'Puntale'], request: 'Lo scettro del faraone era intero, prima che lo toccassi io. Mi aiuti?' },
  { id: 'torta', name: 'La torta di laurea', pieces: ['Decorazione', 'Crema', 'Pan di Spagna'], request: 'La torta di laurea è sparita a fette! Me la ritrovi?' },
  { id: 'razzo', name: 'Il razzo', pieces: ['Ogiva', 'Serbatoio', 'Motore'], request: 'Per tornare a casa mi serve il razzo. È sparso in tre mondi!' },
  { id: 'carillon', name: 'Il carillon', pieces: ['Ballerina', 'Scatola', 'Manovella'], request: 'Il mio primo carillon è finito in tre pacchi diversi. Lo ritrovi?' },
  { id: 'pendolo', name: 'Il grande pendolo', pieces: ['Quadrante', 'Lancette', 'Peso'], request: 'Senza il grande pendolo qui è sempre lunedì mattina. Aiuto!' },
  { id: 'cilindro', name: 'Il cilindro magico', pieces: ['Tesa', 'Nastro', 'Coniglio'], request: 'Il cilindro magico si è fatto sparire da solo. Lo cerchi tu?' },
  { id: 'romanzo', name: 'Il romanzo perduto', pieces: ['Inizio', 'Svolta', 'Finale'], request: 'Il mio romanzo ha perso i capitoli. Il finale non lo ricordo nemmeno io!' },
  { id: 'nucleo', name: 'Il nucleo di memoria', pieces: ['Processore', 'Memoria', 'Batteria'], request: 'Errore: ricordi non trovati. Recupera il mio nucleo, per favore.' },
];

export const QUESTS = OBJECTS.map((object, index) => ({
  ...object,
  world: WORLDS[index].number,
  npcId: WORLDS[index].npc.id,
}));

/** Pezzo nascosto in un livello: { id, questId, number }, con number da 1 a 3; null dal quarto livello in poi e nei boss. */
export function pieceForLevel(worldNumber, stage) {
  const numberByStage = { 2: 1, 3: 2, 1: 3 };
  const number = numberByStage[stage];
  if (number === undefined) return null;
  const questIndex = (worldNumber - number + WORLDS.length) % WORLDS.length;
  const questId = QUESTS[questIndex].id;
  return { id: `${questId}-${number}`, questId, number };
}

/** Mondo e livello in cui è nascosto un pezzo: { world, stage }. */
export function placeOfPiece(pieceId) {
  const [questId, number] = pieceId.split('-');
  const questIndex = QUESTS.findIndex(({ id }) => id === questId);
  const stageByNumber = { 1: 2, 2: 3, 3: 1 };
  const world = WORLDS[(questIndex + Number(number) - 1) % WORLDS.length].number;
  return { world, stage: stageByNumber[number] };
}

export function pieceIdsOf(questId) {
  return Array.from({ length: PIECES_PER_QUEST }, (_, index) => `${questId}-${index + 1}`);
}

export function isQuestComplete(questId, collectedPieces) {
  return pieceIdsOf(questId).every((id) => collectedPieces.has(id));
}
