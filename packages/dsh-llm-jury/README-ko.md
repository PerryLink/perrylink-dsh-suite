# dsh-llm-jury

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

다중 모델 투표 수집, 신뢰도 가중 집계 및 이견 보고용 로컬 DSH 플러그인(버전 `0.1.3`).

> `perrylink`가 유지 관리하는 독립 서드파티 플러그인입니다. DSH 코어 프로젝트나 모델 제공사와 제휴 관계가 아닙니다.

## 주요 기능

`dsh-llm-jury`는 `.dsh-vote/votes.json`(원자적 교체, `path` 재정의 가능)에 투표를 저장하며 두 도구를 등록합니다:

- `vote_collect`: 질문에 `{ model, answer, confidence, weight? }`를 추가합니다. 빈 질문/답변을 거부하며 `confidence`(`0..1`, 기본 `0.5`)와 음이 아닌 `weight`(기본 `1`)를 사용합니다.
- `vote_tally`(읽기 전용): 대소문자와 공백을 무시해 동일 답변을 묶고 승자, 유효 가중치(`weight × confidence`) 비율, `agreement`, `disagreement = 1 - agreement`, 이견 목록 및 합의 라벨(`unanimous` 1그룹, `strong` ≥75%, `lean` ≥50%, `split` <50%, `none` 없음)을 계산합니다.

## 설치 및 요구 사항

```bash
dsh plugin --profile <name> add dsh-llm-jury
```

모노레포 로컬 경로로 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-llm-jury
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증)
- Node.js: `^24.22.3 || >=26.13.1`
- 권한: `tools:register`, `fs:read`, `fs:write`

## 빠른 시작

1. `vote_collect`로 각 모델의 답변, 신뢰도, 가중치를 기록합니다.
2. `vote_tally`로 가중 승자, 합의 등급, 이견을 확인합니다.

## 제한 사항

- 자가 보고 값에 대한 산술 집계일 뿐 진실 판별기나 오라클이 아닙니다.
- 답변 검증, 중복 투표 탐지, 모델 신원 인증은 수행하지 않습니다.

## 문서 및 라이선스

- [상세 참조](docs/DETAIL.md) · [마켓 개요 (EN)](docs/MARKET-en.md) · [마켓 개요 (ZH)](docs/MARKET-zh.md) · [스크린샷 스토리보드](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: Apache-2.0 ([LICENSE](LICENSE))
