# dsh-ppap-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Complemento local de solo lectura sin conexión
<!-- /automd:compat -->

## Descripción general

`dsh-ppap-check` es un complemento de verificación sin conexión para DeepSeek Harness (DSH) diseñado para listas de envío PPAP (Proceso de Aprobación de Piezas de Producción) en la industria automotriz y manufacturera. Analiza listas estructuradas en JSON/YAML para validar el estado de elementos requeridos por el cliente, fechas de envío, revisiones de documentos controlados, número de pieza y nivel en encabezado, marcadores de posición residuales y unicidad de la numeración de elementos.

> **Aviso de normas y límites**: Dado que el manual AIAG PPAP es una publicación comercial cuyo texto íntegro no se incluye, todas las reglas integradas tienen severidad máxima `warn` e `info`. No se incrustan matrices de requisitos para los niveles 1–5: `PP-001` lee directamente la columna de requisito de su propia lista, y `PP-005` viene con `values` vacío (omitido por defecto). Los hallazgos sirven solo como autoverificación previa y no sustituyen la revisión SQE del OEM ni la aprobación PSW.

![Captura de tarjeta de herramienta dsh-ppap-check](docs/assets/dsh-ppap-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instale y habilite el complemento en DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-ppap-check
```

### Pruebe esto primero tras instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Ejemplo incluido: `samples/quickstart/input/PP-001-unsafe.json`)*

2. Ejecute el ejemplo incluido en el chat o lance el script local desde la raíz del repositorio:

```bash
node samples/quickstart/run.mjs
```

Salida esperada: `1 issue(s) — error 0, warn 1, info 0` y `skipped: 1`.

![Resultado de verificación rápida](docs/assets/quickstart.png)

## Capacidades principales

- **Elementos requeridos y fechas de envío (`PP-001`, `PP-002`)**: Lee la columna de requisito (`是`, `Y`, `yes`, `true`, `要求`, `√`) para verificar el envío y la fecha correspondiente.
- **Revisión de documentos controlados (`PP-003`)**: Comprueba que registros de diseño, FMEA, plan de control, diagrama de flujo, resultados dimensionales, MSA y PSW incluyan versión válida.
- **Metadatos de encabezado y nivel (`PP-004`, `PP-005`)**: Verifica `partNo` y `level` en encabezado y admite listas de niveles permitidos `values` por OEM.
- **Marcadores de posición y unicidad (`PP-006`, `PP-007`)**: Detecta marcadores residuales de plantilla y asegura que cada `elementNo` sea único.

## Cómo funciona

El complemento lee una lista PPAP local en JSON/YAML (o un objeto `material` en línea) en modo local de solo lectura, carga el conjunto de reglas YAML integrado o personalizado, evalúa las 7 reglas de forma determinista y devuelve los hallazgos clasificados y reglas omitidas en la tarjeta de herramienta de DSH.

![Diagrama de flujo dsh-ppap-check](docs/assets/dsh-ppap-check-flow-v5-light.svg)

## Comandos, herramientas e interfaz

Registra 1 herramienta de solo lectura en DeepSeek Harness con tarjeta estructurada:

| Herramienta | Entrada obligatoria | Resumen de salida |
|---|---|---|
| `ppap_check` | `file` (ruta JSON/YAML local) o `material` (objeto estructurado) | `issueCount`, desglose por severidad (`error` / `warn` / `info`), hallazgos y lista `skipped` |

Consulte todos los parámetros y las 7 reglas en [docs/configuration.md](docs/configuration.md).

## Configuración

Seis reglas principales funcionan de fábrica. Configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` o `timeoutMs` (por defecto `120000` ms) para activar la validación de niveles del OEM (`PP-005`) o ajustar las reglas activas:

```yaml
dsh-ppap-check:
  rulesFile: ./custom-ppap-rules.yaml
```

Consulte [docs/configuration.md](docs/configuration.md) para ver todas las claves y ejemplos YAML.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: Declara `network: false`, `writes: []` y `external: []`; sin conexiones a portales OEM, sin cargas ni escrituras locales.
- **Sin matriz comercial incrustada**: No incluye tablas de requisitos AIAG Nivel 1–5; la obligatoriedad proviene exclusivamente de su lista.
- **Alcance**: Valida solo integridad de campos, revisiones y marcadores; no verifica estadísticas dimensionales, estudios MSA ni informes de laboratorio.
- **Política de seguridad**: Consulte [SECURITY.md](SECURITY.md) para reportar vulnerabilidades.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`
- **Plataformas**: Windows, macOS, Linux (ESM puro, cero dependencias en ejecución)

## Extensiones y uso avanzado

- **Perfiles por OEM**: Copie `rules/ppap-check.yaml`, rellene `values` en `PP-005` (p. ej. `Level 3`, `Level 4`) y cárguelo con `rulesFile`.
- **Flujo de calidad previo al envío**: Combine con `dsh-fmea-table-check`, `dsh-spc-gbt-adapter` y `dsh-sop-sync-check`.
- **Solución de problemas**: Consulte [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## FAQ

**¿Por qué las reglas integradas tienen límite `warn` en lugar de `error`?**
Porque el manual AIAG PPAP es una publicación comercial con derechos de autor cuyo texto literal no se incluye en el repositorio.

**¿Por qué se omite `PP-005` por defecto?**
Cada OEM nombra los niveles de envío de forma distinta (`Level 3`, `L3`, etc.); mantener `values` vacío evita falsos positivos hasta configurar su convención.

**¿Qué hago si mi lista usa símbolos propios en la columna de requisito?**
Sobrescriba `conditionValues` en `PP-001` dentro de su `rulesFile` personalizado.

## Ecosistema e interoperabilidad

`dsh-ppap-check` forma parte de la familia de complementos DeepSeek Harness de PerryLink y se integra con `dsh-fmea-table-check`, `dsh-spc-gbt-adapter` y `dsh-sop-sync-check`. Consulte el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

Instale dependencias, compile y ejecute la suite completa de comprobaciones:

```bash
pnpm install
pnpm run build
pnpm run check
```

Notas de versiones en [CHANGELOG.md](CHANGELOG.md). Publicado bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
