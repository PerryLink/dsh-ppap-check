# dsh-ppap-check

![dsh-ppap-check tool card](docs/assets/dsh-ppap-check-tool-card-2026-12-13.png)

**Español** | [中文](README.md) | [English](README-en.md) | [Português](README-pt.md) | [हिन्दी](README-hi.md)

Plugin de verificación de paquetes PPAP (Production Part Approval Process) para DeepSeek Harness (DSH), con reglas de comprobación estructuradas (`PP-001`–`PP-007`) basadas en el manual AIAG PPAP.

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,855** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-ppap-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Qué resuelve

Los equipos de calidad y proveedores automotrices necesitan validar la integridad de las entregas PPAP antes de enviarlas. `dsh-ppap-check` revisa registros JSON/YAML de forma reproducible y reporta hallazgos estructurados con nivel `warn` o `info`.

## Instalación

```bash
dsh plugin --profile <name> add dsh-ppap-check
```

## Inicio rápido

![dsh-ppap-check quickstart](docs/assets/quickstart.png)

Ejecuta la muestra integrada:

```bash
node samples/quickstart/run.mjs
```

Con `samples/quickstart/input/PP-001-unsafe.json`, devuelve `1 issue(s) — error 0, warn 1, info 0` y `skipped: 1`.

## Cómo funciona

![dsh-ppap-check flow](docs/assets/dsh-ppap-check-flow-v5-light.svg)

La herramienta `ppap_check` recibe `file` o `material` y evalúa el conjunto de reglas `PP-001`–`PP-007` devolviendo hallazgos, reglas omitidas y sugerencias de corrección.

## Reglas integradas

| Regla | Descripción | Notas |
| --- | --- | --- |
| `PP-001`–`PP-007` | Comprobaciones de integridad y consistencia PPAP | Usa `conditionValues`; `PP-005` con `values` vacío se omite por defecto |

## Referencia de herramientas

| Herramienta | Parámetros | Función |
| --- | --- | --- |
| `ppap_check` | `file` / `material` | Verifica registros de aprobación de piezas de producción |

## Configuración

| Clave | Predeterminado | Descripción |
| --- | --- | --- |
| `rulesFile` | — | Ruta a un archivo de reglas personalizado |
| `disabledRules` | `[]` | IDs de reglas deshabilitadas |
| `onlyRules` | `[]` | Ejecuta únicamente los IDs indicados |
| `skipNotes` | `false` | Omite notas informativas |
| `timeoutMs` | `120000` | Tiempo límite de ejecución en milisegundos |

## Limitaciones conocidas

- El manual AIAG PPAP no se incluye en el paquete, por lo que las reglas tienen un límite máximo de severidad `warn`/`info`.
- `PP-005` tiene `values` vacío y se omite de forma predeterminada hasta que se configure un archivo de reglas propio.
- Los resultados no sustituyen la aprobación formal de calidad del cliente.

## Compatibilidad

- DeepSeek Harness (DSH): `>=0.4.0-alpha.1 <0.5.0-0`
- Node.js: `>=24.9.0 <25`
- Gestor de paquetes: `pnpm@11.7.0`

## Preguntas frecuentes

**¿Por qué `PP-001`–`PP-007` no emiten nivel `error`?**  
Porque el texto oficial del manual AIAG PPAP no está incluido en el paquete; por diseño las reglas se limitan a `warn` e `info`.

**¿Por qué `PP-005` aparece en `skipped`?**  
Su lista `values` está vacía por defecto. Puedes definir los valores permitidos en un archivo `rulesFile` personalizado.

## Ecosistema

Relacionado con `dsh-fmea-table-check`, `dsh-spc-gbt-adapter` y `dsh-sop-sync-check`. Consulta el catálogo de 99 plugins en `docs/family.md`.

## Licencia

Apache-2.0
