import { createReader } from '@keystatic/core/reader';
import Markdoc from '@markdoc/markdoc';
import keystaticConfig from '../../keystatic.config';

export const SITE = { url: 'https://www.novaels.ch', name: 'NovaELS' };
export const LANGS = ['de', 'fr', 'it', 'en'] as const;
export type Lang = (typeof LANGS)[number];

export const reader = createReader(process.env.PWD ?? process.cwd?.() ?? '', keystaticConfig);

/** Feste Texte der Oberfläche je Sprache */
export const UI: Record<Lang, Record<string, string>> = {
  de: {
    sprache: 'Deutsch', start: 'Start', doku: 'Dokumentation', support: 'Support', datenschutz: 'Datenschutz',
    impressum: 'Impressum', geraet: 'Gerät abmelden', entwurf: 'Entwurf: Diese Seite ist in Bearbeitung. Markierte Angaben sind Platzhalter.',
    stand: 'Stand', verantwortlich: 'Verantwortlich', anbieterHinweis: 'Angaben aus b-re.ch übernommen, bitte bestätigen',
    firma: 'Firma', adresse: 'Adresse', land: 'Land', uid: 'UID', email: 'E-Mail', telefon: 'Telefon',
    nichtGefunden: 'Seite nicht gefunden', zurueck: 'Zur Startseite', menu: 'Menü', anleitungen: 'Für Berechtigte: Anleitungen (Anmeldung erforderlich)',
  },
  fr: {
    sprache: 'Français', start: 'Accueil', doku: 'Documentation', support: 'Support', datenschutz: 'Confidentialité',
    impressum: 'Mentions légales', geraet: 'Désinscrire l’appareil', entwurf: 'Brouillon : cette page est en cours de rédaction. Les éléments marqués sont provisoires.',
    stand: 'Mise à jour', verantwortlich: 'Responsable', anbieterHinweis: 'Données reprises de b-re.ch, à confirmer',
    firma: 'Entreprise', adresse: 'Adresse', land: 'Pays', uid: 'IDE', email: 'E-mail', telefon: 'Téléphone',
    nichtGefunden: 'Page introuvable', zurueck: 'Retour à l’accueil', menu: 'Menu', anleitungen: 'Pour les personnes autorisées : guides (connexion requise)',
  },
  it: {
    sprache: 'Italiano', start: 'Home', doku: 'Documentazione', support: 'Supporto', datenschutz: 'Privacy',
    impressum: 'Note legali', geraet: 'Disattivare il dispositivo', entwurf: 'Bozza: questa pagina è in fase di elaborazione. Le indicazioni evidenziate sono provvisorie.',
    stand: 'Aggiornamento', verantwortlich: 'Titolare', anbieterHinweis: 'Dati ripresi da b-re.ch, da confermare',
    firma: 'Azienda', adresse: 'Indirizzo', land: 'Paese', uid: 'IDI', email: 'E-mail', telefon: 'Telefono',
    nichtGefunden: 'Pagina non trovata', zurueck: 'Torna alla home', menu: 'Menu', anleitungen: 'Per le persone autorizzate: istruzioni (accesso richiesto)',
  },
  en: {
    sprache: 'English', start: 'Home', doku: 'Documentation', support: 'Support', datenschutz: 'Privacy',
    impressum: 'Imprint', geraet: 'Unregister device', entwurf: 'Draft: this page is being prepared. Highlighted details are placeholders.',
    stand: 'Last updated', verantwortlich: 'Controller', anbieterHinweis: 'Details taken from b-re.ch, to be confirmed',
    firma: 'Company', adresse: 'Address', land: 'Country', uid: 'Business ID (UID)', email: 'Email', telefon: 'Phone',
    nichtGefunden: 'Page not found', zurueck: 'Back to home', menu: 'Menu', anleitungen: 'For authorised users: guides (sign-in required)',
  },
};

export type Seite = {
  slug: string;
  titel: string;
  sprache: Lang;
  seite: string;
  pfad: string;
  beschreibung: string;
  stand: string;
  url: string;
  html: string;
};

export const urlFor = (sprache: Lang, pfad: string) => {
  const p = pfad.replace(/^\/+|\/+$/g, '');
  if (sprache === 'de') return p ? `/${p}` : '/';
  return p ? `/${sprache}/${p}` : `/${sprache}`;
};

/** Markdoc → HTML; «[PLATZHALTER …]» wird sichtbar markiert */
const renderInhalt = (node: any) => {
  const html = Markdoc.renderers.html(Markdoc.transform(node));
  return html.replace(/\[PLATZHALTER[^\]]*\]/g, m => `<mark class="placeholder">${m}</mark>`);
};

let cache: Seite[] | null = null;
export async function getSeiten(): Promise<Seite[]> {
  if (cache) return cache;
  const slugs = await reader.collections.seiten.list();
  const out: Seite[] = [];
  for (const slug of slugs) {
    const e: any = await reader.collections.seiten.read(slug);
    if (!e) continue;
    const { node } = await e.inhalt();
    const sprache = e.sprache as Lang;
    out.push({
      slug, titel: e.titel, sprache, seite: e.seite, pfad: e.pfad ?? '', beschreibung: e.beschreibung ?? '',
      stand: e.stand ?? '', url: urlFor(sprache, e.pfad ?? ''), html: renderInhalt(node),
    });
  }
  cache = out;
  return out;
}

/** Gleiche Seite in einer anderen Sprache (für Sprachwahl und hreflang) */
export const uebersetzungen = (alle: Seite[], seite: string) =>
  LANGS.map(l => alle.find(s => s.seite === seite && s.sprache === l)).filter(Boolean) as Seite[];

export const seiteUrl = (alle: Seite[], sprache: Lang, seite: string) =>
  alle.find(s => s.sprache === sprache && s.seite === seite)?.url ?? urlFor(sprache, '');

export async function getEinstellungen() {
  const e: any = (await reader.singletons.einstellungen.read()) ?? {};
  return {
    entwurf: e.entwurf !== false,
    anbieter: e.anbieter || '',
    adresse: e.adresse || '',
    plz_ort: e.plz_ort || '',
    land: e.land || '',
    uid: e.uid || '',
    email: e.email || '',
    telefon: e.telefon || '',
    anbieter_bestaetigt: !!e.anbieter_bestaetigt,
    doku_url: e.doku_url || '',
  };
}
