import { config, collection, singleton, fields } from '@keystatic/core';

export const SPRACHEN = [
  { label: 'Deutsch', value: 'de' },
  { label: 'Français', value: 'fr' },
  { label: 'Italiano', value: 'it' },
  { label: 'English', value: 'en' },
] as const;

export const SEITENTYPEN = [
  { label: 'Startseite', value: 'start' },
  { label: 'Dokumentation', value: 'doku' },
  { label: 'Support', value: 'support' },
  { label: 'Datenschutz', value: 'datenschutz' },
  { label: 'Impressum', value: 'impressum' },
  { label: 'Gerät abmelden / Daten löschen', value: 'geraet' },
] as const;

export default config({
  storage:
    process.env.NODE_ENV === 'development'
      ? { kind: 'local' }
      : { kind: 'github', repo: { owner: 'jboettge', name: 'novaels.ch' } },

  ui: { brand: { name: 'NovaELS' } },

  singletons: {
    einstellungen: singleton({
      label: 'Einstellungen & Anbieter',
      path: 'src/content/einstellungen',
      schema: {
        entwurf: fields.checkbox({
          label: 'Entwurf (Seiten nicht indexieren, Hinweisbanner anzeigen)',
          description: 'Ausschalten, sobald alle Platzhalter ersetzt und die Texte freigegeben sind.',
          defaultValue: true,
        }),
        anbieter: fields.text({ label: 'Anbieter (Firma)' }),
        adresse: fields.text({ label: 'Strasse / Nr.' }),
        plz_ort: fields.text({ label: 'PLZ / Ort' }),
        land: fields.text({ label: 'Land' }),
        uid: fields.text({ label: 'UID' }),
        email: fields.text({ label: 'Kontakt-E-Mail' }),
        telefon: fields.text({ label: 'Telefon (optional)' }),
        anbieter_bestaetigt: fields.checkbox({
          label: 'Anbieterangaben bestätigt',
          description: 'Solange nicht bestätigt, erscheint bei den Angaben ein Platzhalter-Hinweis.',
          defaultValue: false,
        }),
        doku_url: fields.url({ label: 'Link zu den Anleitungen (mit Anmeldung)' }),
      },
    }),
  },

  collections: {
    seiten: collection({
      label: 'Seiten',
      slugField: 'titel',
      path: 'src/content/seiten/*',
      format: { contentField: 'inhalt' },
      columns: ['titel', 'sprache', 'seite'],
      schema: {
        titel: fields.slug({ name: { label: 'Titel' } }),
        sprache: fields.select({ label: 'Sprache', options: [...SPRACHEN], defaultValue: 'de' }),
        seite: fields.select({ label: 'Seitentyp', options: [...SEITENTYPEN], defaultValue: 'start' }),
        pfad: fields.text({
          label: 'Adresse (ohne Sprachkürzel, leer = Startseite)',
          description: 'z. B. «datenschutz» → www.novaels.ch/datenschutz bzw. /en/privacy',
        }),
        beschreibung: fields.text({ label: 'Meta-Beschreibung (max. 160 Zeichen)', multiline: true }),
        stand: fields.text({ label: 'Stand (z. B. «Dezember 2026», optional)' }),
        inhalt: fields.markdoc({ label: 'Inhalt' }),
      },
    }),
  },
});
