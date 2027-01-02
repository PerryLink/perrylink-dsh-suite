# dsh-mcp-broker

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

로컬 MCP 리스(Lease) 발급, 폐기 및 목록 조회를 위한 권고형 DSH 플러그인(버전 `0.1.2`).

> `perrylink`가 유지 관리하는 독립 서드파티 플러그인입니다. DSH 코어 프로젝트나 시크릿 관리 벤더와 제휴 관계가 아닙니다.

## 주요 기능

`dsh-mcp-broker`는 `.dsh-mcp/leases.json`에 리스 원장을 관리하며 세 도구를 등록합니다(`lib/logic.js`에서 순수 함수 `validateLease(broker, { id, server?, scopes? })`도 내보내며 별도 도구로 등록되지 않습니다):

- `mcp_broker_issue`: `{ server, scopes, ttlSeconds?, id? }` 리스를 추가합니다. TTL 기본값은 `900`초(`1–86400`초 범위 제한), 스코프 중복 제거 및 `*` 와일드카드를 지원합니다.
- `mcp_broker_revoke`: 지정 리스를 `revoked` 상태로 표시합니다(멱등).
- `mcp_broker_list`: 유효 상태 `active | revoked | expired`, 선택적 `server`/`status` 필터 및 카운트를 반환합니다. 누락/파싱 불가 `expiresAt`은 `expired`, 알 수 없는 저장 상태는 fail-closed로 `revoked` 처리합니다.

## 설치 및 요구 사항

```bash
dsh plugin --profile <name> add dsh-mcp-broker
```

모노레포 로컬 경로로 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-broker
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증)
- Node.js: `^24.22.3 || >=26.13.1`
- 권한: `tools:register`, `fs:read`, `fs:write`

## 빠른 시작

1. `mcp_broker_issue`로 스코프와 TTL이 있는 로컬 리스를 발급합니다.
2. `mcp_broker_list`로 활성/만료/폐기 리스를 점검합니다.
3. `mcp_broker_revoke`로 리스를 멱등하게 폐기합니다.

## 제한 사항

- 권고용 로컬 리스 원장일 뿐이며 Vault, 1Password 등 시크릿 관리자와 연동하지 않습니다.
- 실제 자격 증명/토큰 생성·보관, 암호화 서명, 변조 방지, 중앙 폐기 또는 MCP 트래픽 강제 제어를 제공하지 않습니다.

## 문서 및 라이선스

- [상세 참조](docs/DETAIL.md) · [마켓 개요 (EN)](docs/MARKET-en.md) · [마켓 개요 (ZH)](docs/MARKET-zh.md) · [스크린샷 스토리보드](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: Apache-2.0 ([LICENSE](LICENSE))
