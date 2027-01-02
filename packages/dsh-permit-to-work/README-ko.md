# dsh-permit-to-work

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

오프라인 작업허가(Permit-to-Work) 점검, 승인 기록 및 유효기간 판정용 DSH 플러그인(버전 `0.1.3`).

> `perrylink`가 유지 관리하는 독립 서드파티 플러그인입니다. DSH 코어 프로젝트나 EHS/MES 벤더와 제휴 관계가 아닙니다.

## 주요 기능

`dsh-permit-to-work`는 두 도구를 등록합니다:

- `permit_check`(읽기 전용): `permit`/`permitPath`와 선택적 `now`를 검사해 필수 필드, 고위험 작업(`hot-work`/`confined-space`/`working-at-height`/`electrical`/`excavation`/`lifting`, 영·중 별칭 지원) 통제 조치, 필수 승인(`area-authority`, `safety`) 및 유효기간을 확인하고 `ok`, `decision`, `phase`, `findings`, `missingControls`, `missingApprovals`, `summary`를 반환합니다.
- `permit_approve`: `permitPath`에 승인을 기록하고 `outPath`(생략 시 제자리 덮어쓰기)에 저장합니다. 중복 역할, 미래 시각 승인, 만료/종료 허가, 잘못된 날짜, 통제 조치 누락으로 차단된 허가는 거부합니다.

## 설치 및 요구 사항

```bash
dsh plugin --profile <name> add dsh-permit-to-work
```

모노레포 로컬 경로로 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-permit-to-work
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증)
- Node.js: `^24.22.3 || >=26.13.1`
- 권한: `tools:register`, `fs:read`, `fs:write`

## 빠른 시작

1. `permit_check`로 작업허가 JSON의 통제 조치, 승인, 유효기간을 점검합니다.
2. `permit_approve`로 구역 책임자와 안전 담당 승인을 기록합니다.

## 제한 사항 및 면책

- 체크리스트·기록 보조 도구일 뿐 공식 허가 발급 시스템이나 법적·안전 승인이 아닙니다.
- 내장 통제 목록과 역할은 부분 문자열 일치 예시이며 서명, 교육 이력, 가스 측정치, 사용자 인증 및 실시간 EHS/MES 연동을 제공하지 않습니다.

## 문서 및 라이선스

- [상세 참조](docs/DETAIL.md) · [마켓 개요 (EN)](docs/MARKET-en.md) · [마켓 개요 (ZH)](docs/MARKET-zh.md) · [스크린샷 스토리보드](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: Apache-2.0 ([LICENSE](LICENSE))
