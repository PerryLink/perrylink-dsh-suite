# dsh-grading

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH용 무상태 루브릭 채점 계산기 및 검증기: 사람이 입력한 항목별 점수로 가중 백분율을 계산하고 미채점 시트를 생성합니다.

> **비공식·비제휴 고지**: `dsh-grading`는 PerryLink가 독립적으로 유지 관리하는 커뮤니티 플러그인이며, DSH 공식 프로젝트와 제휴하거나 공식 승인을 받지 않았습니다.

## 핵심 기능

- **제출물 채점(`grade_submission`)**: 루브릭 기준으로 제출물 점수를 집계합니다. `scores`는 `id → score` 맵이나 `{ id, score, comment }` 배열을 지원하며, 생략 시 미채점 시트를 출력합니다.
- **루브릭 검증·조회(`grade_rubric`)**: `action: "validate"`로 구조를 검증하고 `action: "list"`로 항목 ID·가중치·만점을 나열합니다.
- **가중 백분율 및 범위 제한**: `Σ(score × weight) / Σ(maxScore × weight) × 100` 공식을 사용하며 각 점수를 `[0, maxScore]`로 제한합니다. 부분 채점 시 `complete: false`와 `pending` 목록을 반환하고 채점된 항목만으로 백분율을 계산합니다.
- **완전 무상태 실행**: 인라인 입력 또는 `rubricPath`/`submissionPath`/`scoresPath`를 읽으며 디스크에 상태를 쓰지 않습니다.

## 설치

```bash
dsh plugin --profile <name> add dsh-grading
```

모노레포 로컬 경로에서 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-grading
```

## 도구 및 입력

- **`grade_submission`**: 사람이 입력한 점수를 집계하거나 `scores` 생략 시 대기 채점표를 생성합니다.
- **`grade_rubric`**: 루브릭 정의를 검증하거나 항목별 ID·가중치·만점을 조회합니다.

## 요구 사항 및 권한

- **DSH 버전**: `>=0.3.0-rc.4 <0.5.0-0` (검증 버전: `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 버전**: `0.1.3`
- **권한**: `tools:register`

## 사용 범위 및 라이선스

루브릭 계산기일 뿐 자동 채점기가 아닙니다. 모든 점수는 사람이 입력해야 하며, 텍스트 품질 평가나 표절 탐지 기능은 제공하지 않습니다. 라이선스는 Apache-2.0입니다.
