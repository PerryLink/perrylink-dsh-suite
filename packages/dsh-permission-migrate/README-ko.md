# dsh-permission-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Claude Code의 `allow`/`deny`/`ask` 권한 규칙을 DSH 스타일 객체로 정적 변환·검증하는 읽기 전용 DSH 플러그인(버전 `0.1.3`).

> `perrylink`가 유지 관리하는 독립 서드파티 플러그인입니다. DSH 코어 프로젝트나 Anthropic / Claude Code와 제휴 관계가 아닙니다.

## 주요 기능

`dsh-permission-migrate`는 상태를 기록하거나 프로파일을 수정하지 않으며 두 도구를 등록합니다:

- `permission_migrate`: 인라인 `settings` 또는 `settingsPath`를 `{ action, tool, pattern, raw }` 객체로 변환하고 액션별 개수, 경고, `format: "json" | "yaml"` 출력을 반환합니다. `:*` 축약 표기를 유지하고 단독 도구명은 `pattern: "*"`로 매핑합니다.
- `permission_validate`: `rules`, `rulesPath` 또는 설정 입력을 검증해 알 수 없는 액션, 빈 필드, 비객체 항목, 동일 `tool(pattern)` 충돌(오류)과 `raw` 누락 및 중복 규칙(경고)을 보고합니다.

## 설치 및 요구 사항

```bash
dsh plugin --profile <name> add dsh-permission-migrate
```

모노레포 로컬 경로로 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-permission-migrate
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증)
- Node.js: `^24.22.3 || >=26.13.1`
- 권한: `tools:register`

## 빠른 시작

1. `permission_migrate`로 Claude Code 설정을 JSON/YAML 규칙 초안으로 변환합니다.
2. `permission_validate`로 빈 값·중복·충돌을 점검한 뒤 수동 검토 후 적용합니다.

## 제한 사항

- 정적 문법 변환기일 뿐 강제 집행 계층이 아니며 프로파일을 수정하지 않습니다.
- 대상 도구 존재 확인이나 hooks, sandbox, 환경 변수, 모델, MCP 설정 마이그레이션은 지원하지 않으며 충돌 탐지는 동일한 `tool(pattern)` 쌍에 한정됩니다.

## 문서 및 라이선스

- [상세 참조](docs/DETAIL.md) · [마켓 개요 (EN)](docs/MARKET-en.md) · [마켓 개요 (ZH)](docs/MARKET-zh.md) · [스크린샷 스토리보드](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: Apache-2.0 ([LICENSE](LICENSE))
