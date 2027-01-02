# dsh-litigation-timeline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

소송 문서 텍스트에서 날짜 이벤트 추출, 단계 공백 분석 및 Markdown/CSV 내보내기를 지원하는 DSH 플러그인(버전 `0.1.3`).

> `perrylink`가 유지 관리하는 독립 서드파티 플러그인입니다. DSH 코어 프로젝트나 법원 사건 시스템과 제휴 관계가 아닙니다.

## 주요 기능

`dsh-litigation-timeline`은 기본적으로 상태를 저장하지 않으며(`outputPath` 지정 시에만 기록) 세 도구를 등록합니다:

- `timeline_extract`: `text` 또는 `textPath`를 스캔해 `{ date, text, raw, line, index }`를 시간순으로 반환합니다. `2026-01-02`, `2026年1月2日`, `Jan 2, 2026`, `2 January 2026`을 파싱하고 `2026-02-30` 같은 잘못된 날짜를 건너뛰며 한 줄의 복수 날짜를 분리합니다.
- `timeline_gaps`: `timeline`/`timelinePath`와 선택적 `stages`로 연속 간격, 최대 간격, 일치/누락 단계, 단계 커버리지를 계산합니다(기본 단계: `filing`/`service`/`answer`/`discovery`/`trial`/`judgment` 및 중국어 별칭).
- `timeline_export`: `md` 또는 `csv`로 내보내며 `outputPath`가 있을 때만 상위 디렉터리 생성 후 저장합니다. CSV 수식 시작 셀에는 `'` 접두어를 붙입니다.

## 설치 및 요구 사항

```bash
dsh plugin --profile <name> add dsh-litigation-timeline
```

모노레포 로컬 경로로 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-litigation-timeline
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증)
- Node.js: `^24.22.3 || >=26.13.1`
- 권한: `tools:register`, `fs:read`, `fs:write`

## 빠른 시작

1. `timeline_extract`로 사건 메모나 파일에서 날짜 이벤트를 추출합니다.
2. `timeline_gaps`로 단계 누락과 최대 간격을 확인합니다.
3. `timeline_export`로 Markdown 또는 CSV를 생성합니다.

## 제한 사항 및 면책

- 줄 단위·명시 날짜 기반 초안 작성 보조 도구이며 법률 자문이나 법원 사건부가 아닙니다.
- 상대 날짜, 날짜 범위, 법정 기한 규칙은 처리하지 않으며 키워드 기반 단계 매칭과 달력 일수 간격만 계산합니다.

## 문서 및 라이선스

- [상세 참조](docs/DETAIL.md) · [마켓 개요 (EN)](docs/MARKET-en.md) · [마켓 개요 (ZH)](docs/MARKET-zh.md) · [스크린샷 스토리보드](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: Apache-2.0 ([LICENSE](LICENSE))
