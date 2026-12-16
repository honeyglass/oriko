# Sicherheit

oriko folgt den gemeinsamen Regeln der Organisation honeyglass gegen Supply-Chain-Angriffe; sie
stehen im [SECURITY.de.md von honeyglass/actions](https://github.com/honeyglass/actions/blob/main/SECURITY.de.md).
Diese Datei nennt nur, was oriko ergänzt und was bei dir liegt.

## Eine Schwachstelle melden

Öffne für eine Schwachstelle kein Issue. Melde sie privat, über
[das Formular dieses Repositorys](https://github.com/honeyglass/oriko/security/advisories/new).
Nur du und die Personen, die das Repository betreuen, sehen die Meldung, bis der Fix
veröffentlicht ist.

## Was oriko ergänzt

| Regel                                                                                                         | Schützt vor                                                             | Steht in                                |
| :------------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------- | :-------------------------------------- |
| Ein Programm aus einem Release-Archiv ist über den sha256 seines Archivs gepinnt, geprüft vor jedem Lauf      | einem ausgetauschten Archiv                                             | `tools/baselines/gws.ts`                |
| Kein Job bekommt ein Claude-Token, da die CI kein Modell aufruft                                              | einem gestohlenen Token, da ein solches Token ein Jahr oder länger gilt | `.github/workflows/`                    |
| oriko hält seine Actions nur in Workflow-Dateien, also mergt kein Update einer Action von selbst              | einem Action-Update, das ungesehen mergt                                | deine eigene Regel: kein Check hält sie |
| Kein Programmcode wird in oriko kopiert; die Icons in `brand/icons/` sind mit ihrer Lizenz von Lucide kopiert | Code, dessen Herkunft niemand sieht                                     | deine eigene Regel: kein Check hält sie |

## Ein Beispiel

Das Beispiel zeigt, wie oriko ein Programm festhält, das keine Lockfile festhält.
`pnpm baselines:update`, ein Werkzeug für die Betreuer, lässt Google die Beispiel-Lebensläufe in
PDFs umwandeln. Dafür lädt es gws, das Kommandozeilenprogramm von Google Workspace, als
Release-Archiv von GitHub, nicht als npm-Paket.

1. oriko nennt gws 0.22.5 und den sha256 seines Archivs für jedes der zwei
   macOS-Systeme in `tools/baselines/gws.ts`.
2. Vor jedem Lauf berechnet es den Hash des Archivs in seinem Cache. Ein ausgetauschtes Archiv
   passt nicht mehr, und nichts davon läuft.
3. Ein System ohne Zeile in dieser Tabelle bekommt kein gws und wartet.

Der umgekehrte Fall ist die Skills-CLI. `install.sh` lädt `skills@1.8.1` mit `npx`, nur über
seine Version: Kein Hash und keine Lockfile halten diesen Download fest.

## Was du selbst prüfst

| Was du tust                                                                                                                            | Warum                                                                                                                                                                                              |
| :------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Für einen festen Commit klone von Hand, wie das README zeigt, und checke den Commit aus, den du willst                                 | der Quickstart, `install.sh`, installiert den neuesten Commit von `main`, keinen festen                                                                                                            |
| Hebe die Version von `skills` nur auf eine an, die mindestens drei Tage alt ist; zum Auslassen führe `install.sh` mit `--no-skill` aus | `install.sh`, und damit die CI-Jobs `install` und `quickstart`, und der CI-Job `skill` laden `skills@1.8.1` mit `npx`, außerhalb der Lockfile und ihrer drei Tage, und ebenso seine Abhängigkeiten |
| Nenne die Version selbst: `npx skills@1.8.1 add …`                                                                                     | das `npx skills add` im README und das, welches `install.sh` vorschlägt, wenn der Skill scheitert, nennen keine Version, laden also die neueste                                                    |
| Installiere zuerst Corepack, damit der Hash in `package.json` pnpm prüft                                                               | ohne Corepack führt `install.sh` das `pnpm` aus deinem `PATH` aus, und kein Hash prüft es                                                                                                          |
| Installiere LibreOffice selbst, wenn du seine Quelle wählen willst                                                                     | `install.sh --pdf` installiert LibreOffice mit dem Paketmanager deines Systems, ohne Pin                                                                                                           |
| Lies jede Änderung an den CI-Jobs `install`, `quickstart` und `skill`, bevor du sie mergst                                             | in der CI führt nur der Job `checks` den Supply-Check vor und nach der Installation aus; `install` nur davor, `quickstart` und `skill` gar nicht                                                   |

Was du für die gemeinsamen Regeln selbst prüfst, steht in
[honeyglass/actions](https://github.com/honeyglass/actions/blob/main/SECURITY.de.md#was-du-selbst-prüfst).

## Wenn du etwas hinzufügst

1. **Ein Programm aus einem Release-Archiv**: Trage seine Version und den sha256 jedes Archivs in
   eine Tabelle wie `GWS` in `tools/baselines/gws.ts` ein, und lade nichts ungeprüft.
2. **Ein Paket oder ein Workflow**: Folge den gemeinsamen Regeln in
   [honeyglass/actions](https://github.com/honeyglass/actions/blob/main/SECURITY.de.md#wenn-du-einen-workflow-schreibst).
