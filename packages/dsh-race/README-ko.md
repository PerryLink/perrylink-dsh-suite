# dsh-race

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 다중 모델 비교 평가(Model Race)를 위한 읽기 전용 실행 계획 및 가중 루브릭 채점 플러그인입니다. PerryLink 커뮤니티의 서드파티 플러그인이며 DSH 공식 프로젝트와 무관합니다.

- **버전**: `0.1.3`
- **호환성**: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`
- **권한**: `tools:register`
- **라이선스**: Apache-2.0

## 이 플러그인이 필요한 이유

여러 모델을 나란히 평가하기 전에는 모델 × 프롬프트 조합 규모와 추상 비용 예산을 먼저 계산해야 하며, 평가 후에는 일관된 가중 루브릭으로 우승 모델과 점수 차이를 결정해야 합니다. `dsh-race`는 계획 전개와 채점을 읽기 전용 로컬 도구로 깔끔하게 분리합니다.

## 주요 기능 및 도구

| 도구 | 용도 | 주요 입력 및 출력 |
| --- | --- | --- |
| `race_plan` | 레이스 정의를 모델 × 프롬프트 실행 목록으로 전개하고 비용 요약 | 인라인 `race` 또는 `path`(기본 `.dsh-race/races.json`) 입력; `prompts` 생략 시 `task` 텍스트 사용; 실행당 비용, 예상 총비용, 최저 비용 모델, 최고 품질 모델 반환 |
| `race_score` | 가중 루브릭 기준으로 각 모델 점수 계산 및 순위 산정 | `{ model, scores }` 목록과 `{ criteria }` 또는 `{ weights, max }` 입력; `0..max` 범위 클램프, 누락·비숫자는 `0` 처리, 동점 시 낮은 `cost` 다음 모델명 순으로 결정; `winner`, `gap`, `ties`, 누락 모델 반환 |

## 설치 및 연결

```bash
dsh plugin --profile <name> add dsh-race
```

로컬 모노레포 디렉터리에서 설치할 수도 있습니다:

```bash
dsh plugin --profile <name> add ./packages/dsh-race
```

## 빠른 시작 및 설정

1. **실행 매트릭스 계획**: `.dsh-race/races.json`(또는 `path`/인라인 `race`)을 준비해 `race_plan`으로 실행 목록과 예상 총비용을 확인합니다.
2. **가중 루브릭 채점**: 평가 결과를 `race_score`에 전달해 우승 모델, 점수 차, 동점 여부 및 누락 모델을 산출합니다.

기본으로 `.dsh-race/races.json`을 읽기 전용으로 참조하며 디스크에 아무것도 기록하지 않습니다.

## 경계, 보안 및 문서

- **계획 및 채점 전용**: 모델 라우터가 아닙니다. 모델 API를 호출하거나 프롬프트를 실행하지 않으며 지연 시간 측정이나 답변 검증을 수행하지 않습니다.
- **추상 비용 단위**: `cost`는 호출자가 지정하는 추상 단위이며 실제 벤더 과금과 연동되지 않습니다.
- **추가 문서**: [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)를 참고하세요.
