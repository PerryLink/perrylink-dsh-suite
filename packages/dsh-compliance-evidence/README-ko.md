# dsh-compliance-evidence

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 컴플라이언스 증적 정리 플러그인.** 로컬 `*.jsonl` 감사 로그를 SOC 2, ISO 27001, MLPS 통제 항목에 매핑하고 레코드별·패키지별 SHA-256 해시 증적 팩과 갭 리포트를 생성합니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관합니다**.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-compliance-evidence
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-compliance-evidence
```

대화에서 다음과 같이 실행합니다:

> `evidence_collect`로 `./audit-logs`에서 SHA-256 해시 증적 팩을 만들고 `evidence_gaps`로 충족·부분·누락 통제를 확인해 주세요.

제거:

```bash
dsh plugin --profile <name> remove dsh-compliance-evidence
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `evidence_collect` | `*.jsonl` 스캔 및 해시 증적 팩 생성 | `evidenceDir`, 선택 `controlsPath`/`outputPath` 입력; `type`/`action`/`evidenceType`/`types`를 SOC 2/ISO 27001/MLPS 8개 예시 통제에 매핑하여 레코드별 SHA-256 `items`, 팩 `sha256`, 건수, `gaps`, `markdown` 반환 |
| `evidence_gaps` | 증적 팩의 통제 커버리지 갭 점검 | `evidencePath`, 선택 `controlsPath` 입력; 충족·부분·누락 통제 목록 반환 |

## 규칙, 상태 파일 및 한계

- **통제 정의 및 저장**: 권장 사용자 통제 파일 경로는 `.dsh-compliance-evidence/controls.json`이며, `outputPath`를 지정하지 않으면 로컬 파일을 쓰지 않습니다.
- **예시 통제**: 기본 8개 통제는 모든 `evidenceTypes`를 요구하는 시작 예시이므로 실제 감사 시 조직 통제표로 교체하세요.
- **적용 범위**: 로컬 증적 정리 전용이며 인증 판정이나 감사 의견이 **아닙니다**. 전자서명, 타임스탬프(TSA), 보존 기간 강제는 지원하지 않습니다.

## 호환성 및 보안

- **호스트·런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처·권한**: Host-only, 외부 네트워크 호출 없음(`tools:register`, `fs:read`, `fs:write` 선언).
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md), [`docs/MARKET-en.md`](docs/MARKET-en.md).

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0 ([`LICENSE`](LICENSE)).
