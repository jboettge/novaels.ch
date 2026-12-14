# Go-live www.novaels.ch

Schritte, die nur Jakob ausführen kann. Reihenfolge einhalten.

## 1. Inhalte prüfen und PR mergen

- Entwurf prüfen: Datenschutz und «Gerät abmelden» (DE verbindlich; FR/IT/EN als Übersetzung), Impressum-Anbieterdaten.
- PR #1 mergen.

## 2. Worker in Cloudflare anlegen

Workers & Pages → Create → Import a repository → `jboettge/novaels.ch`

- Projektname: `novaels-ch` (muss `name` in `wrangler.toml` entsprechen)
- Production branch: `main`
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

## 3. Secrets setzen

Worker `novaels-ch` → Settings → Variables and Secrets → Typ **Secret**:

| Name | Wert |
|---|---|
| `KEYSTATIC_GITHUB_CLIENT_SECRET` | Client Secret der GitHub App (dieselbe App wie b-re.ch; in der App kann ein zusätzliches Secret erzeugt werden, das alte bleibt gültig) |
| `KEYSTATIC_SECRET` | Zufallswert, z. B. `openssl rand -hex 32` |

Danach einmal neu deployen (Deployments → Retry).

## 4. Domains

- DNS-Zone `novaels.ch`: bestehende A/AAAA/CNAME für `@` und `www` löschen.
- Worker → Settings → Domains & Routes → Add → Custom domain: `www.novaels.ch` und `novaels.ch`.
- Zone `novaels.ch` → Rules → Redirect Rules:
  - Wenn Hostname gleich `novaels.ch`
  - Dynamisch: `concat("https://www.novaels.ch", http.request.uri.path)`, Statuscode 301, Query-String beibehalten

## 5. GitHub App (Keystatic-Login)

GitHub → Settings → Developer settings → GitHub Apps → (App von b-re.ch):

- Callback URL ergänzen: `https://www.novaels.ch/api/keystatic/github/oauth/callback`
- Install App → Repository access → `jboettge/novaels.ch` hinzufügen

## 6. Geoblocking-Ausnahme (Session kubernetes)

WAF-Regel «Geoblocking (wie OPNsense Trusted)» ergänzen, damit App-Review von Apple und Google die Seite erreicht:

```
and not http.host in {"www.novaels.ch" "novaels.ch"}
```

## 7. Kontrolle

- https://www.novaels.ch/datenschutz, /support, /doku, /geraet-abmelden laden
- https://novaels.ch → 301 auf https://www.novaels.ch/
- https://www.novaels.ch/keystatic → Login mit GitHub

## 8. Freigabe

In Keystatic (www.novaels.ch/keystatic):

- Einstellungen: «Anbieterdaten bestätigt» an, «Entwurf» aus
- Seiten Datenschutz und «Gerät abmelden» (je 4 Sprachen): Entwurfshinweis oben entfernen, «Stand» auf das Freigabedatum setzen

Damit verschwinden Banner und `noindex`. Die URLs für App Store / Google Play:

- Datenschutz: https://www.novaels.ch/datenschutz
- Support: https://www.novaels.ch/support
- Daten löschen: https://www.novaels.ch/geraet-abmelden
