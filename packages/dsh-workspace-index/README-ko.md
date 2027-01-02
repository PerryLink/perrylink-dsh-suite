# dsh-workspace-index

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

호출자가 명시적으로 전달한 파일 항목으로 조회 가능한 JSON 인덱스를 생성하고 텍스트·태그·확장자별로 필터링하는 DSH(DeepSeek Shell) 경량 로컬 워크스페이스 부분 문자열 인덱스 플러그인입니다.

> **독립성 고지**: 본 플러그인은 PerryLink가 유지 관리하는 독립 커뮤니티 프로젝트이며 DeepSeek 또는 공식 DSH 팀과 무관합니다.

## 핵심 기능

- **인덱스 생성 (`index_build`)**: 인라인 `files` 또는 `filesPath`(`{ path, size?, tags?, text? }`, `size` 기본값은 `text`의 UTF-8 바이트 길이, 중복 경로는 마지막 항목 유지, 경로는 `root` 기준 상대화)를 받아 `.dsh-workspace-index/index.json`(또는 `indexPath`)에 저장합니다.
- **인덱스 조회 (`index_query`)**: 저장된 인덱스 파일이나 인라인 `index` 객체에서 `{ text, tag, ext, limit }` 조건으로 항목을 검색합니다.

## 설치 및 설정

```bash
dsh plugin --profile <name> add dsh-workspace-index
# 또는 로컬 모노레포 클론 경로에서 설치
dsh plugin --profile <name> add ./packages/dsh-workspace-index
```

권한: `tools:register`, `fs:read`, `fs:write`. 호환성: DSH `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.

## 사용 예시

```json
{
  "tool": "index_build",
  "arguments": {
    "root": "/workspace/demo",
    "files": [
      { "path": "/workspace/demo/src/app.js", "tags": ["core"], "text": "export function run() {}" }
    ]
  }
}
```

생성 후 `index_query`(예: `{ "text": "export", "ext": ".js", "limit": 20 }`)로 일치 항목을 조회할 수 있습니다.

## 로컬 저장소 및 한계

- **저장소**: 기본값은 `.dsh-workspace-index/index.json`이며 `indexPath`로 변경할 수 있습니다.
- **한계**: 전문 검색 엔진이 아닌 부분 문자열 인덱스입니다(어간 추출, 토큰화, 랭킹 모델, 권한 필터 없음). 호출자가 전달한 텍스트만 색인하며 파일시스템 순회, 파일 읽기, 심볼릭 링크 추적, 비밀 제외, 변경 감지를 수행하지 않습니다. 워크스페이스 변경 시 재구축이 필요하며 대규모 워크스페이스에서는 JSON 파일이 커질 수 있습니다.

## 문서 및 라이선스

- 기술 상세: `docs/DETAIL.md`
- 마켓 자료: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- 라이선스: Apache-2.0
