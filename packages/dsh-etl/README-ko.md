# dsh-etl

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 선언적 ETL 파이프라인 계획·실행 원장·리니지 플러그인.** 의존성 그래프를 위상 정렬하고 순환을 탐지하며, 로컬 JSONL 실행 원장을 기록하고 출력-입력 리니지를 조회합니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관합니다**.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-etl
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-etl
```

대화에서 다음과 같이 실행합니다:

> `etl_plan`으로 `.dsh-etl/pipelines.json`의 의존 순서를 검증하고 `etl_lineage`로 리니지를 조회해 주세요.

제거:

```bash
dsh plugin --profile <name> remove dsh-etl
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `etl_plan` | 파이프라인 정규화·위상 정렬·의존성 검증 | 파이프라인 또는 `.dsh-etl/pipelines.json`(선택 `pipelineId`); 실행 순서와 순환/오류 반환 |
| `etl_run` | 기본 no-op 핸들러로 실행 후 원장 기록 | 파이프라인, 선택 `dryRun`; 단계별 상태를 `.dsh-etl/runs.jsonl`에 추가(`dryRun: true` 제외) |
| `etl_lineage` | 노드 및 의존/데이터 리니지 엣지 반환 | 파이프라인 노드, 의존성 엣지, 출력-입력 엣지 반환 |

## 상태 파일 및 한계

- **기본 상태 파일**: `.dsh-etl/pipelines.json` 및 `.dsh-etl/runs.jsonl`.
- **실행 엔진 아님**: 실제 데이터셋을 읽거나 변환·적재하지 않으며 데이터 웨어하우스 연결, 스케줄링, 재시도, 병렬 실행을 지원하지 않습니다.
- **적용 범위**: `etl_run`은 내장 no-op 핸들러로 성공 기록만 남기며 입출력 경로는 불투명 문자열로 취급됩니다.

## 호환성 및 보안

- **호스트·런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처·권한**: Host-only, 외부 네트워크 호출 없음(`tools:register`, `fs:read`, `fs:write` 선언).
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md), [`docs/MARKET-en.md`](docs/MARKET-en.md).

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0 ([`LICENSE`](LICENSE)).
