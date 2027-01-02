# @perrylink/dsh-pia-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

개인정보 처리 계획의 PIPL/GDPR 프라이버시 영향 사전 스크리닝 및 8항목 체크리스트용 DSH 플러그인(패키지 `@perrylink/dsh-pia-review`, 버전 `0.1.1`).

> `perrylink`가 유지 관리하는 독립 서드파티 플러그인입니다. DSH 코어 프로젝트나 규제 기관·로펌과 제휴 관계가 아닙니다.

## 주요 기능

`@perrylink/dsh-pia-review`는 상태를 기록하거나 네트워크를 호출하지 않으며(선택적 `inputPath`만 읽기) 두 도구를 등록합니다:

- `privacy_assess`: `input`/`inputPath`(`dataTypes`, `purpose`, `retentionDays`, `crossBorder`, `consent`, `thirdParties`)를 분석해 `risk`, `score`, `findings`, `missingControls`, `recommendations`, `summary`를 반환합니다. 필수 항목 누락, 민감정보 별도 동의 부재, 국외 이전 메커니즘 누락, 제3자 DPA 미비, DPIA 트리거를 점검합니다.
- `privacy_checklist`: 요청 증빙과 법적 근거가 포함된 8항목 체크리스트를 반환합니다.

## 설치 및 요구 사항

```bash
dsh plugin --profile <name> add @perrylink/dsh-pia-review
```

모노레포 로컬 경로로 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-pia-review
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증)
- Node.js: `^24.22.3 || >=26.13.1`
- 권한: `tools:register`

## 빠른 시작

1. `privacy_assess`로 개인정보 처리 계획 JSON의 위험 요소와 누락 통제를 확인합니다.
2. `privacy_checklist`로 법무·DPO 검토 전 준비할 증빙을 정리합니다.

## 제한 사항 및 면책

- 사전 스크리닝 보조 도구일 뿐 법률 자문이나 PIPL/GDPR 준수 인증이 아닙니다.
- 입력 필드와 키워드 기반 휴리스틱으로 동작하므로 실제 동의 기록·계약·보안 조치를 검증하지 않습니다. 실제 처리 활동은 전문 변호사나 DPO와 상의하십시오.

## 문서 및 라이선스

- [상세 참조](docs/DETAIL.md) · [마켓 개요 (EN)](docs/MARKET-en.md) · [마켓 개요 (ZH)](docs/MARKET-zh.md) · [스크린샷 스토리보드](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: Apache-2.0 ([LICENSE](LICENSE))
