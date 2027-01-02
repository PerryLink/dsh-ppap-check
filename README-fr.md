# dsh-ppap-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-ppap-check` est un plugin de vérification hors ligne pour DeepSeek Harness (DSH) dédié aux listes de soumission PPAP (Production Part Approval Process) dans l'automobile et la fabrication industrielle. Sur une liste structurée JSON/YAML, il contrôle l'état de soumission des éléments exigés par le client, les dates de soumission, les révisions des documents contrôlés, la référence pièce et le niveau d'en-tête, les marqueurs modèles résiduels ainsi que l'unicité des numéros d'éléments.

> **Avis sur les normes et limites** : Le manuel AIAG PPAP étant une publication commerciale dont le texte intégral n'est pas fourni, toutes les règles intégrées sont plafonnées aux niveaux `warn` et `info`. Aucune matrice obligatoire Niveau 1–5 n'est codée en dur : `PP-001` lit directement la colonne d'exigence de votre liste et `PP-005` est livré avec `values` vide (ignoré par défaut). Les résultats servent uniquement d'autocontrôle avant soumission et ne remplacent pas la revue SQE du constructeur ni l'approbation PSW.

![Capture de la carte d'outil dsh-ppap-check](docs/assets/dsh-ppap-check-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installez et activez le plugin dans DeepSeek Harness :

```bash
dsh plugin --profile <name> add dsh-ppap-check
```

### À essayer juste après l'installation

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Exemple inclus : `samples/quickstart/input/PP-001-unsafe.json`)*

2. Exécutez l'exemple inclus dans le chat ou lancez le script local à la racine du dépôt :

```bash
node samples/quickstart/run.mjs
```

Sortie attendue : `1 issue(s) — error 0, warn 1, info 0` et `skipped: 1`.

![Résultat du démarrage rapide](docs/assets/quickstart.png)

## Capacités clés

- **Éléments exigés et dates de soumission (`PP-001`, `PP-002`)** : Lit l'indicateur d'exigence (`是`, `Y`, `yes`, `true`, `要求`, `√`) pour vérifier la soumission et sa date.
- **Révision des documents contrôlés (`PP-003`)** : Vérifie la présence d'un indice de révision pour les dossiers de conception, AMDEC/FMEA, plan de surveillance, synoptique de procédé, résultats dimensionnels, MSA et PSW.
- **Métadonnées d'en-tête et niveau (`PP-004`, `PP-005`)** : Contrôle `partNo` et `level`, et prend en charge une liste de niveaux autorisés `values` propre à chaque OEM.
- **Marqueurs résiduels et unicité (`PP-006`, `PP-007`)** : Signale les marqueurs modèles oubliés et vérifie l'unicité de chaque `elementNo`.

## Fonctionnement

Le plugin lit une liste PPAP locale JSON/YAML (ou un objet `material` en ligne) en mode hors ligne lecture seule, charge le jeu de règles YAML intégré ou personnalisé, exécute les 7 règles de manière déterministe et retourne les écarts classés ainsi que les règles ignorées dans la carte d'outil DSH.

![Diagramme de flux dsh-ppap-check](docs/assets/dsh-ppap-check-flow-v5-light.svg)

## Commandes, outils et interface

Enregistre 1 outil en lecture seule dans DeepSeek Harness :

| Outil | Entrée requise | Résumé de sortie |
|---|---|---|
| `ppap_check` | `file` (chemin JSON/YAML local) ou `material` (objet structuré) | `issueCount`, répartition (`error` / `warn` / `info`), constats et liste `skipped` |

Paramètres complets et catalogue des 7 règles dans [docs/configuration.md](docs/configuration.md).

## Configuration

Six règles principales fonctionnent immédiatement. Configurez `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (par défaut `120000` ms) pour activer la validation des niveaux OEM (`PP-005`) ou adapter les règles :

```yaml
dsh-ppap-check:
  rulesFile: ./custom-ppap-rules.yaml
```

Toutes les clés et exemples YAML figurent dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Hors ligne et lecture seule** : Déclare `network: false`, `writes: []` et `external: []` — aucune connexion portail, aucun envoi et aucune écriture locale.
- **Sans matrice commerciale intégrée** : Aucune table AIAG Niveau 1–5 n'est intégrée ; les exigences proviennent uniquement de votre fichier d'entrée.
- **Périmètre** : Vérifie uniquement complétude, révisions et marqueurs ; n'évalue pas les statistiques dimensionnelles, études MSA ou rapports d'essai.
- **Sécurité** : Signalement des vulnérabilités selon [SECURITY.md](SECURITY.md).

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`
- **Plateformes** : Windows, macOS, Linux (ESM pur, zéro dépendance runtime)

## Extensions et usage avancé

- **Profils par constructeur** : Copiez `rules/ppap-check.yaml`, renseignez `values` dans `PP-005` (ex. `Level 3`, `Level 4`) et montez-le via `rulesFile`.
- **Chaîne qualité pré-soumission** : Associez-le à `dsh-fmea-table-check`, `dsh-spc-gbt-adapter` et `dsh-sop-sync-check`.
- **Dépannage** : Consultez [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## FAQ

**Pourquoi toutes les règles intégrées sont-elles plafonnées à `warn` plutôt qu'`error` ?**
Parce que le manuel AIAG PPAP est une publication commerciale protégée dont le texte original n'est pas inclus dans ce dépôt.

**Pourquoi `PP-005` est-il ignoré par défaut ?**
Chaque constructeur nomme ses niveaux différemment (`Level 3`, `L3`, etc.) ; laisser `values` vide évite les faux positifs tant que votre convention n'est pas définie.

**Et si ma liste utilise d'autres symboles dans la colonne d'exigence ?**
Surchargez `conditionValues` sur `PP-001` dans un `rulesFile` personnalisé.

## Écosystème et interopérabilité

`dsh-ppap-check` fait partie de la famille de plugins DeepSeek Harness de PerryLink et complète `dsh-fmea-table-check`, `dsh-spc-gbt-adapter` et `dsh-sop-sync-check`. Voir le catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

Installez les dépendances, compilez et lancez la suite complète de vérifications :

```bash
pnpm install
pnpm run build
pnpm run check
```

Historique des versions dans [CHANGELOG.md](CHANGELOG.md). Distribué sous licence [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
