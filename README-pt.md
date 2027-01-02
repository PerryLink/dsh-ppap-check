# dsh-ppap-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura e offline
<!-- /automd:compat -->

## Visão geral

`dsh-ppap-check` é um plugin de verificação offline para DeepSeek Harness (DSH) voltado a checklists de submissão PPAP (Processo de Aprovação de Peça de Produção) na cadeia automotiva e de manufatura. Sobre checklists estruturados em JSON/YAML, valida o status de elementos exigidos pelo cliente, datas de submissão, revisões de documentos controlados, número de peça e nível no cabeçalho, marcadores residuais de modelo e unicidade da numeração dos elementos.

> **Aviso de normas e limites**: Como o manual AIAG PPAP é uma publicação comercial cujo texto integral não é incluído, todas as regras embutidas têm severidade limitada a `warn` e `info`. O plugin não embute matrizes de obrigatoriedade dos Níveis 1–5: `PP-001` lê diretamente a coluna de exigência do próprio checklist e `PP-005` vem com `values` vazio (ignorado por padrão). Os apontamentos servem apenas como autoverificação pré-envio e não substituem a auditoria SQE da montadora nem a aprovação do PSW.

![Captura do cartão de ferramenta dsh-ppap-check](docs/assets/dsh-ppap-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale e ative o plugin no DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-ppap-check
```

### Experimente primeiro após instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Exemplo incluído: `samples/quickstart/input/PP-001-unsafe.json`)*

2. Execute o exemplo incluído no chat ou rode o script local na raiz do repositório:

```bash
node samples/quickstart/run.mjs
```

Saída esperada: `1 issue(s) — error 0, warn 1, info 0` e `skipped: 1`.

![Saída da verificação rápida](docs/assets/quickstart.png)

## Principais recursos

- **Elementos exigidos e datas de submissão (`PP-001`, `PP-002`)**: Lê a coluna de exigência (`是`, `Y`, `yes`, `true`, `要求`, `√`) para confirmar o envio e a data de submissão.
- **Validação de revisão de documentos controlados (`PP-003`)**: Garante que registros de projeto, FMEA, plano de controle, fluxograma de processo, resultados dimensionais, MSA e PSW declarem revisão válida.
- **Metadados de cabeçalho e nível (`PP-004`, `PP-005`)**: Verifica `partNo` e `level` e suporta listas de níveis permitidos `values` por montadora.
- **Detecção de marcadores e unicidade (`PP-006`, `PP-007`)**: Sinaliza marcadores residuais de modelo e garante que cada `elementNo` seja único.

## Como funciona

O plugin lê um checklist PPAP local em JSON/YAML (ou objeto `material` inline) em modo offline somente leitura, carrega o conjunto de regras YAML embutido ou personalizado, avalia deterministicamente as 7 regras e retorna os apontamentos classificados e itens ignorados no cartão do DSH.

![Diagrama de fluxo dsh-ppap-check](docs/assets/dsh-ppap-check-flow-v5-light.svg)

## Comandos, ferramentas e interface

Registra 1 ferramenta somente leitura no DeepSeek Harness:

| Ferramenta | Entrada obrigatória | Resumo de saída |
|---|---|---|
| `ppap_check` | `file` (caminho JSON/YAML local) ou `material` (objeto estruturado) | `issueCount`, contagem por severidade (`error` / `warn` / `info`), apontamentos e lista `skipped` |

Veja todos os parâmetros e as 7 regras em [docs/configuration.md](docs/configuration.md).

## Configuração

Seis regras principais funcionam prontas para uso. Configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (padrão `120000` ms) para habilitar a validação de níveis do cliente (`PP-005`) ou ajustar regras:

```yaml
dsh-ppap-check:
  rulesFile: ./custom-ppap-rules.yaml
```

Todas as chaves e exemplos YAML estão em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: Declara `network: false`, `writes: []` e `external: []` — sem acesso a portais, sem uploads e sem escrita local.
- **Sem matriz comercial embutida**: Não incorpora tabelas AIAG Nível 1–5 protegidas; os sinalizadores de obrigatoriedade vêm apenas do seu checklist.
- **Escopo**: Verifica apenas integridade de campos, revisões e marcadores; não valida estatísticas dimensionais, estudos MSA ou laudos de laboratório.
- **Segurança**: Reporte vulnerabilidades conforme [SECURITY.md](SECURITY.md).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`
- **Plataformas**: Windows, macOS, Linux (ESM puro, zero dependências em runtime)

## Extensões e uso avançado

- **Perfis por montadora**: Copie `rules/ppap-check.yaml`, preencha `values` em `PP-005` (ex.: `Level 3`, `Level 4`) e aponte via `rulesFile`.
- **Fluxo de qualidade pré-submissão**: Combine com `dsh-fmea-table-check`, `dsh-spc-gbt-adapter` e `dsh-sop-sync-check`.
- **Solução de problemas**: Consulte [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## FAQ

**Por que as regras embutidas têm limite `warn` em vez de `error`?**
Porque o manual AIAG PPAP é uma publicação comercial protegida cujo texto integral não é distribuído neste repositório.

**Por que `PP-005` é ignorado por padrão?**
Cada montadora adota nomenclaturas distintas (`Level 3`, `L3`, etc.); manter `values` vazio evita falsos positivos até você definir a lista do cliente.

**E se meu checklist usar marcadores próprios na coluna de exigência?**
Sobrescreva `conditionValues` em `PP-001` no seu `rulesFile` personalizado.

## Ecossistema e interoperabilidade

`dsh-ppap-check` faz parte da família de plugins DeepSeek Harness da PerryLink e integra-se com `dsh-fmea-table-check`, `dsh-spc-gbt-adapter` e `dsh-sop-sync-check`. Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

Instale dependências, compile e execute toda a suíte de verificação:

```bash
pnpm install
pnpm run build
pnpm run check
```

Notas de versão em [CHANGELOG.md](CHANGELOG.md). Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
