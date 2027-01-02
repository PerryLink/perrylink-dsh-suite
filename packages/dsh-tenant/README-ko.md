# dsh-tenant

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

테넌트-에이전트 바인딩 관리, 워크스페이스 경로 포함 여부 검증 및 감사 사용량 집계를 제공하는 DSH(DeepSeek Shell) 논리적 멀티테넌트 정책·감사 플러그인입니다.

> **독립성 고지**: 본 플러그인은 PerryLink가 유지 관리하는 독립 커뮤니티 프로젝트이며 DeepSeek 또는 공식 DSH 팀과 무관합니다.

## 핵심 기능

- **에이전트 바인딩 (`tenant_bind`)**: `.dsh-tenant/registry.json`에 `{ tenantId, agentId }`를 바인딩하고 감사 로그를 추가합니다. 동일 쌍은 멱등하게 처리하며, 다른 테넌트에 이미 바인딩된 에이전트, 존재하지 않는 테넌트, `maxAgents` 한도 초과는 거부합니다.
- **접근 검사 (`tenant_check`)**: `{ tenantId, agentId, resource }`를 평가해 테넌트 존재, 바인딩 일치, `workspaceRoot` 경로 포함 여부를 검증한 뒤 코드·사유와 함께 `allow` 또는 `deny`를 반환합니다. `dryRun: true`가 아니면 감사 로그에 기록합니다.
- **테넌트 목록 및 사용량 (`tenant_list`)**: 플랜, 워크스페이스 루트, 한도(`maxAgents`, `maxTokensPerDay`, `0`은 무제한), 바인딩된 에이전트 수 및 `.dsh-tenant/audit.jsonl` 집계 사용량을 표시합니다(`maxAgents`는 바인딩 시 강제, `maxTokensPerDay`는 보고 전용).

## 설치 및 설정

```bash
dsh plugin --profile <name> add dsh-tenant
# 또는 로컬 모노레포 클론 경로에서 설치
dsh plugin --profile <name> add ./packages/dsh-tenant
```

권한: `tools:register`, `fs:read`, `fs:write`. 호환성: DSH `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.

## 사용 예시

```json
{
  "tool": "tenant_check",
  "arguments": {
    "tenantId": "acme",
    "agentId": "agent-1",
    "resource": "/srv/tenants/acme/reports/q1.json",
    "dryRun": false
  }
}
```

`tenant_bind`로 바인딩한 뒤 리소스 접근 전에 `tenant_check`를 호출하고 `tenant_list`로 할당량과 감사 내역을 확인합니다.

## 로컬 저장소 및 한계

- **저장소**: 기본값은 `.dsh-tenant/registry.json` 및 `.dsh-tenant/audit.jsonl`이며 `registryPath`/`auditPath`로 변경할 수 있습니다.
- **한계**: 논리적 정책 계층일 뿐 OS 사용자 생성이나 OS/파일시스템 권한 강제를 수행하지 않습니다. `agentId`는 호출자 자가 선언이며 인증되지 않습니다. 경로 포함 검사는 문자열 정규화만 수행(심볼릭 링크·Windows 짧은 이름 미해석, 대소문자 구분)하며 프로세스 간 잠금이 없습니다.

## 문서 및 라이선스

- 기술 상세: `docs/DETAIL.md`
- 마켓 자료: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- 라이선스: Apache-2.0
