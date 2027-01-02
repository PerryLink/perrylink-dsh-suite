# dsh-scheduler-plus

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 공식 DSH `schedule` 도구 위에 얹는 간격 작업 원장 플러그인으로 의존성, 재시도 및 2단계 디스패치 추적을 제공합니다. PerryLink 커뮤니티의 서드파티 플러그인이며 DSH 공식 프로젝트와 무관합니다.

- **버전**: `0.1.2`
- **호환성**: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`
- **권한**: `tools:register`, `fs:read`, `fs:write`
- **라이선스**: Apache-2.0

## 이 플러그인이 필요한 이유

공식 `schedule`은 알림과 프롬프트 예약에 적합하지만, 연쇄 데이터·리포트 파이프라인에는 작업 의존성, 재시도 한도, 명시적 디스패치 기록이 필요합니다. `dsh-scheduler-plus`는 공식 예약 작업을 건드리지 않고 독립된 로컬 JSON 원장으로 이를 관리합니다.

## 주요 기능 및 도구

| 도구 | 용도 | 주요 입력 및 출력 |
| --- | --- | --- |
| `job_add` | 원장에 간격 작업 추가 | `{ intervalMinutes, command, dependsOn, retries }` 입력; 기본 `id`는 명령에서 파생하며 중복 `id` 거부 |
| `job_list` | 전체 작업 상태 및 차단 요인 조회 | 상태(`pending`/`ok`/`running`/`failed`/`done`), 다음 실행 시각, 도래 여부, 블로커, 실패 횟수 반환 |
| `job_run` | 2단계 디스패치 및 결과 기록 | 첫 호출에서 도래 명령을 반환하고 `running`으로 표시; `id`와 `result: "ok" | "failed"`로 재호출해 결과를 기록하고 다음 실행 예약; `id` 지정 시 미래 예정 작업도 즉시 디스패치 |

의존성은 최소 1회 완료(`ok` 또는 `done`)되면 충족됩니다. 실패 시 재시도 1회를 소모하며 한도를 다 쓰면 `failed` 상태가 되어 원장을 직접 수정할 때까지 도래 대상에서 제외됩니다.

## 설치 및 연결

```bash
dsh plugin --profile <name> add dsh-scheduler-plus
```

로컬 모노레포 디렉터리에서 설치할 수도 있습니다:

```bash
dsh plugin --profile <name> add ./packages/dsh-scheduler-plus
```

## 빠른 시작 및 설정

1. **연쇄 작업 등록**: `job_add`로 `dependsOn`과 `retries`를 지정해 `.dsh-jobs/jobs.json`에 등록합니다.
2. **2단계 디스패치 및 보고**: `job_run`으로 도래 명령을 받아 실행한 뒤 `job_run { id, result: "ok" | "failed" }`로 결과를 기록합니다.

기본 원장 파일: `.dsh-jobs/jobs.json` (`{ "version": 1, "jobs": [...] }`).

## 경계, 보안 및 문서

- **공식 `schedule`과 완전 분리**: 공식 예약 항목을 조회·수정·일시정지·취소하지 않습니다.
- **프로세스 실행 및 백그라운드 타이머 없음**: `job_run`은 명령 반환과 결과 기록만 수행하며 셸을 호출하지 않습니다. 도래 여부는 호출 시 계산되며 충돌로 `running`에 남은 작업은 `job_run { id, result: "failed" }`로 해제합니다. 잠금·다중 호스트 조정·cron 파서는 지원하지 않습니다.
- **추가 문서**: [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)를 참고하세요.
