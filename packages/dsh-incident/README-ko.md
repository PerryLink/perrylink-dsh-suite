# dsh-incident

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

심각도 별칭 정규화와 MTTR 집계를 지원하는 DSH용 단일 파일 로컬 인시던트 대장 및 Markdown 리포터.

> **비공식·비제휴 고지**: `dsh-incident`는 PerryLink가 독립적으로 유지 관리하는 커뮤니티 플러그인이며, DSH 공식 프로젝트와 제휴하거나 공식 승인을 받지 않았습니다.

## 핵심 기능

- **인시던트 등록(`incident_open`)**: `title`, 선택적 `id`(자동 `INC-N`), `severity`, `status`, 타임스탬프, `rootCause`, `timeline`, `actions`를 기록합니다.
- **인시던트 업데이트(`incident_update`)**: `id` 기준으로 `status`/`severity`/`rootCause`/타임스탬프는 교체하고 `timeline`/`actions`는 추가합니다. `resolved`로 전환 시 `resolvedAt`이 자동 입력되며 벗어나면 비워집니다.
- **Markdown 리포트 및 MTTR(`incident_report`)**: 단일 `id` 또는 전체 대장(심각도별 건수 및 MTTR 포함)을 Markdown으로 생성하고 선택적 `outPath`에 저장합니다.
- **별칭 및 MTTR 계산**: `sev1`–`sev4` → `critical`/`high`/`medium`/`low`, `closed`/`fixed` → `resolved`, `triage`/`ack` → `investigating`으로 정규화합니다. MTTR은 파싱 가능한 타임스탬프를 가진 `resolved` 항목의 `resolvedAt - startedAt`(`startedAt` 부재 시 `detectedAt`) 평균입니다.

## 설치

```bash
dsh plugin --profile <name> add dsh-incident
```

모노레포 로컬 경로에서 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-incident
```

## 도구 및 상태 파일

- **`incident_open` / `incident_update` / `incident_report`**: 단일 로컬 대장 `.dsh-incident/incidents.json`을 관리하며 필요 시 `outPath`로 Markdown 보고서를 내보냅니다.

## 요구 사항 및 권한

- **DSH 버전**: `>=0.3.0-rc.4 <0.5.0-0` (검증 버전: `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 버전**: `0.1.2`
- **권한**: `tools:register`, `fs:read`, `fs:write`

## 사용 범위 및 라이선스

동시성 제어가 없는 단일 파일 로컬 대장(동시 쓰기 시 덮어쓰기 가능)이며 PagerDuty·Jira·알림 시스템과 연동되거나 호출하지 않고 타임스탬프 시간대 정규화도 수행하지 않습니다. 라이선스는 Apache-2.0입니다.
