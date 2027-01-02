# dsh-ppap-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-ppap-check`는 자동차 부품 및 제조 공급망을 위한 DeepSeek Harness(DSH)용 PPAP(생산부품 승인절차) 제출 요소 오프라인 검증 플러그인입니다. 구조화된 JSON/YAML 체크리스트를 읽어 고객 요구 요소의 제출 여부, 제출일, 관리 문서 버전, 헤더 부품 번호 및 제출 레벨, 템플릿 플레이스홀더 잔여 여부, 요소 번호 고유성을 점검합니다.

> **기준 및 범위 안내**: AIAG PPAP 매뉴얼은 상업 출판물이며 원문이 포함되지 않으므로 모든 내장 규칙의 심각도는 `warn`과 `info`로 제한됩니다. Level 1–5 필수 매트릭스를 하드코딩하지 않으며 `PP-001`은 체크리스트의 요구 여부 열을 직접 읽습니다. `PP-005`(제출 레벨 허용 목록)는 출하 시 비어 있어 기본적으로 건너뜁니다. 결과는 제출 전 자체 점검용이며 OEM SQE 심사나 PSW 승인을 대체하지 않습니다.

![dsh-ppap-check 도구 카드 스크린샷](docs/assets/dsh-ppap-check-tool-card-2026-12-13.png)

## 빠른 시작

1. DeepSeek Harness에 플러그인을 설치하고 활성화합니다.

```bash
dsh plugin --profile <name> add dsh-ppap-check
```

### 설치 후 첫 실행 예시

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(내장 샘플: `samples/quickstart/input/PP-001-unsafe.json`)*

2. 대화에서 내장 샘플을 실행하거나 저장소 루트에서 로컬 검증 스크립트를 실행합니다.

```bash
node samples/quickstart/run.mjs
```

예상 출력: `1 issue(s) — error 0, warn 1, info 0` 및 `skipped: 1`.

![빠른 시작 검증 출력](docs/assets/quickstart.png)

## 핵심 기능

- **요구 요소 및 제출일 점검(`PP-001`, `PP-002`)**: 체크리스트의 요구 표시(`是`, `Y`, `yes`, `true`, `要求`, `√`)를 기준으로 필수 요소의 제출 상태와 제출일을 확인합니다.
- **관리 문서 버전 검증(`PP-003`)**: 설계 기록, FMEA, 관리계획서, 공정흐름도, 치수 결과, MSA, PSW 등 관리 문서의 버전 표기를 검증합니다.
- **헤더 메타데이터 및 제출 레벨(`PP-004`, `PP-005`)**: `partNo`와 `level` 선언을 확인하고 고객사별 허용 레벨 목록 `values` 설정을 지원합니다.
- **플레이스홀더 검출 및 번호 중복 방지(`PP-006`, `PP-007`)**: 남아 있는 템플릿 플레이스홀더와 `elementNo` 중복을 식별합니다.

## 작동 방식

로컬 JSON/YAML PPAP 체크리스트(또는 인라인 `material` 객체)를 오프라인 읽기 전용으로 불러와 내장 또는 사용자 지정 YAML 규칙 세트로 7개 규칙을 평가하고, 심각도별 요약과 건너뜀 사유를 DSH 도구 카드로 반환합니다.

![dsh-ppap-check 워크플로 다이어그램](docs/assets/dsh-ppap-check-flow-v5-light.svg)

## 명령, 도구 및 UI

DeepSeek Harness에 1개의 읽기 전용 도구를 등록하고 구조화된 도구 카드를 표시합니다.

| 도구 | 필수 입력 | 출력 요약 |
|---|---|---|
| `ppap_check` | `file`(로컬 JSON/YAML 경로) 또는 `material`(구조화 객체) | `issueCount`, 심각도 집계(`error` / `warn` / `info`), 발견 항목, `skipped` 목록 |

전체 매개변수와 7개 규칙 표는 [docs/configuration.md](docs/configuration.md)에서 확인할 수 있습니다.

## 구성

기본 설정으로 6개 핵심 규칙이 즉시 동작합니다. 고객사 제출 레벨 검증(`PP-005`) 활성화나 규칙 조정 시 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`(기본값 `120000` ms)를 설정합니다.

```yaml
dsh-ppap-check:
  rulesFile: ./custom-ppap-rules.yaml
```

모든 구성 키와 사용자 지정 YAML 예시는 [docs/configuration.md](docs/configuration.md)를 참조하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **오프라인 읽기 전용**: `network: false`, `writes: []`, `external: []`을 선언하며 외부 포털 연결이나 로컬 파일 수정을 하지 않습니다.
- **상업 표준 매트릭스 미내장**: AIAG Level 1–5 필수 표를 내장하지 않고 입력 체크리스트의 요구 열을 그대로 사용합니다.
- **점검 범위**: 필드 완성도·버전·플레이스홀더만 점검하며 치수 측정 통계나 MSA·시험 성적서 결론은 검증하지 않습니다.
- **보안 정책**: 취약점 제보 절차는 [SECURITY.md](SECURITY.md)를 참고하세요.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`
- **플랫폼**: Windows, macOS, Linux (순수 ESM, 런타임 외부 의존성 없음)

## 확장 및 고급 활용

- **OEM별 제출 프로필 관리**: `rules/ppap-check.yaml`을 복사해 `PP-005`의 `values`에 허용 레벨(예: `Level 3`, `Level 4`)을 지정하고 `rulesFile`로 연결합니다.
- **제출 전 품질 점검 연계**: `dsh-fmea-table-check`, `dsh-spc-gbt-adapter`, `dsh-sop-sync-check`와 함께 활용할 수 있습니다.
- **문제 해결**: 스키마 및 플레이스홀더 매칭 세부 사항은 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)를 참조하세요.

## FAQ

**내장 규칙의 최고 심각도가 `error`가 아니라 `warn`인 이유는 무엇인가요?**
AIAG PPAP 매뉴얼은 저작권이 있는 상업 출판물이며 원문이 저장소에 포함되지 않으므로 모든 내장 규칙을 `warn` / `info`로 제한했습니다.

**`PP-005`가 기본적으로 건너뛰어지는 이유는 무엇인가요?**
OEM마다 제출 레벨 표기(`Level 3`, `L3` 등)가 달라 기본 `values`를 비워 오탐을 방지합니다.

**요구 여부 열에 자체 기호를 사용하는 경우 어떻게 하나요?**
사용자 지정 `rulesFile`에서 `PP-001`의 `conditionValues` 목록을 재정의해 기호를 추가할 수 있습니다.

## 생태계 및 상호운용성

`dsh-ppap-check`는 PerryLink의 DeepSeek Harness 플러그인 제품군에 속하며 `dsh-fmea-table-check`, `dsh-spc-gbt-adapter`, `dsh-sop-sync-check`와 연동됩니다. 전체 플러그인 목록은 [docs/family.md](docs/family.md)에 있습니다.

## 개발 및 라이선스

저장소 루트에서 의존성 설치, 빌드 및 전체 검증을 실행합니다.

```bash
pnpm install
pnpm run build
pnpm run check
```

변경 이력은 [CHANGELOG.md](CHANGELOG.md)를 참조하세요. [Apache-2.0](LICENSE) 라이선스로 배포됩니다.

<!-- automd:footer -->
<!-- /automd:footer -->
