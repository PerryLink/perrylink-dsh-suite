# dsh-ip-portfolio

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

특허·상표·저작권을 로컬 JSON으로 관리하고 누락 필드·날짜 논리·갱신 기간 점검 및 Markdown/CSV 리포트를 제공하는 DSH 플러그인.

> **비공식·비제휴 고지**: `dsh-ip-portfolio`는 PerryLink가 독립적으로 유지 관리하는 커뮤니티 플러그인이며, DSH 공식 프로젝트와 제휴하거나 공식 승인을 받지 않았습니다.

## 핵심 기능

- **자산 등록(`ip_add`)**: `patent`/`trademark`/`copyright` 자산을 추가합니다. `id` 생략 시 자동 생성, 중복 시 접미사를 붙이며 `status`는 `draft`/`pending`/`active`(기본)/`expired`/`abandoned`/`renewed`를 지원합니다.
- **완전성·갱신 점검(`ip_check`)**: 누락 필드, 잘못된 날짜, 날짜 순서 오류, 만료 자산, 설정 기간 내 갱신 예정 및 갱신일 누락을 탐지합니다.
- **리포트 내보내기(`ip_report`)**: 포트폴리오를 Markdown 또는 CSV로 렌더링하며 `outPath` 지정 시에만 파일로 저장합니다.
- **평문 JSON 대장**: 기본 저장 경로는 `.dsh-ip/portfolio.json`(`portfolioPath`로 재정의 가능)입니다.

## 설치

```bash
dsh plugin --profile <name> add dsh-ip-portfolio
```

모노레포 로컬 경로에서 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-ip-portfolio
```

## 도구 및 상태 파일

- **`ip_add` / `ip_check` / `ip_report`**: `.dsh-ip/portfolio.json`을 관리하며 필요 시 `outPath`로 Markdown/CSV 보고서를 저장합니다.

## 요구 사항 및 권한

- **DSH 버전**: `>=0.3.0-rc.4 <0.5.0-0` (검증 버전: `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 버전**: `0.1.2`
- **권한**: `tools:register`, `fs:read`, `fs:write`

## 사용 범위 및 라이선스

로컬 대장 및 갱신 알림 보조 도구일 뿐 법률 자문이 아닙니다. 공식 등록부 조회·권리 검증·갱신 출원을 수행하지 않으므로 모든 기한은 관할 기관에서 직접 확인해야 합니다. 라이선스는 Apache-2.0입니다.
