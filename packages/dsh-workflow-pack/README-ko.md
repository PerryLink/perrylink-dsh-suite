# dsh-workflow-pack

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

내장 또는 사용자 지정 JSON 워크플로 템플릿을 나열하고 의존성 기반 계층 실행 계획을 생성하며 순환 의존성과 잘못된 단계를 검출하는 DSH(DeepSeek Shell) 읽기 전용 워크플로 계획·검증 플러그인입니다.

> **독립성 고지**: 본 플러그인은 PerryLink가 유지 관리하는 독립 커뮤니티 프로젝트이며 DeepSeek 또는 공식 DSH 팀과 무관합니다.

## 핵심 기능

- **템플릿 목록 (`workflow_pack_list`)**: 내장 읽기 전용 `templates/` 디렉터리 또는 사용자 지정 `templatesDir`의 템플릿과 단계 수, 유효성 상태를 출력합니다.
- **계층 계획 생성 (`workflow_plan`)**: `templateId`, `templatePath` 또는 인라인 `template`으로 `{ id, name, steps: [{ id, title, dependsOn, inputs }] }`를 읽어 독립 단계를 동일 계층으로 묶고 정렬된 계층, 전체 순서, 순환 목록, 차단된 단계를 반환합니다.
- **구조 검증 (`workflow_validate`)**: 중복 단계 ID, 알 수 없는 의존성, 순환 의존성을 보고하며 잘못된 템플릿은 실행하지 않고 오류만 알립니다.

## 설치 및 설정

```bash
dsh plugin --profile <name> add dsh-workflow-pack
# 또는 로컬 모노레포 클론 경로에서 설치
dsh plugin --profile <name> add ./packages/dsh-workflow-pack
```

권한: `tools:register`. 호환성: DSH `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.

## 사용 예시

```json
{
  "tool": "workflow_plan",
  "arguments": {
    "templateId": "release-check"
  }
}
```

`workflow_pack_list`로 내장 템플릿을 확인하고 `workflow_validate`로 검증한 뒤 `workflow_plan`으로 계층 계획을 생성할 수 있습니다.

## 템플릿 자산 및 한계

- **읽기 전용 자산**: 내장 JSON 템플릿은 `templates/`에 읽기 전용으로 포함되며 디스크에 아무것도 쓰지 않습니다.
- **한계**: 실행 엔진이 아닌 정적 계획·검증 도구입니다. 단계 실행, 작업 스케줄링, 실패 재시도, 규정 준수 강제, 순환 자동 복구 및 기간·비용·자원 경합 추정은 수행하지 않습니다.

## 문서 및 라이선스

- 기술 상세: `docs/DETAIL.md`
- 마켓 자료: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- 라이선스: Apache-2.0
