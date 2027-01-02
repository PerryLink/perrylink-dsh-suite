# dsh-mcp-tool-policy

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

`.dsh-mcp/policy.json` 기반 읽기 전용 MCP 도구 정책 평가 및 규칙 검증 DSH 플러그인(버전 `0.1.2`).

> `perrylink`가 유지 관리하는 독립 서드파티 플러그인입니다. DSH 코어 프로젝트나 MCP 프록시 벤더와 제휴 관계가 아닙니다.

## 주요 기능

`dsh-mcp-tool-policy`는 상태를 기록하지 않고 `.dsh-mcp/policy.json`만 읽으며 두 도구를 등록합니다:

- `mcp_policy_check`: `{ server, tool }`을 평가해 최종 동작(`allow`/`ask`/`deny`), 일치 규칙 ID, 사유, 기본값 및 기본값 적용 여부를 반환합니다. `server` 정확 일치/`*`, `tool` 정확 일치/생략/`*`, 대소문자 무시, 우선순위 **deny > ask > allow**(동률 시 선언 순서)를 적용하며, 파일이 없으면 기본 `ask`의 빈 정책을 사용하고 잘못된 JSON은 오류를 반환하며 유효하지 않은 동작은 정규화 시 fail-closed 처리됩니다.
- `mcp_policy_rules`: `mode: "list"`(기본)는 정규화 규칙과 카운트를, `mode: "validate"`는 `valid`, `errors`, `warnings`를 반환합니다.

## 설치 및 요구 사항

```bash
dsh plugin --profile <name> add dsh-mcp-tool-policy
```

모노레포 로컬 경로로 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-tool-policy
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증)
- Node.js: `^24.22.3 || >=26.13.1`
- 권한: `tools:register`

## 빠른 시작

1. `.dsh-mcp/policy.json`에 MCP 도구 규칙을 작성합니다.
2. `mcp_policy_rules`(`validate` / `list`)로 규칙을 검증하고 확인합니다.
3. `mcp_policy_check`로 `{ server, tool }`의 최종 판정과 일치 규칙을 조회합니다.

## 제한 사항

- 권고용 정책 판정 도구일 뿐 MCP 프록시나 강제 차단 계층이 아닙니다.
- 서명, 변조 감지, UI, 실시간 리로드를 제공하지 않습니다.

## 문서 및 라이선스

- [상세 참조](docs/DETAIL.md) · [마켓 개요 (EN)](docs/MARKET-en.md) · [마켓 개요 (ZH)](docs/MARKET-zh.md) · [스크린샷 스토리보드](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: Apache-2.0 ([LICENSE](LICENSE))
