# dsh-claim-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 의료·보험 청구 사전 검토 체크리스트 플러그인.** 필수 서류, 청구 유형, 금액 범위, 날짜 논리 및 진단 일치 여부를 결정론적으로 점검하고 일괄 요약을 제공합니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관**합니다.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-claim-review
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-claim-review
```

대화에서 청구 건을 사전 검토하세요:

> `claim_check`로 `./claims/claim-001.json`의 필수 서류·금액 범위·진단 코드를 확인하고 `claim_summary`로 전체 배치 통과율을 요약해 주세요.

플러그인 제거:

```bash
dsh plugin --profile <name> remove dsh-claim-review
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `claim_check` | 단일 청구 사전 점검 | `claim` / `claimPath` 및 선택 `rules` / `rulesPath` 입력; `critical` / `high` / `medium` 발견 시 `ok: false` 반환 |
| `claim_summary` | 일괄 청구 요약 통계 | `claims` / `claimsPath` 입력; 통과율·심각도 분포·이상 항목 집계 출력 |

## 규칙 및 경계

- **구성 가능 규칙**: `requiredDocuments`, `allowedTypes`, `requireDiagnosis`, `diagnosisPatterns`, `diagnosisWhitelist`, `minAmount`, `maxAmount`, `maxSubmissionLagDays` 지원.
- **심각도 판정**: `critical`, `high`, `medium` 항목이 하나라도 있으면 `ok: false`를 반환합니다.
- **범위 고지**: 결정론적 **사전 검토 체크리스트** 전용이며 보험 지급 심사 판정이 아닙니다. 중복·위변조 탐지는 `dsh-fraud`와 함께 사용하세요.

## 호환성 및 보안 경계

- **호스트 및 런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.1-alpha.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처 및 권한**: 순수 Host-only, 무상태 읽기 전용, 외부 통신 없음, `tools:register`만 선언.
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md) 및 [`docs/MARKET-en.md`](docs/MARKET-en.md) 참고.

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0([`LICENSE`](LICENSE)).
