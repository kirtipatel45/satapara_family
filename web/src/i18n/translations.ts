import type { Lang } from '../types';

export const translations = {
  brand: { en: 'SATAPARA PARIVAR', gu: 'સાતાપરા પરિવાર' },
  subtitle: { en: 'Kadva Patidar Digital Family Network', gu: 'કડવા પાટીદાર ડિજિટલ પરિવાર નેટવર્ક' },
  tagline: { en: 'One Family, One Identity, One Network', gu: 'એક પરિવાર, એક ઓળખ, એક નેટવર્ક' },
  nav: {
    home: { en: 'Home', gu: 'મુખપૃષ્ઠ' },
    about: { en: 'About', gu: 'પરિચય' },
    villages: { en: 'Villages', gu: 'ગામો' },
    families: { en: 'Families', gu: 'પરિવાર' },
    tree: { en: 'Family Tree', gu: 'વંશવૃક્ષ' },
    matrimonial: { en: 'Matrimonial', gu: 'લગ્ન વિષયક' },
    education: { en: 'Education', gu: 'શિક્ષણ' },
    business: { en: 'Business', gu: 'વ્યવસાય' },
    blood: { en: 'Blood Donors', gu: 'રક્તદાતા' },
    news: { en: 'News', gu: 'સમાચાર' },
    events: { en: 'Events', gu: 'કાર્યક્રમો' },
    gallery: { en: 'Gallery', gu: 'ગેલેરી' },
    contact: { en: 'Contact', gu: 'સંપર્ક' },
    login: { en: 'Login', gu: 'લોગિન' },
    register: { en: 'Register Family', gu: 'નોંધણી' },
    myFamily: { en: 'My Family', gu: 'મારો પરિવાર' },
    logout: { en: 'Logout', gu: 'લોગઆઉટ' },
    more: { en: 'Community', gu: 'સમાજ' },
  },
  home: {
    badge: { en: 'Jay Maa Umiya • Digital Heritage', gu: 'જય મા ઉમિયા • ડિજિટલ વારસો' },
    heroTitle: {
      en: 'Connecting Every Satapara Family Across Generations',
      gu: 'પેઢીઓથી જોડાયેલા દરેક સાતાપરા પરિવારનું ડિજિટલ સંગમ',
    },
    heroDesc: {
      en: 'A trusted, bilingual digital home for our Kadva Patidar community — uniting family directories, interactive family trees, matrimonial biodatas, blood donors, education, and businesses.',
      gu: 'આપણા કડવા પાટીદાર સમાજ માટે વિશ્વસનીય ડિજિટલ મંચ — જ્યાં પરિવાર યાદી, વંશવૃક્ષ, વૈવાહિક પરિચય, રક્તદાતાઓ, શિક્ષણ અને વ્યવસાય એક જ સ્થળે ઉપલબ્ધ છે.',
    },
    exploreDir: { en: 'Explore Family Directory', gu: 'પરિવાર ડિરેક્ટરી જુઓ' },
    registerNow: { en: 'Register Your Family', gu: 'આપના પરિવારની નોંધણી કરો' },
    statFamilies: { en: 'Registered Families', gu: 'નોંધાયેલા પરિવારો' },
    statMembers: { en: 'Total Members', gu: 'કુલ સભ્યો' },
    statVillages: { en: 'Connected Villages', gu: 'જોડાયેલા ગામો' },
    statDonors: { en: 'Blood Donors', gu: 'રક્તદાતાઓ' },
    viewAll: { en: 'View All', gu: 'બધું જુઓ' },
    introTitle: { en: 'Our Living Heritage', gu: 'આપણો ગૌરવશાળી વારસો' },
    familyPreview: { en: 'Featured Families', gu: 'પ્રમુખ પરિવારો' },
    villagePreview: { en: 'Village Chapters', gu: 'ગામ મુજબ પરિવારો' },
    newsPreview: { en: 'Latest Community News', gu: 'તાજા સમાજ સમાચાર' },
    eventsPreview: { en: 'Upcoming Gatherings', gu: 'આગામી કાર્યક્રમો' },
    matrimonialPreview: { en: 'Verified Matrimonial Profiles', gu: 'પ્રમાણિત વૈવાહિક પરિચય' },
    businessPreview: { en: 'Parivar Business Network', gu: 'પરિવાર વ્યવસાય નેટવર્ક' },
  },
  common: {
    search: { en: 'Search...', gu: 'શોધો...' },
    allVillages: { en: 'All Villages', gu: 'બધા ગામો' },
    verified: { en: 'Verified', gu: 'પ્રમાણિત' },
    pending: { en: 'Pending', gu: 'બાકી' },
    members: { en: 'Members', gu: 'સભ્યો' },
    families: { en: 'Families', gu: 'પરિવારો' },
    whatsapp: { en: 'WhatsApp', gu: 'વોટ્સએપ' },
    call: { en: 'Call', gu: 'કોલ' },
    downloadPdf: { en: 'Download PDF', gu: 'PDF ડાઉનલોડ' },
    noResults: { en: 'No matching records found', gu: 'કોઈ માહિતી મળી નથી' },
    back: { en: 'Back', gu: 'પાછા જાઓ' },
  },
};

export function t(path: string, lang: Lang): string {
  const parts = path.split('.');
  let cur: unknown = translations;
  for (const p of parts) {
    if (cur && typeof cur === 'object' && p in cur) {
      cur = (cur as Record<string, unknown>)[p];
    } else {
      return path;
    }
  }
  if (cur && typeof cur === 'object' && lang in cur) {
    return String((cur as Record<string, string>)[lang]);
  }
  return path;
}
