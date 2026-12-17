// Room prices per person, by retreat. Ayahuasca (and anything without its own list) uses priceUsd;
// the psilocybin retreat has its own prices in src/data/rooms.json (psilocybinPriceUsd).
import rooms from '../data/rooms.json';

export interface RoomPrice { id: string; name: string; priceUsd: number; }

export function roomPrices(medicine?: string): RoomPrice[] {
  return rooms.rooms.map((r) => ({ id: r.id, name: r.name, priceUsd: medicine === 'psilocybin' ? r.psilocybinPriceUsd : r.priceUsd }));
}
const all = rooms.rooms.flatMap((r) => [r.priceUsd, r.psilocybinPriceUsd]);
/** The lowest and highest price of any seven-day retreat at the Finca. */
export const lowestPrice = Math.min(...all);
export const highestPrice = Math.max(...all);
