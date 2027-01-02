# dsh-data-guard

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 로컬 민감 데이터 탐지·마스킹 플러그인.** 저장·공유 전에 전화번호, 이메일, 신분증 번호, 은행 카드 번호, API 키를 로컬 정규식으로 탐지해 `[REDACTED:TYPE]`으로 치환합니다. 모든 처리는 로컬에서 수행됩니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관합니다**.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-data-guard
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-data-guard
```

대화에서 다음과 같이 실행합니다:

> `data_scan`으로 `./notes/export.txt`의 민감 정보를 탐지하고 `data_redact`로 마스킹된 텍스트와 치환 건수를 출력해 주세요.

제거:

```bash
dsh plugin --profile <name> remove dsh-data-guard
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `data_scan` | 텍스트 내 민감 식별자 탐지 | 인라인 `text` 또는 `textPath`; `{ type, severity, start, end, match }` 목록, 유형/심각도별 건수, 최고 심각도 반환 |
| `data_redact` | 탐지 항목을 `[REDACTED:TYPE]`으로 치환 | 인라인 `text` 또는 `textPath`; 마스킹된 텍스트와 치환 횟수 반환 |

## 규칙, 설정 및 한계

- **기본 규칙**: `phone`, `email`, `id_card`, `api_key`, `bank_card` 내장(`id_card`/`api_key` critical, `phone`/`bank_card` high, `email` medium). 겹치는 매칭은 규칙 순서를 따릅니다(`id_card`가 `bank_card`보다 우선).
- **사용자 규칙**: 선택적 읽기 전용 `.dsh-dataguard/rules.json`이 있으면 기본 규칙을 대체하며 `g` 플래그를 자동 추가(`i`/`m`/`s`/`u` 유지)하고 잘못된 규칙은 건너뜁니다. 파일을 쓰지 않습니다.
- **적용 범위**: 휴리스틱 정규식 가드이며 체크섬/Luhn 검증, 이미지/PDF 스캔, 자동 가로채기는 지원하지 않습니다. 규정 준수 판단 전 결과를 검토하세요.

## 호환성 및 보안

- **호스트·런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처·권한**: Host-only, 무상태 읽기 전용, 외부 네트워크 호출 없음(`tools:register`만 선언).
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md), [`docs/MARKET-en.md`](docs/MARKET-en.md).

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0 ([`LICENSE`](LICENSE)).
