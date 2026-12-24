# dsh-ppap-check

![dsh-ppap-check tool card](docs/assets/dsh-ppap-check-tool-card-2026-12-13.png)

**Português** | [中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [हिन्दी](README-hi.md)

Plugin de verificação de pacotes PPAP (Production Part Approval Process) para DeepSeek Harness (DSH), com regras estruturadas (`PP-001`–`PP-007`) baseadas no manual AIAG PPAP.

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,855** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-ppap-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## O que resolve

Equipes de qualidade e fornecedores automotivos precisam validar a integridade das submissões PPAP antes do envio. O `dsh-ppap-check` verifica registros JSON/YAML de forma reproduzível e reporta achados estruturados com severidade `warn` ou `info`.

## Instalação

```bash
dsh plugin --profile <name> add dsh-ppap-check
```

## Início rápido

![dsh-ppap-check quickstart](docs/assets/quickstart.png)

Execute a amostra incluída:

```bash
node samples/quickstart/run.mjs
```

Com `samples/quickstart/input/PP-001-unsafe.json`, retorna `1 issue(s) — error 0, warn 1, info 0` e `skipped: 1`.

## Como funciona

![dsh-ppap-check flow](docs/assets/dsh-ppap-check-flow-v5-light.svg)

A ferramenta `ppap_check` recebe `file` ou `material` e avalia o conjunto de regras `PP-001`–`PP-007`, retornando achados, regras ignoradas e sugestões de correção.

## Regras integradas

| Regra | Descrição | Notas |
| --- | --- | --- |
| `PP-001`–`PP-007` | Verificações de integridade e consistência PPAP | Usa `conditionValues`; `PP-005` com `values` vazio é ignorado por padrão |

## Referência de ferramentas

| Ferramenta | Parâmetros | Função |
| --- | --- | --- |
| `ppap_check` | `file` / `material` | Verifica registros de aprovação de peças de produção |

## Configuração

| Chave | Padrão | Descrição |
| --- | --- | --- |
| `rulesFile` | — | Caminho para um arquivo de regras personalizado |
| `disabledRules` | `[]` | IDs de regras desativadas |
| `onlyRules` | `[]` | Executa apenas os IDs indicados |
| `skipNotes` | `false` | Omite notas informativas |
| `timeoutMs` | `120000` | Tempo limite de execução em milissegundos |

## Limitações conhecidas

- O manual AIAG PPAP não é incluído no pacote, portanto as regras têm severidade máxima `warn`/`info`.
- `PP-005` possui `values` vazio e é ignorado por padrão até que um arquivo de regras personalizado seja configurado.
- Os resultados não substituem a aprovação formal de qualidade do cliente.

## Compatibilidade

- DeepSeek Harness (DSH): `>=0.4.0-alpha.1 <0.5.0-0`
- Node.js: `>=24.9.0 <25`
- Gerenciador de pacotes: `pnpm@11.7.0`

## Perguntas frequentes

**Por que `PP-001`–`PP-007` não emitem nível `error`?**  
Porque o texto oficial do manual AIAG PPAP não está incluído no pacote; por projeto, as regras se limitam a `warn` e `info`.

**Por que `PP-005` aparece em `skipped`?**  
A lista `values` está vazia por padrão. Você pode definir os valores esperados em um `rulesFile` personalizado.

## Ecossistema

Relacionado a `dsh-fmea-table-check`, `dsh-spc-gbt-adapter` e `dsh-sop-sync-check`. Veja o catálogo de 99 plugins em `docs/family.md`.

## Licença

Apache-2.0
