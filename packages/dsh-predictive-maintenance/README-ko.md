# dsh-predictive-maintenance

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 설비 자산 스냅샷을 기반으로 휴리스틱 예지보전 위험 점수와 정비 계획을 산출하는 플러그인입니다. PerryLink 커뮤니티의 서드파티 플러그인이며 DSH 공식 프로젝트와 무관합니다.

- **버전**: `0.1.3`
- **호환성**: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`
- **권한**: `tools:register`
- **라이선스**: Apache-2.0

## 이 플러그인이 필요한 이유

현장 설비의 가동 시간, 사이클 수, 온도, 진동, 마지막 점검 이후 경과일 등 흩어진 지표로 정비 우선순위를 빠르게 정리해야 할 때 유용합니다. `dsh-predictive-maintenance`는 설정 가능한 임계치 가중치만으로 단일 또는 다수 설비 스냅샷을 0–100 위험 점수, 등급, 기간 내 정비 계획으로 오프라인에서 변환합니다.

## 주요 기능 및 도구

| 도구 | 용도 | 주요 입력 및 출력 |
| --- | --- | --- |
| `maintenance_score` | 단일 설비 자산의 위험 점수와 등급 계산 | `asset` 또는 `assetPath`, 선택적 `thresholds` 입력; `id`, `score`(0–100), `level`(`low`/`moderate`/`high`/`critical`), `reasons`, `missing`, `summary` 반환 |
| `maintenance_plan` | 다수 설비의 계획 기간 내 정비 일정 생성 | `assets` 또는 `assetsPath`, 선택적 `horizonDays`(기본 `30`) 입력; 기간 내 `items`, `warnings`, `deferred`(기간 초과) 및 `incomplete` 집계를 포함한 `summary` 반환 |

기본 선택 지표와 가중치(누락 항목은 위험 점수에 가산하지 않고 `incomplete` 증가): `runtimeHours`(가중치 25, 경고 6000 / 심각 9000), `cycles`(가중치 20, 400000 / 600000), `temperatureC`(가중치 15, 70 / 90), `vibrationMm`(가중치 25, 3.5 / 6), `lastServiceDays`(가중치 15, 120 / 180). 등급: `low`(<20), `moderate`(<45), `high`(<70), `critical`(≥70). 일정 구간: 즉시(0일, ≥70), 긴급(7일, ≥45), 계획(30일, ≥20), 관찰(90일, >0), 모니터링 전용(0).

## 설치 및 연결

```bash
dsh plugin --profile <name> add dsh-predictive-maintenance
```

로컬 모노레포 디렉터리에서 설치할 수도 있습니다:

```bash
dsh plugin --profile <name> add ./packages/dsh-predictive-maintenance
```

## 빠른 시작 및 설정

1. **단일 설비 평가**: `maintenance_score`에 `asset`(또는 `assetPath`)을 전달하고 필요 시 `thresholds`로 기본 임계치를 재정의합니다.
2. **일괄 정비 계획 생성**: `maintenance_plan`에 `assets`(또는 `assetsPath`)와 `horizonDays`(기본 `30`)를 전달해 기간 내 `items`, `warnings`, `deferred` 통계를 확인합니다.

별도의 전역 설정 파일이 필요 없으며 로컬 디스크에 상태를 기록하지 않습니다.

## 경계, 보안 및 문서

- **휴리스틱 임계치 점수 전용**: 학습된 머신러닝 모델이 아니며 시계열 분석, 잔여 수명(RUL) 예측 또는 OEM 안전 한계를 대체하지 않습니다.
- **오프라인 및 무상태 동작**: 센서, 히스토리안, PLC, SCADA, MES 또는 네트워크에 연결하지 않으며 영구 상태를 저장하지 않습니다.
- **추가 문서**: [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)를 참고하세요.
