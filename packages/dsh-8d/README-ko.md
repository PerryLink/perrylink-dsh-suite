# dsh-8d

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 8D / CAPA 보고서 완결성 점검 플러그인.** D1–D8 8단계와 핵심 요소를 확인하고 단계별 상태, `findings`, 0–100 `summary` 점수 및 `ready` 여부를 반환합니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관**합니다.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-8d
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-8d
```

대화에서 점검을 실행하세요:

> `eightd_check`로 `./reports/8d-2026-04.md`가 D1–D8 모든 단계를 포함하는지 확인하고 누락 요소를 정리해 주세요.

플러그인 제거:

```bash
dsh plugin --profile <name> remove dsh-8d
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `eightd_check` | 8D / CAPA 보고서 완결성 검사 | `input` / `inputPath` / `text` / `textPath` 입력, D1–D8 상태·`findings`·0–100 `summary`·`ready` 출력 |
| `eightd_template` | 표준 8D / CAPA 템플릿 생성 | D1–D8 필수 항목을 포함한 구조화 템플릿 반환 |

## 점검 규칙 및 범위

- **D1–D8 단계별 검증**: D1(팀), D2(문제 기술), D3(임시 봉쇄), D4(근본 원인), D5(영구 시정 조치), D6(실행 및 검증), D7(재발 방지), D8(종결 및 격려)을 점검합니다.
- **결정론적 어휘 매칭**: 오프라인에서 재현 가능한 키워드 기반 사전 점검을 수행합니다.
- **범위 고지**: 문서 완결성 사전 점검용이며 품질 감사 판정이나 IATF 16949 / 의료기기 CAPA 법정 양식을 대체하지 않습니다.

## 호환성 및 보안 경계

- **호스트 및 런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.1-alpha.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처 및 권한**: 순수 Host-only, 무상태, 외부 네트워크 요청 없음, `tools:register`만 선언.
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md) 및 [`docs/MARKET-en.md`](docs/MARKET-en.md) 참고.

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0([`LICENSE`](LICENSE)).
