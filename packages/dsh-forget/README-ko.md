# dsh-forget

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH용 로컬 데이터 보존·잊혀질 권리 규칙 실행기(JSON / JSONL 레코드의 삭제·마스킹 계획 및 적용).

> **비공식·비제휴 고지**: `dsh-forget`는 PerryLink가 독립적으로 유지 관리하는 커뮤니티 플러그인이며, DSH 공식 프로젝트와 제휴하거나 공식 승인을 받지 않았습니다.

## 핵심 기능

- **삭제·마스킹 계획 시뮬레이션(`forget_plan`)**: 읽기 전용으로 규칙을 평가하여 레코드별 액션(`delete` / `redact` / `keep`), 건수 통계, `ageDays`, 일치 규칙 ID를 반환합니다.
- **드라이런 기본 적용(`forget_apply`)**: 기본값 `dryRun: true`로 동작하며, `dryRun: false`일 때만 기본 경로 `.dsh-forget/records.applied.json`에 기록하고 원본 파일 덮어쓰기는 거부합니다.
- **우선 일치 규칙 평가**: 첫 번째 일치 규칙을 적용하므로 `keep` 규칙으로 예외를 지정할 수 있습니다. `match.type`은 문자열·배열·생략을 지원하며, `olderThanDays`는 `now` 대비 `>=` 조건으로 비교합니다(파싱 불가 타임스탬프는 불일치, `ageDays: -1`).
- **메타데이터 보존 마스킹**: `redact`는 `id`, `type`, 타임스탬프, `tags`, `tenant`를 유지하고 나머지 필드를 `[REDACTED]`로 치환하며 `redactedFields`를 기록합니다.

## 설치

```bash
dsh plugin --profile <name> add dsh-forget
```

모노레포 로컬 경로에서 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-forget
```

## 도구 및 상태 파일

- **`forget_plan`**: JSON 배열, `{ "records": [...] }`, 단일 객체 또는 JSONL 입력을 분석해 계획 결과를 반환합니다.
- **`forget_apply`**: 규칙을 적용해 결과 파일을 생성합니다. 기본 상태 파일은 `.dsh-forget/rules.json`, `.dsh-forget/records.json`, `.dsh-forget/records.applied.json`입니다.

## 요구 사항 및 권한

- **DSH 버전**: `>=0.3.0-rc.4 <0.5.0-0` (검증 버전: `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 버전**: `0.1.3`
- **권한**: `tools:register`, `fs:read`, `fs:write`

## 사용 범위 및 라이선스

본 플러그인은 로컬 레코드 변환 도구일 뿐이며 백업·스냅샷·로그에 대한 영구 파기나 법적 준수를 보장하지 않습니다. 라이선스는 Apache-2.0입니다.
