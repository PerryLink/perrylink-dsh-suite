# dsh-run-alert

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 실행 메트릭 스냅샷에 대한 읽기 전용 단일 시점 알림 평가 및 규칙 검증 플러그인입니다. PerryLink 커뮤니티의 서드파티 플러그인이며 DSH 공식 프로젝트와 무관합니다.

- **버전**: `0.1.3`
- **호환성**: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`
- **권한**: `tools:register`
- **라이선스**: Apache-2.0

## 이 플러그인이 필요한 이유

배치 실행이나 CI 점검 직후 별도의 모니터링 스택 없이 실패율, 비용, 소요 시간, 토큰 사용량이 임계치를 넘었는지 확인하고 싶을 때 유용합니다. `dsh-run-alert`는 `.dsh-alert/rules.json`을 읽기 전용으로 불러와 `metrics`의 최근 윈도우 평균을 단일 시점에서 평가하고, 발동·미발동(사유 포함)·유효하지 않은 규칙을 분리해 보고합니다.

## 주요 기능 및 도구

| 도구 | 용도 | 주요 입력 및 출력 |
| --- | --- | --- |
| `alert_check` | 규칙 집합으로 실행 메트릭 스냅샷 평가 | `metrics`(스칼라, 배열, `{ values }`, `{ samples }`)와 선택적 규칙 경로 입력; `triggered`, 사유가 포함된 `untriggered`, 비치명적으로 건너뛴 `invalid`, `summary` 반환 |
| `alert_rules` | 규칙 파일 목록 조회 또는 검증 | `action: "list"` 또는 `"validate"` 입력; 규칙 목록 또는 검증 결과 반환 |

지원 규칙 필드: `metric`(`failureRate` 0–1, `cost`, `durationMs`, `tokens`), `op`(`>`, `<`, `>=`), 유한 수치 `threshold`, 양의 정수 `window`(기본 `1`, 마지막 `window`개 숫자 샘플의 평균 계산; 스칼라는 항상 `samples: 1`). 잘못된 규칙은 사유와 함께 건너뛰며 전체 평가를 중단하지 않습니다.

## 설치 및 연결

```bash
dsh plugin --profile <name> add dsh-run-alert
```

로컬 모노레포 디렉터리에서 설치할 수도 있습니다:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-alert
```

## 빠른 시작 및 설정

1. **규칙 검증**: `.dsh-alert/rules.json`을 작성하고 `alert_rules`(`action: "validate"` 또는 `"list"`)로 점검합니다.
2. **알림 평가 실행**: `alert_check`에 실행 `metrics` 스냅샷을 전달해 `triggered`, `untriggered`, `invalid`, `summary`를 확인합니다.

`.dsh-alert/rules.json`을 읽기 전용으로 읽으며(파일 누락·손상 시 해석된 경로를 포함한 오류 발생) 디스크에 아무것도 기록하지 않습니다.

## 경계, 보안 및 문서

- **단일 시점 평가 전용**: 이력 저장, 쿨다운, 중복 제거, 히스테리시스 및 최댓값/백분위(max/percentile) 규칙을 지원하지 않습니다.
- **외부 알림 미발송**: Slack, 이메일, 웹훅으로 알림을 보내지 않으며 구조화된 평가 결과만 반환합니다.
- **추가 문서**: [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)를 참고하세요.
