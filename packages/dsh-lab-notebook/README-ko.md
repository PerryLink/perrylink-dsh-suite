# dsh-lab-notebook

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

로컬 JSONL 기반 실험 노트 기록, 검색 및 Markdown 내보내기를 위한 DSH 플러그인(버전 `0.1.2`).

> `perrylink`가 유지 관리하는 독립 서드파티 플러그인입니다. DSH 코어 프로젝트나 공식 ELN 플랫폼과 제휴 관계가 아닙니다.

## 주요 기능

`dsh-lab-notebook`은 `.dsh-lab/notebook.jsonl`에 실험 항목을 추가하며 세 가지 도구를 등록합니다:

- `lab_add`: `{ id, ts, title, body, tags, attachments }` 항목을 추가합니다. 태그와 첨부 목록을 정규화하고 중복 `id`에 접미사를 붙이며 `ts` 생략 시 현재 시각을 사용합니다.
- `lab_query`: 정확한 태그, 자유 텍스트, 포함형 ISO 날짜 범위로 필터링해 최신 일치 항목을 시간순으로 반환합니다.
- `lab_export`: 전체 노트를 시간순 Markdown(기본 `.dsh-lab/notebook.md`)으로 저장하고 내용을 반환합니다.

## 설치 및 요구 사항

```bash
dsh plugin --profile <name> add dsh-lab-notebook
```

모노레포 로컬 경로로 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-lab-notebook
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증)
- Node.js: `^24.22.3 || >=26.13.1`
- 권한: `tools:register`, `fs:read`, `fs:write`

## 빠른 시작

1. `lab_add`로 제목, 본문, 태그, 첨부 경로 참조를 기록합니다.
2. `lab_query`로 태그·키워드·날짜 범위별 기록을 조회합니다.
3. `lab_export`로 시간순 Markdown 문서를 생성합니다.

## 제한 사항

- 파일 잠금이 없는 단순 로컬 JSONL(`.dsh-lab/notebook.jsonl`)이므로 다중 호스트 동시 쓰기 시 내용이 섞일 수 있습니다.
- 전자서명, 암호화, 접근 제어 및 첨부 파일 복사를 제공하지 않습니다(경로 참조만 저장).
- 조회는 전체 파일 스캔으로 동작합니다.

## 문서 및 라이선스

- [상세 참조](docs/DETAIL.md) · [마켓 개요 (EN)](docs/MARKET-en.md) · [마켓 개요 (ZH)](docs/MARKET-zh.md) · [스크린샷 스토리보드](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: Apache-2.0 ([LICENSE](LICENSE))
