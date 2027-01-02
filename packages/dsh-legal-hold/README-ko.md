# dsh-legal-hold

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

로컬 법적 보전(Legal Hold) 대장 등록, 완결성 점검 및 해제 기록용 DSH 플러그인(버전 `0.1.3`).

> `perrylink`가 유지 관리하는 독립 서드파티 플러그인입니다. DSH 코어 프로젝트나 e-Discovery 플랫폼과 제휴 관계가 아닙니다.

## 주요 기능

`dsh-legal-hold`는 `.dsh-legal-hold/holds.json`(`{ "version": 1, "holds": [] }`, `path`로 재정의 가능)에 보전 기록을 저장하며 세 도구를 등록합니다:

- `hold_create`: `{ id, matter, custodians, sources, startedAt, releasedAt, status, notes }` 레코드를 생성해 대장에 추가합니다.
- `hold_check`: 인라인 항목, 특정 `id` 또는 전체 저장 항목을 점검하여 `missing-matter`, `missing-custodians`, `missing-sources`, `missing-startedAt`, `invalid-startedAt`를 보고합니다.
- `hold_release`: 저장된 보전 항목에 해제 시각과 선택적 메모를 기록합니다(멱등).

## 설치 및 요구 사항

```bash
dsh plugin --profile <name> add dsh-legal-hold
```

모노레포 로컬 경로로 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-legal-hold
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증)
- Node.js: `^24.22.3 || >=26.13.1`
- 권한: `tools:register`, `fs:read`, `fs:write`

## 빠른 시작

1. `hold_create`로 사안(`matter`), 보관인(`custodians`), 데이터 소스(`sources`), 시작 시각을 등록합니다.
2. `hold_check`로 필수 필드 누락 및 날짜 오류를 점검합니다.
3. 보전 종료 시 `hold_release`로 해제 이력을 남깁니다.

## 제한 사항 및 면책

- 단순 로컬 기록 보조 도구이며 법률 자문이나 증거 보전 시스템이 아닙니다.
- 실제 보전 집행, 보관인 통지, 데이터 동결, 파일 잠금 또는 감사 추적 기능을 제공하지 않습니다.

## 문서 및 라이선스

- [상세 참조](docs/DETAIL.md) · [마켓 개요 (EN)](docs/MARKET-en.md) · [마켓 개요 (ZH)](docs/MARKET-zh.md) · [스크린샷 스토리보드](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: Apache-2.0 ([LICENSE](LICENSE))
