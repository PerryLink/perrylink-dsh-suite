# dsh-clinical-trial

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 임상시험 문서 사전 점검 플러그인.** 인적 검토 전에 GCP / CTMS 문서 구비 여부, 동의서 서명, 날짜 논리, 이상사례(AE) 기록, 모니터링 기한, 미해결 일탈을 점검합니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관합니다**.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-clinical-trial
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-clinical-trial
```

대화에서 다음과 같이 실행합니다:

> `trial_check`로 `./data/trial.json`의 GCP 문서와 AE 로그를 사전 점검하고 `trial_summary`로 완비율과 심각도별 건수를 요약해 주세요.

제거:

```bash
dsh plugin --profile <name> remove dsh-clinical-trial
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `trial_check` | GCP / CTMS 체크리스트·날짜·AE 논리 점검 | 인라인 `trial` 또는 `trialPath` 입력; `protocol`/`icf`/`consent`/`aeLog`/`monitoring`/`deviation` 누락, `signed: false`/`approved: false`, 잘못된/미래 날짜, ICF 버전일 이전 동의, 중대한 AE 보고 누락·역전, 기한 초과 모니터링, 미해결 일탈 탐지 |
| `trial_summary` | 시험 문서 구비율 요약 | 인라인 `trial` 또는 `trialPath` 입력; 구비/누락 건수, 완비율(%), 누락 문서 목록, 심각도별 건수 반환 |

## 점검 규칙 및 한계

- **체크리스트·날짜 논리**: 6대 핵심 문서 존재 여부, 서명/승인 플래그, 버전·승인·방문 순서, 동의일과 ICF 버전일 선후, AE/SAE 필수 항목 및 보고 순서를 점검합니다.
- **경로는 존재 여부만 확인**: 기록된 경로 값의 유무만 확인하며 외부 파일을 열거나 파싱하지 **않습니다**.
- **적용 범위**: 검토 전 문서 체크리스트 사전 점검 전용이며 GCP 준수 판정이나 규제 감사 의견이 **아닙니다**.

## 호환성 및 보안

- **호스트·런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처·권한**: Host-only, 무상태 읽기 전용, 외부 네트워크 호출 없음(`tools:register`만 선언).
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md), [`docs/MARKET-en.md`](docs/MARKET-en.md).

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0 ([`LICENSE`](LICENSE)).
