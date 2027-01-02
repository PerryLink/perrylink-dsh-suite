# dsh-run-trace

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 에이전트 실행 트레이스를 읽기 전용으로 요약하고 실패 원인을 분류하는 플러그인입니다. PerryLink 커뮤니티의 서드파티 플러그인이며 DSH 공식 프로젝트와 무관합니다.

- **버전**: `0.1.3`
- **호환성**: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`
- **권한**: `tools:register`
- **라이선스**: Apache-2.0

## 이 플러그인이 필요한 이유

긴 에이전트 트레이스를 줄 단위로 살펴보면 병목 도구, 토큰 사용량, 반복 실패 유형을 빠르게 파악하기 어렵습니다. `dsh-run-trace`는 트레이스 파일이나 인라인 이벤트를 읽기 전용으로 분석해 총합 지표, 가장 느린 도구 5개, 분류된 실패 목록을 바로 제공합니다.

## 주요 기능 및 도구

| 도구 | 용도 | 주요 입력 및 출력 |
| --- | --- | --- |
| `trace_summarize` | 소요 시간, 토큰, 도구 호출 및 상태 분포 요약 | `tracePath` 또는 인라인 `events`, 선택적 `limit`(최근 N건 유지) 입력; `total`, `durationMs`, `tokensIn`, `tokensOut`, `toolCalls`, `failures`, `byStatus`, 상위 5개 `slowestTools` 반환 |
| `trace_failures` | 실패 이벤트 추출 및 원인별 집계 | `tracePath` 또는 인라인 `events`, 선택적 `limit`(기본 `20`) 입력; 각 항목의 `category`(`timeout`/`permission`/`tool`/`model`/`context`/`unknown`)와 `byCategory` 반환 |

JSON 배열, `{ events }`, 단일 이벤트, JSONL을 지원하며 손상된 항목은 `malformed`로 집계 후 건너뜁니다.

## 설치 및 연결

```bash
dsh plugin --profile <name> add dsh-run-trace
```

로컬 모노레포 디렉터리에서 설치할 수도 있습니다:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-trace
```

## 빠른 시작 및 설정

1. **트레이스 요약**: `.dsh-run-trace/trace.jsonl`(또는 `tracePath`/`events`)에 대해 `trace_summarize`를 호출합니다.
2. **실패 분류**: `trace_failures`로 `timeout`/`permission`/`tool`/`model`/`context`/`unknown` 분포를 확인합니다.

기본 읽기 경로는 `.dsh-run-trace/trace.jsonl`(재정의 가능)이며 디스크에 아무것도 기록하지 않습니다.

## 경계, 보안 및 문서

- **키워드 기반 1차 분류**: 실패 분류는 키워드 매칭 기반 트리아지 힌트이며 근본 원인 분석이 아닙니다.
- **읽기 전용 범위**: 트레이스 수집, 부모/자식 스팬 연결, 공급자 청구 내역 조회를 수행하지 않으며 토큰 정확도는 트레이스 이벤트에 의존합니다.
- **추가 문서**: [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)를 참고하세요.
