# dsh-clinical-pathway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 임상 경로(Clinical Pathway) 점검 플러그인.** 표준 경로와 실제 수행 기록을 비교해 완료율, 단계 순서, 일수 편차를 점검하고 미기재 변이 사유에 자리 표시자를 남깁니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관합니다**.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-clinical-pathway
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-clinical-pathway
```

대화에서 다음과 같이 실행합니다:

> `pathway_check`로 `./data/pathway.json`과 `./data/actual.json`의 완료율과 순서를 점검하고, `pathway_variance`로 일수 편차를 계산해 주세요.

제거:

```bash
dsh plugin --profile <name> remove dsh-clinical-pathway
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `pathway_check` | 완료율·누락·순서 충돌 점검 | `pathway`/`pathwayPath`, `actual`/`actualPath` 입력; 완료·누락·선택 누락·예상 외 항목, `orderIssues`, 지연 단계, 완료율, `ok` 반환 |
| `pathway_variance` | 예정 일수 대비 편차 및 사유 자리 표시자 집계 | `pathway`/`pathwayPath`, `actual`/`actualPath`, 선택 `toleranceDays`(기본 `0`) 입력; `on-time`/`delayed`/`early`, `reasonPlaceholder`, `unexplained`, `totalDeviationDays`, `totalDelayDays` 반환 |

## 점검 규칙 및 한계

- **판정 기준**: 필수 단계 누락, 순서 모순, 알 수 없는 `stepId`가 있으면 `ok: false`를 반환합니다. 단순 지연만으로는 `ok`가 `false`가 되지 않습니다.
- **일수 편차와 사유**: Day 0 기준으로 예정 일수를 계산하며, 사유가 비어 있으면 `reasonPlaceholder: "<variance reason not recorded>"`를 채우고 `unexplained`를 증가시킵니다. 부호 포함 `totalDeviationDays`와 양수 지연 `totalDelayDays`를 분리합니다.
- **적용 범위**: 행정 기록 편차 점검 전용이며 임상 판단이나 의료 조언이 **아닙니다**. 분기 경로나 교대 달력은 지원하지 않습니다.

## 호환성 및 보안

- **호스트·런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처·권한**: Host-only, 무상태 읽기 전용, 외부 네트워크 호출 없음(`tools:register`만 선언).
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md), [`docs/MARKET-en.md`](docs/MARKET-en.md).

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0 ([`LICENSE`](LICENSE)).
