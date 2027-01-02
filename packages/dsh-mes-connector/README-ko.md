# dsh-mes-connector

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

평면 JSON 레코드를 위한 오프라인 MES/ERP 선언적 필드 매핑 및 검증 DSH 플러그인(버전 `0.1.2`).

> `perrylink`가 유지 관리하는 독립 서드파티 플러그인입니다. DSH 코어 프로젝트나 MES/ERP/SCADA 벤더와 제휴 관계가 아닙니다.

## 주요 기능

`dsh-mes-connector`는 상태를 저장하지 않으며 로컬 JSON만 처리하고 두 도구를 등록합니다:

- `mes_map`: `records`/`recordsPath`와 `mapping`/`mappingPath`를 받아 `ok`, `summary`, 변환된 `records`, `errors`, `mappingErrors`, `warnings`를 반환합니다. `direct`, `number`(쉼표 제거 후 JSON 숫자), `date`(UTC ISO 8601), `uppercase` 4종 변환을 지원하며 `sourceFields`/`targetFields`에 선언된 최상위 키만 매핑합니다(중복 타깃은 오류, 실행 시 첫 규칙 우선).
- `mes_validate`: 레코드를 건드리지 않고 인라인 `mapping` 구조만 검증해 `ok`, `errors`, `warnings`, `summary`를 반환합니다.

## 설치 및 요구 사항

```bash
dsh plugin --profile <name> add dsh-mes-connector
```

모노레포 로컬 경로로 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-mes-connector
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증)
- Node.js: `^24.22.3 || >=26.13.1`
- 권한: `tools:register`

## 빠른 시작

1. `mes_validate`로 선언적 매핑 규칙을 점검합니다.
2. `mes_map`으로 로컬 JSON 레코드를 변환하고 행 오류/경고를 확인합니다.

## 제한 사항

- 오프라인 매핑·검증 도우미일 뿐 실시간 MES/ERP/SCADA/OPC 연결, 인증, 네트워크 전송을 수행하지 않습니다.
- 최상위 키만 지원하며 중첩 객체/배열 경로, 벤더 스키마 탐색, 단위 변환 및 통화 기호 파싱을 지원하지 않습니다.

## 문서 및 라이선스

- [상세 참조](docs/DETAIL.md) · [마켓 개요 (EN)](docs/MARKET-en.md) · [마켓 개요 (ZH)](docs/MARKET-zh.md) · [스크린샷 스토리보드](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: Apache-2.0 ([LICENSE](LICENSE))
