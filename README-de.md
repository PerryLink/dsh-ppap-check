# dsh-ppap-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin (nur lesend)
<!-- /automd:compat -->

## Überblick

`dsh-ppap-check` ist ein lokales Offline-Prüfplugin für DeepSeek Harness (DSH) für PPAP-Einreichungschecklisten (Production Part Approval Process) in der Automobil- und Fertigungszulieferkette. Auf Basis strukturierter JSON/YAML-Checklisten prüft es den Einreichungsstatus geforderter Elemente, Einreichungsdaten, Revisionsstände gelenkter Dokumente, Kopfdaten zu Teilenummer und Vorlagestufe, verbliebene Platzhalter sowie die Eindeutigkeit der Elementnummern.

> **Norm- und Abgrenzungshinweis**: Da das AIAG-PPAP-Handbuch eine kommerzielle Publikation ist und kein Originaltext mitgeliefert wird, sind alle eingebauten Regeln auf `warn` und `info` begrenzt. Das Plugin enthält keine fest kodierte Level-1–5-Pflichtmatrix: `PP-001` liest direkt die Anforderungsspalte der Checkliste, und `PP-005` wird mit leerer `values`-Liste ausgeliefert (standardmäßig übersprungen). Ergebnisse dienen ausschließlich der Selbstprüfung vor Abgabe und ersetzen keine OEM-SQE-Prüfung oder PSW-Freigabe.

![dsh-ppap-check Tool-Card-Screenshot](docs/assets/dsh-ppap-check-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin in DeepSeek Harness installieren und aktivieren:

```bash
dsh plugin --profile <name> add dsh-ppap-check
```

### Direkt nach der Installation testen

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Mitgeliefertes Beispiel: `samples/quickstart/input/PP-001-unsafe.json`)*

2. Das Beispiel im Chat ausführen oder lokal im Repository-Stammverzeichnis testen:

```bash
node samples/quickstart/run.mjs
```

Erwartete Ausgabe: `1 issue(s) — error 0, warn 1, info 0` und `skipped: 1`.

![Schnellstart-Prüfausgabe](docs/assets/quickstart.png)

## Kernfunktionen

- **Pflichtelemente & Einreichungsdatum (`PP-001`, `PP-002`)**: Prüft anhand der Anforderungsspalte (`是`, `Y`, `yes`, `true`, `要求`, `√`), ob geforderte Elemente eingereicht wurden und ein Datum tragen.
- **Revisionsprüfung gelenkter Dokumente (`PP-003`)**: Kontrolliert Revisionsangaben für Konstruktionsunterlagen, FMEA, Produktionslenkungsplan, Prozessablaufplan, Maßergebnisse, MSA und PSW.
- **Kopfdaten & Vorlagestufe (`PP-004`, `PP-005`)**: Prüft `partNo` und `level` und unterstützt OEM-spezifische `values`-Listen.
- **Platzhalter & Eindeutigkeit (`PP-006`, `PP-007`)**: Erkennt vergessene Vorlagen-Platzhalter und prüft eindeutige `elementNo`-Nummern.

## Funktionsweise

Das Plugin liest eine lokale JSON/YAML-PPAP-Checkliste (oder ein Inline-`material`-Objekt) im Offline-Lesemodus, lädt das eingebaute oder eigene YAML-Regelset, wertet alle 7 Regeln deterministisch aus und gibt bewertete Hinweise samt übersprungenen Regeln in der DSH-Tool-Card aus.

![dsh-ppap-check Ablaufdiagramm](docs/assets/dsh-ppap-check-flow-v5-light.svg)

## Befehle, Tools und Oberfläche

Registriert 1 schreibgeschütztes Tool in DeepSeek Harness:

| Tool | Pflichteingabe | Ausgabesummary |
|---|---|---|
| `ppap_check` | `file` (lokaler JSON/YAML-Pfad) oder `material` (strukturiertes Objekt) | `issueCount`, Schweregrade (`error` / `warn` / `info`), Befunde und `skipped`-Liste |

Alle Parameter und 7 Regeln sind in [docs/configuration.md](docs/configuration.md) dokumentiert.

## Konfiguration

Sechs Kernregeln laufen sofort einsatzbereit. Über `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` oder `timeoutMs` (Standard `120000` ms) lassen sich OEM-Stufenlisten (`PP-005`) oder Regelausnahmen konfigurieren:

```yaml
dsh-ppap-check:
  rulesFile: ./custom-ppap-rules.yaml
```

Alle Optionen und YAML-Beispiele stehen in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Offline & nur lesend**: Deklariert `network: false`, `writes: []` und `external: []` — keine Portalverbindungen, keine Uploads, keine lokalen Schreibvorgänge.
- **Keine kommerzielle Matrix eingebettet**: Keine urheberrechtlich geschützten AIAG-Level-1–5-Tabellen enthalten; Pflichtkennzeichen stammen ausschließlich aus Ihrer Checkliste.
- **Prüfumfang**: Prüft nur Vollständigkeit, Revisionsstände und Platzhalter; bewertet keine Maßstatistiken, MSA-Studien oder Prüfberichte.
- **Sicherheit**: Hinweise zur Meldung von Schwachstellen siehe [SECURITY.md](SECURITY.md).

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`
- **Plattformen**: Windows, macOS, Linux (reines ESM, keine Laufzeitabhängigkeiten)

## Erweiterungen und fortgeschrittene Nutzung

- **OEM-spezifische Profile**: `rules/ppap-check.yaml` kopieren, `values` in `PP-005` ausfüllen (z. B. `Level 3`, `Level 4`) und per `rulesFile` einbinden.
- **Qualitäts-Workflow vor Abgabe**: Kombinierbar mit `dsh-fmea-table-check`, `dsh-spc-gbt-adapter` und `dsh-sop-sync-check`.
- **Fehlerbehebung**: Details zu Schema und Platzhaltern in [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## FAQ

**Warum sind eingebaute Regeln auf `warn` statt `error` begrenzt?**
Da das AIAG-PPAP-Handbuch eine urheberrechtlich geschützte Publikation ist und kein Originaltext enthalten ist, sind alle Standardregeln auf `warn` und `info` begrenzt.

**Warum wird `PP-005` standardmäßig übersprungen?**
OEMs benennen Vorlagestufen unterschiedlich (`Level 3`, `L3` usw.); eine leere `values`-Liste verhindert Fehlalarme bis zur eigenen Vorgabe.

**Was tun, wenn meine Checkliste eigene Symbole in der Anforderungsspalte nutzt?**
Überschreiben Sie `conditionValues` in `PP-001` über eine eigene `rulesFile`.

## Ökosystem und Interoperabilität

`dsh-ppap-check` gehört zur PerryLink-Plugin-Familie für DeepSeek Harness und ergänzt `dsh-fmea-table-check`, `dsh-spc-gbt-adapter` sowie `dsh-sop-sync-check`. Den Gesamtkatalog finden Sie in [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

Abhängigkeiten installieren, bauen und vollständige Prüfung ausführen:

```bash
pnpm install
pnpm run build
pnpm run check
```

Änderungshistorie in [CHANGELOG.md](CHANGELOG.md). Lizenziert unter [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
