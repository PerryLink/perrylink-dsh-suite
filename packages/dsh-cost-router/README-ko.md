# dsh-cost-router

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 로컬 모델 비용 라우팅·장부 플러그인.** 가격/품질 정책과 잔여 예산에 따라 적합한 모델과 예상 비용을 선택하고 로컬 JSONL 로그에 추가 기록합니다. 모델을 직접 호출하거나 자격 증명을 읽거나 프로필을 변경하지 않습니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관합니다**.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-cost-router
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-cost-router
```

대화에서 다음과 같이 실행합니다:

> `route_model`로 `complexity: "high"`와 잔여 예산에 맞는 모델을 고르고 `cost_record`로 예상 비용을 기록해 주세요.

제거:

```bash
dsh plugin --profile <name> remove dsh-cost-router
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `route_model` | 품질 수준과 잔여 예산 기준 모델 추천 | `tokensIn`, `tokensOut`, `complexity`(`low`/`medium`/`high` → 2/3/4 또는 1–5), `budgetLeft`, 선택 `policyPath`; `model`, `estimatedCost`, `reason`, `alternatives` 반환 |
| `cost_record` | 정책 단가로 비용 산정 후 JSONL 추가 | `model`, `tokensIn`, `tokensOut`, 선택 `recordsPath`/`policyPath`; 1,000토큰 단가 적용(미등록 모델은 `0` 및 미책정 표시) |

## 정책, 상태 파일 및 한계

- **라우팅 우선순위**: 품질 기준과 예산을 만족하는 최저가 모델 → 예산 내 최고 품질 모델 → 초과 사유를 명시한 최저가 모델 순으로 선택하며, 모델 목록이 비어 있으면 `default`(비용 `0`)를 반환합니다.
- **상태 파일**: `.dsh-cost/policy.json`(미존재 시 빈 정책)과 `.dsh-cost/records.jsonl`(추가 전용 로그), 호출별 경로 재정의 가능. 통화 환산 없음.
- **적용 범위**: 가격·품질 점수는 사용자 휴리스틱이며 실시간 견적이 아닙니다. 공급자 측 예산 강제, 호출 가로채기, 누적 지출 자동 차감 및 위변조 서명은 지원하지 않습니다.

## 호환성 및 보안

- **호스트·런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처·권한**: Host-only, 외부 네트워크 호출 없음(`tools:register`, `fs:read`, `fs:write` 선언).
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md), [`docs/MARKET-en.md`](docs/MARKET-en.md).

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0 ([`LICENSE`](LICENSE)).
