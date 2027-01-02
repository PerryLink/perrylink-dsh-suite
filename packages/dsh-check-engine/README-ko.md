# dsh-check-engine

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 선언적 규칙 팩 검사 엔진.** 내장(`tender`, `ehs`) 또는 사용자 정의 `*.json` 규칙 팩으로 텍스트 문서나 JSON을 점검하고 구조화 결과 및 선택적 SARIF 2.1.0을 반환합니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관**합니다.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-check-engine
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-check-engine
```

대화에서 규칙 팩을 실행하세요:

> `check_packs`로 규칙 팩 목록을 확인한 뒤 `check_run`의 `tender` 팩과 `format: "sarif"`로 제안서 초안을 점검해 주세요.

플러그인 제거:

```bash
dsh plugin --profile <name> remove dsh-check-engine
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `check_run` | 텍스트 또는 JSON에 규칙 팩 실행 | `packId` / `packPath`, `text` / `data`, 선택 `format: "sarif"` 입력; 결과 또는 SARIF 2.1.0 출력 |
| `check_packs` | 내장 및 로컬 규칙 팩 조회 | 내장 `tender`, `ehs` 및 사용자 정의 `*.json` 규칙 팩 목록 반환 |

## 규칙 모드 및 경계

- **텍스트 규칙**: `required`, `forbidden`, `extract` 지원.
- **JSON 필드 규칙**: `required`, `min`, `max`, `equals`, `pattern` 지원.
- **범위 고지**: 결과는 **사람 검토용 안내**일 뿐 조달 법률 자문이나 EHS 공식 인증을 대체하지 않습니다.

## 호환성 및 보안 경계

- **호스트 및 런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.1-alpha.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처 및 권한**: 순수 Host-only, 무상태 읽기 전용, 외부 통신 없음, `tools:register`만 선언.
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md) 및 [`docs/MARKET-en.md`](docs/MARKET-en.md) 참고.

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0([`LICENSE`](LICENSE)).
