# dsh-run-replay

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 에이전트 트레이스에서 재현 가능한 도구 호출 회귀 계획을 추출하고 SHA-256 결과 해시로 실제 실행을 비교하는 플러그인입니다. PerryLink 커뮤니티의 서드파티 플러그인이며 DSH 공식 프로젝트와 무관합니다.

- **버전**: `0.1.3`
- **호환성**: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`
- **권한**: `tools:register`, `fs:read`, `fs:write`
- **라이선스**: Apache-2.0

## 이 플러그인이 필요한 이유

에이전트 도구 체인을 회귀 검증하려면 과거 트레이스를 반복 점검 가능한 계획으로 고정하고 새 실행의 호출 순서와 결과가 유지되는지 확인해야 합니다. `dsh-run-replay`는 도구 단계와 정규화 SHA-256 해시를 추출한 뒤 실제 실행과 대조해 누락·순서 변경·불일치·예상치 못한 호출을 보고합니다.

## 주요 기능 및 도구

| 도구 | 용도 | 주요 입력 및 출력 |
| --- | --- | --- |
| `replay_plan` | 트레이스에서 재현용 도구 호출 계획 생성 | `tracePath` 또는 인라인 `events` 입력; `tool`, `eventIndex`, `ts`, `args`(`keys`/`chars`/`preview`/`hash`), `expected`(`status`/`resultHash`/`errorHash`) 포함 계획 반환; `dryRun: true`가 아니면 `.dsh-run-replay/plan.json` 기록 |
| `replay_diff` | 계획과 실제 도구 호출/이벤트 비교 | `planPath`/인라인 `plan`과 `actualPath`/인라인 `actual` 입력; `ok`, 집계 및 `missing`, `order`, `mismatch`, `unexpected` 목록 반환(기대 결과 해시가 있으나 실제 결과가 없으면 `missing-result`) |

JSON 배열, `{ events }`, 단일 이벤트 객체, JSONL을 지원하며 손상 항목은 집계 후 건너뜁니다. 해시는 키 정렬 JSON의 SHA-256입니다.

## 설치 및 연결

```bash
dsh plugin --profile <name> add dsh-run-replay
```

로컬 모노레포 디렉터리에서 설치할 수도 있습니다:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-replay
```

## 빠른 시작 및 설정

1. **계획 생성**: 기준 트레이스를 `.dsh-run-replay/trace.jsonl`에 두고(또는 `tracePath`/`events` 전달) `replay_plan`으로 `.dsh-run-replay/plan.json`을 만듭니다.
2. **실제 실행 비교**: 호출자가 도구를 실행해 `.dsh-run-replay/actual.json`에 저장한 뒤 `replay_diff`로 누락·순서·결과 차이를 확인합니다.

기본 상태 파일: `.dsh-run-replay/trace.jsonl`, `.dsh-run-replay/plan.json`, `.dsh-run-replay/actual.json`(모두 재정의 가능).

## 경계, 보안 및 문서

- **도구를 재실행하지 않음**: 계획 생성과 비교만 수행하며 실제 실행은 호출자 몫입니다. 환경 변수를 수집하거나 네트워크/DB 멱등성을 보장하지 않습니다.
- **구조 해시 한계**: 전체 인자가 아닌 요약만 저장하므로 계획만으로 호출을 복원할 수 없으며, JSON 타입 차이(`1` vs `"1"`)는 다른 해시가 됩니다.
- **추가 문서**: [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)를 참고하세요.
