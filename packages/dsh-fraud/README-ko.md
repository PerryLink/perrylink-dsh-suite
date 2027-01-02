# dsh-fraud

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

6가지 내장 탐지기와 규칙 검증을 제공하는 DSH용 무상태 로컬 거래 이상 휴리스틱 스캐너.

> **비공식·비제휴 고지**: `dsh-fraud`는 PerryLink가 독립적으로 유지 관리하는 커뮤니티 플러그인이며, DSH 공식 프로젝트와 제휴하거나 공식 승인을 받지 않았습니다.

## 핵심 기능

- **거래 휴리스틱 스캔(`fraud_scan`)**: 인라인 `txns` 또는 `txnsPath`와 선택적 `rules`/`rulesPath`를 받아 `findings`, 0–100 분류 점수 `score`, `summary`, 적용 규칙 출처를 반환합니다. 숫자가 아닌 `amount` 행은 건너뛰며 `summary.skipped`에 집계됩니다.
- **6가지 내장 탐지기**: 중복 송장(동일 `invoiceId` 또는 동일 공급업체+금액+날짜), 정수 금액(`>= roundMinAmount`), 주말·공휴일(토/일 또는 `holidays` `YYYY-MM-DD`), 분할 거래(`splitWindowDays` 내 각 `< splitThreshold` 결제 `>= splitMinCount`건, 합계 `>= splitThreshold`), 공급업체=직원명(정규화 영숫자 일치), 한도 초과(`abs(amount) > overThreshold`, `0`이면 비활성).
- **규칙 조회·검증(`fraud_rules`)**: 기본 `action: "list"`로 유효 규칙을 조회하고 `action: "validate"`로 `errors`와 `warnings`를 점검합니다.
- **분류 가중치 점수**: `critical: 30`, `high: 15`, `medium: 8`, `low: 3`, `info: 0`을 합산해 최대 `100`으로 제한합니다(사기 확률이 아닌 검토 우선순위 보조 지표).

## 설치

```bash
dsh plugin --profile <name> add dsh-fraud
```

모노레포 로컬 경로에서 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-fraud
```

## 도구 및 규칙 출처

- **`fraud_scan`**: 상태를 기록하지 않고 스캔을 수행합니다. `.dsh-fraud/rules.json`이 있으면 읽고 없으면 내장 기본 규칙을 사용합니다.
- **`fraud_rules`**: 현재 유효 규칙 목록을 보여주거나 사용자 정의 규칙 객체를 검증합니다.

## 요구 사항 및 권한

- **DSH 버전**: `>=0.3.0-rc.4 <0.5.0-0` (검증 버전: `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 버전**: `0.1.2`
- **권한**: `tools:register`

## 사용 범위 및 라이선스

휴리스틱 기반 예비 점검 도구일 뿐이며 부정 행위의 증거가 아니므로 지급 보류·징계·법적 조치의 단독 근거로 사용할 수 없습니다. 라이선스는 Apache-2.0입니다.
