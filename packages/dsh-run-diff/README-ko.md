# dsh-run-diff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 두 실행 기록 간의 단계 수, 토큰, 소요 시간, 도구 호출 및 실패 변화를 비교하는 읽기 전용 집계 디프 플러그인입니다. PerryLink 커뮤니티의 서드파티 플러그인이며 DSH 공식 프로젝트와 무관합니다.

- **버전**: `0.1.2`
- **호환성**: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`
- **권한**: `tools:register`
- **라이선스**: Apache-2.0

## 이 플러그인이 필요한 이유

프롬프트를 수정하거나 모델·도구 구성을 바꾼 뒤 원시 트레이스 파일 두 개를 직접 대조하기는 어렵습니다. `dsh-run-diff`는 인라인 배열, `{ events }`, JSON, JSONL을 읽기 전용으로 비교해 핵심 지표 증감과 절댓값 변화순 `topChanges`를 바로 보여줍니다.

## 주요 기능 및 도구

| 도구 | 용도 | 주요 입력 및 출력 |
| --- | --- | --- |
| `diff_runs` | 두 실행의 집계 지표, 도구 분포 및 실패 변화 비교 | `a`/`aPath`와 `b`/`bPath`(기본 `.dsh-run-diff/a.json`, `.dsh-run-diff/b.json`) 입력; `steps`, `tokensIn`, `tokensOut`, `durationMs` 변화량, `tools.{added,removed,changed,unchanged}`, `failures.{added,removed,changed}`, 절대 변화량순 `topChanges` 반환 |

내결함성: 파싱할 수 없는 JSONL 줄은 비교를 중단하지 않고 `malformed`로 집계하며, 음수나 비숫자 값은 `0`으로 처리합니다.

## 설치 및 연결

```bash
dsh plugin --profile <name> add dsh-run-diff
```

로컬 모노레포 디렉터리에서 설치할 수도 있습니다:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-diff
```

## 빠른 시작 및 설정

1. **기본 파일 비교**: 기준 실행과 비교 실행을 `.dsh-run-diff/a.json`, `.dsh-run-diff/b.json`에 두고 `diff_runs`를 호출합니다.
2. **사용자 지정 입력**: `a`/`aPath`와 `b`/`bPath`에 JSON, JSONL, 배열 또는 `{ events }`를 전달해 지표 증감과 `topChanges`를 확인합니다.

전역 설정이 필요 없는 순수 읽기 전용 도구이며 디스크에 상태를 기록하지 않습니다.

## 경계, 보안 및 문서

- **집계 통계 비교 전용**: 트레이스를 재실행·재개하지 않으며, 이벤트 ID 매칭, 타임스탬프 정렬, 프롬프트/출력 텍스트 디프, 도구별 토큰 귀속, 회귀 판정을 수행하지 않습니다.
- **무쓰기 안전성**: 전달된 입력만 읽고 원본 트레이스를 수정하지 않습니다.
- **추가 문서**: [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)를 참고하세요.
