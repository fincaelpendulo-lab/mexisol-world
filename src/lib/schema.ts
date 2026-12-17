// JSON-LD builders. Every value comes from src/data; nothing is invented here.
import site from '../data/site.json';
import rooms from '../data/rooms.json';
import { absolute } from './url';

export const fincaPlace = {
  '@type': 'LodgingBusiness',
  '@id': `${site.url}/finca-el-pendulo#place`,
  name: 'Finca El Péndulo',
  url: absolute('/finca-el-pendulo'),
  telephone: site.whatsapp.display.replace(/\s/g, ''),
  email: site.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.address.street,
    postalCode: site.address.postalCode,
    addressLocality: site.address.locality,
    addressRegion: site.address.region,
    addressCountry: site.address.country,
  },
  ...(site.geo.latitude != null && site.geo.longitude != null
    ? { geo: { '@type': 'GeoCoordinates', latitude: site.geo.latitude, longitude: site.geo.longitude } }
    : {}),
  priceRange: `$${Math.min(...rooms.rooms.flatMap((r) => [r.priceUsd, r.psilocybinPriceUsd]))}-$${Math.max(...rooms.rooms.flatMap((r) => [r.priceUsd, r.psilocybinPriceUsd]))} USD`,
};

interface EventInput {
  name: string;
  start: string;
  end: string;
  description: string;
  url: string;
  location: Record<string, unknown>;
  prices?: { name: string; priceUsd: number }[];
  bookingUrl?: string;
}

export function event(e: EventInput) {
  const offerUrl = e.bookingUrl || absolute('/#register');
  return {
    '@type': 'Event',
    name: e.name,
    startDate: e.start,
    endDate: e.end,
    description: e.description,
    url: e.url,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: e.location,
    organizer: { '@id': `${site.url}/#organization` },
    image: [`${site.url}/og/home.jpg`],
    ...(e.prices?.length
      ? {
          offers: e.prices.map((p) => ({
            '@type': 'Offer',
            name: p.name,
            price: p.priceUsd,
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
            url: offerUrl,
          })),
        }
      : {}),
  };
}

export const fincaLocation = { '@id': `${site.url}/finca-el-pendulo#place` };
export function placeIn(name: string, country: string) {
  return { '@type': 'Place', name, address: { '@type': 'PostalAddress', addressLocality: name.split(',')[0], addressCountry: country } };
}

export function faqPage(items: { q: string; a: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  };
}

/** The organisation behind the site. "MexiSoul Retreats" is the name the team worked under before. */
export const FORMER_NAME = 'MexiSoul Retreats';
export const listings = {
  retreatGuru: 'https://retreat.guru/centers/1747-1/mexisoul-retreats',
  bookRetreats: 'https://bookretreats.com/organizers/o/ruger',
};
export const organization = {
  '@type': 'Organization',
  '@id': `${site.url}/#organization`,
  name: site.name,
  alternateName: ['MexiSol', FORMER_NAME],
  description:
    'MexiSol World organizes seven-day ayahuasca and psilocybin retreats at Finca El Péndulo in Tepatitlán de Morelos, Jalisco, Mexico, and plant medicine retreats abroad. The team previously worked as MexiSoul Retreats.',
  url: `${site.url}/`,
  logo: `${site.url}/icons/icon-512.png`,
  image: `${site.url}/og/home.jpg`,
  email: site.email,
  telephone: site.whatsapp.display.replace(/\s/g, ''),
  address: fincaPlace.address,
  location: { '@id': `${site.url}/finca-el-pendulo#place` },
  areaServed: ['Mexico', 'United States', 'Canada', 'Europe'],
  knowsAbout: ['Ayahuasca retreats', 'Psilocybin retreats', 'Plant medicine ceremonies', 'Integration', 'Kambo', 'Temazcal'],
  knowsLanguage: ['en', 'es'],
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'reservations',
    telephone: site.whatsapp.display.replace(/\s/g, ''),
    email: site.email,
    availableLanguage: ['English', 'Spanish'],
    url: absolute('/book-a-call'),
  },
  sameAs: [site.instagram, site.youtube.channel, listings.retreatGuru],
};

const people = {
  humberto: { name: 'Humberto Alcalá', jobTitle: 'Shaman, ayahuasca ceremonies', description: 'Born in Tepatitlán, Jalisco. Trained in Perú, near Pucallpa, through long master plant dietas. Leads the ayahuasca ceremonies of MexiSol World.', image: 'humberto' },
  krista: { name: 'Krista', jobTitle: 'Medicine woman, psilocybin ceremonies', description: 'Born in Mexico City. Learned to work with mushrooms in Oaxaca. Leads the psilocybin ceremonies of MexiSol World.', image: 'krista' },
  marina: { name: 'Marina', jobTitle: 'Founder of Finca El Péndulo', description: 'Founded Finca El Péndulo in 2017 and hosts every MexiSol World retreat held there.', image: 'marina' },
} as const;
export type PersonKey = keyof typeof people;
export function person(key: PersonKey) {
  const p = people[key];
  return {
    '@type': 'Person',
    '@id': `${site.url}/about#${key}`,
    name: p.name,
    jobTitle: p.jobTitle,
    description: p.description,
    url: absolute('/about') + '#team',
    worksFor: { '@id': `${site.url}/#organization` },
  };
}
