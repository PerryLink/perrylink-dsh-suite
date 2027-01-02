# dsh-mcp-gateway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

로컬 MCP 서버 레지스트리, 사전 허용/차단/확인 점검 및 JSONL 감사 로깅용 권고형 DSH 플러그인(버전 `0.1.3`).

> `perrylink`가 유지 관리하는 독립 서드파티 플러그인입니다. DSH 코어 프로젝트나 MCP 프록시 벤더와 제휴 관계가 아닙니다.

## 주요 기능

`dsh-mcp-gateway`는 `.dsh-mcp/registry.json`과 `.dsh-mcp/audit.jsonl`을 관리하며 두 도구를 등록합니다:

- `mcp_registry`: `action: "list"`로 레지스트리를 조회하고, `action: "add"`로 `transport`(`stdio`/`http`), 연결 정보, `tools`, `*` 글롭 패턴 기반 `allow`/`deny` 및 `risk` 등급을 등록/교체합니다.
- `mcp_check`: `{ server, tool }`을 평가하고 `.dsh-mcp/audit.jsonl`에 기록한 뒤 `action`(`allow | deny | ask`), `matched`, `reason`, `risk`를 반환합니다. 우선순위: (1) 명시 `deny` 차단, (2) 명시 `allow`는 고위험이어도 허용, (3) `tools` 비어 있으면 `ask`, (4) `tools`에 없으면 `deny`, (5) 선언된 `low` 위험은 `allow`, `medium`/`high`/`critical`은 `ask`.

## 설치 및 요구 사항

```bash
dsh plugin --profile <name> add dsh-mcp-gateway
```

모노레포 로컬 경로로 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-gateway
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증)
- Node.js: `^24.22.3 || >=26.13.1`
- 권한: `tools:register`, `fs:read`, `fs:write`

## 빠른 시작

1. `mcp_registry`(`action: "add"`)로 MCP 서버, 도구 목록, 위험 등급 및 규칙을 등록합니다.
2. `mcp_check`로 `{ server, tool }` 사전 점검을 수행하고 `.dsh-mcp/audit.jsonl`에 기록합니다.

## 제한 사항

- 호출 전 권고용 사전 점검일 뿐 MCP 프록시가 아니며 트래픽 가로채기·실행·중계를 수행하지 않습니다.
- 서명 없는 로컬 JSONL 감사 로그를 사용하며 OAuth, 시크릿 저장, 원격 동기화는 없고 위험 라벨은 운영자 입력에 의존합니다.

## 문서 및 라이선스

- [상세 참조](docs/DETAIL.md) · [마켓 개요 (EN)](docs/MARKET-en.md) · [마켓 개요 (ZH)](docs/MARKET-zh.md) · [스크린샷 스토리보드](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: Apache-2.0 ([LICENSE](LICENSE))
