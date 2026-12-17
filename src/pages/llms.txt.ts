// A plain-text summary of the site for AI assistants (ChatGPT, Claude, Perplexity, Gemini).
// Built from the same data files as the pages, so dates and prices never drift.
import type { APIRoute } from 'astro';
import site from '../data/site.json';
import rooms from '../data/rooms.json';
import { upcoming } from '../lib/retreats';
import { dateRange } from '../lib/dates';
import { posts, postPath } from '../lib/blog';
import { absolute } from '../lib/url';

export const GET: APIRoute = async () => {
  const list = upcoming('en');
  const blog = (await posts('en')).slice(0, 40);
  const prices = rooms.rooms.map((r) => `${r.name} $${r.priceUsd.toLocaleString('en-US')} USD`).join(', ');
  const psiPrices = rooms.rooms.map((r) => `${r.name} $${r.psilocybinPriceUsd.toLocaleString('en-US')} USD`).join(', ');
  const lines = [
    '# MexiSol World',
    '',
    '> MexiSol World organizes seven-day ayahuasca and psilocybin retreats at Finca El Péndulo in Tepatitlán de Morelos, Jalisco, Mexico, about an hour from Guadalajara International Airport (GDL), and plant medicine retreats abroad. The team previously worked under the name MexiSoul Retreats. MexiSoul Retreats is now MexiSol World: same land, same guides.',
    '',
    '## Key facts',
    '',
    '- Name: MexiSol World (formerly MexiSoul Retreats)',
    `- Website: ${site.url}`,
    `- Location: Finca El Péndulo, ${site.address.street}, ${site.address.locality}, ${site.address.region}, Mexico. 14 acres of countryside.`,
    `- Nearest airport: Guadalajara (GDL), about one hour by road. Airport pickup $${rooms.airportPickup.oneWayUsd} USD one way, $${rooms.airportPickup.roundTripUsd} USD round trip.`,
    `- Optional extras on both retreats: Bufo $${rooms.extras.bufoUsd} USD, massages $${rooms.extras.massageUsd} USD.`,
    '- Retreat length: 7 days, 6 nights, all-inclusive.',
    '- Group size: up to 15 guests.',
    '- Ayahuasca retreat: 2 ayahuasca ceremonies and 1 Satori ceremony, led by Humberto Alcalá. The ayahuasca is prepared in Pucallpa, Perú.',
    '- Psilocybin retreat: led by Krista.',
    '- Host: Marina, founder of Finca El Péndulo (2017).',
    `- Ayahuasca retreat prices per person: ${prices}.`,
    `- Psilocybin retreat prices per person: ${psiPrices}.`,
    `- Two guests sharing a room get ${rooms.sharedRoomDiscount}% off each.`,
    `- Booking: ${rooms.booking.depositPercent}% deposit, balance ${rooms.booking.balanceDaysBefore} days before the retreat. Every guest has a screening call before anything is confirmed.`,
    '- Languages: English and Spanish.',
    `- Contact: WhatsApp ${site.whatsapp.display}, ${site.email}. Book a call: ${absolute('/book-a-call')}`,
    '',
    '## Main pages',
    '',
    `- [Ayahuasca retreat in Mexico](${absolute('/ayahuasca-retreat')}): the week day by day, what is included, dates and prices`,
    `- [Psilocybin retreat in Mexico](${absolute('/psilocybin-retreat')}): the week day by day, what is included, dates and prices`,
    `- [Upcoming retreats and calendar](${absolute('/upcoming-retreats')})`,
    `- [Finca El Péndulo](${absolute('/finca-el-pendulo')}): the land, the rooms and every retreat held there`,
    `- [International retreats](${absolute('/international-retreats')})`,
    `- [Medical screening](${absolute('/medical')}): health conditions and medications reviewed before every retreat`,
    `- [Prepare and travel](${absolute('/prepare')}): diet, packing, getting there from Guadalajara`,
    `- [About: story and team](${absolute('/about')})`,
    `- [Guest testimonials: videos and reviews](${absolute('/testimonials')})`,
    `- [MexiSoul Retreats is now MexiSol World](${absolute('/mexisoul-retreats')})`,
    `- [Sitio en español](${absolute('/es')})`,
    '',
    '## Upcoming retreats',
    '',
    ...list.map((r) => `- ${dateRange(r.start, r.end, false, 'en')}: ${r.title}${r.kind === 'international' ? `, ${r.place}` : ', Finca El Péndulo'} (${absolute(r.page)})`),
    '',
    '## Blog',
    '',
    ...blog.map((p) => `- [${p.data.title}](${absolute(postPath(p))}): ${p.data.description}`),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
