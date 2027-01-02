# dsh-egress

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 도메인·HTTP 메서드 아웃바운드 정책 및 JSONL 감사 플러그인.** 워크스페이스 정책으로 URL과 HTTP 메서드를 평가해 `allow | deny | ask`를 반환하고 로컬 JSONL 감사 로그에 기록합니다. 네트워크 프록시가 아니라 정책 판정 도구입니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관합니다**.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-egress
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-egress
```

대화에서 다음과 같이 실행합니다:

> `egress_check`로 URL과 메서드를 `.dsh-egress/policy.json` 기준으로 평가하고 `egress_audit`로 최근 판정과 상위 호스트를 요약해 주세요.

제거:

```bash
dsh plugin --profile <name> remove dsh-egress
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `egress_check` | 워크스페이스 정책 기준 `{ url, method }` 판정 | `{ url, method }`, 선택 `dryRun`; `allow`/`deny`/`ask`와 일치 규칙 ID 반환, `dryRun`이 아니면 감사 로그 추가 |
| `egress_audit` | 로컬 아웃바운드 감사 로그 요약 | `.dsh-egress/audit.jsonl`을 읽어 액션별 건수, 상위 호스트, 메서드, 최근 판정 반환 |

## 정책, 상태 파일 및 한계

- **우선순위**: 일치하는 `deny` > `ask` > `allow` > `default` 순으로 결정되며, `*.example.org`는 `example.org`와 모든 하위 도메인에 일치합니다.
- **상태 파일**: `.dsh-egress/policy.json` 및 `.dsh-egress/audit.jsonl`.
- **적용 범위**: 셸 하위 프로세스 트래픽, DNS, 모델 제공자 요청을 **가로채지 않습니다**. 실제 차단을 위해서는 요청 전 `egress_check`를 호출해야 합니다.

## 호환성 및 보안

- **호스트·런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처·권한**: Host-only, 외부 네트워크 호출 없음(`tools:register`, `fs:read`, `fs:write` 선언).
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md), [`docs/MARKET-en.md`](docs/MARKET-en.md).

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0 ([`LICENSE`](LICENSE)).
