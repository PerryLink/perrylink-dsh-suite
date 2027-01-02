# dsh-approval-rules

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 선언적 승인 규칙 평가 플러그인.** `.dsh-approval/rules.json`을 기준으로 **deny > ask > allow**(기본값 `ask`) 우선순위에 따라 도구 호출 승인 결과를 산출합니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관**합니다.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-approval-rules
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-approval-rules
```

대화에서 승인 정책을 평가하세요:

> `approval_evaluate`로 도구 `wire_transfer`, 위험도 `high`, 금액 `25000`의 승인 여부와 일치 규칙을 확인해 주세요.

플러그인 제거:

```bash
dsh plugin --profile <name> remove dsh-approval-rules
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `approval_evaluate` | 단일 호출의 승인 여부 평가 | `{ tool, risk, amount }` 입력, `deny > ask > allow` 결정과 일치 규칙 반환 |
| `approval_rules` | 활성 승인 규칙 조회 | `.dsh-approval/rules.json`의 전체 규칙을 읽어 반환 |

## 규칙 의미 및 경계

- **우선순위 및 기본값**: 여러 규칙이 일치하면 `deny > ask > allow`를 엄격 적용하며, 일치 항목이나 파일이 없으면 `ask`를 반환합니다.
- **필터 조건(논리 AND)**: `tool`(앵커 glob `*` / `?`), `risk`(최소 위험도), `amountOver`(배타적 하한)를 지원합니다.
- **범위 고지**: **권고용** 결정 엔진일 뿐 `.dsh-approval/rules.json`만 읽기 전용으로 참조하며 호스트 실행을 강제 차단하지 않습니다.

## 호환성 및 보안 경계

- **호스트 및 런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.1-alpha.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처 및 권한**: 순수 Host-only, 읽기 전용 규칙 파일, 외부 통신 없음, `tools:register`만 선언.
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md) 및 [`docs/MARKET-en.md`](docs/MARKET-en.md) 참고.

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0([`LICENSE`](LICENSE)).
