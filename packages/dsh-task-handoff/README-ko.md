# dsh-task-handoff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

에이전트, 세션 또는 교대 작업자 간에 목표, 완료 항목, 남은 작업, 관련 파일 및 주요 결정을 구조화하여 기록하는 DSH(DeepSeek Shell) 로컬 작업 인수인계 플러그인입니다.

> **독립성 고지**: 본 플러그인은 PerryLink가 유지 관리하는 독립 커뮤니티 프로젝트이며 DeepSeek 또는 공식 DSH 팀과 무관합니다.

## 핵심 기능

- **인수인계 생성 (`handoff_create`)**: `{ id, task, from, to, context: { goal, done, pending, files, decisions }, createdAt, status: "pending" }` 형식의 기록을 생성하여 로컬 저장소에 추가합니다.
- **인수인계 수락 (`handoff_accept`)**: 지정 항목에 `acceptedAt` 및 `acceptedBy`를 기록해 수락 상태로 표시하며, 반복 호출에도 멱등하게 동작합니다.
- **목록 및 검색 (`handoff_list`)**: 최신순으로 정렬해 표시하고 `status`, `to`, `from`, 키워드 `q`로 필터링하며 읽기 쉬운 Markdown 요약을 반환합니다.

## 설치 및 설정

```bash
dsh plugin --profile <name> add dsh-task-handoff
# 또는 로컬 모노레포 클론 경로에서 설치
dsh plugin --profile <name> add ./packages/dsh-task-handoff
```

권한: `tools:register`, `fs:read`, `fs:write`. 호환성: DSH `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.

## 사용 예시

```json
{
  "tool": "handoff_create",
  "arguments": {
    "task": "릴리스 전 회귀 점검 완료",
    "from": "agent-build",
    "to": "agent-qa",
    "context": {
      "goal": "핵심 테스트 스위트 통과 확인",
      "done": ["의존성 매니페스트 갱신"],
      "pending": ["스모크 테스트 실행"],
      "files": ["package.json", "test/smoke.test.js"],
      "decisions": ["메이저 버전 유지"]
    }
  }
}
```

수신 측은 `handoff_list`로 `to`와 `status: "pending"`을 조회한 뒤 맥락을 확인하고 `handoff_accept`로 인수를 기록합니다.

## 로컬 저장소 및 한계

- **저장소**: 기본 경로는 `.dsh-handoff/handoffs.json`(`{ "version": 1, "handoffs": [] }`)이며 `path` 인수로 변경할 수 있습니다.
- **한계**: 메시지 버스가 아닌 로컬 협업 기록부입니다. 수신자 알림, 열람 강제, 호스트 간 동기화를 수행하지 않으며, 잠금 없는 일반 JSON 파일이므로 동시 쓰기 시 덮어쓰기가 발생할 수 있습니다.

## 문서 및 라이선스

- 기술 상세: `docs/DETAIL.md`
- 마켓 자료: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- 라이선스: Apache-2.0
