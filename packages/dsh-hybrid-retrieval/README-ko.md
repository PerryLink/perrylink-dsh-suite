# dsh-hybrid-retrieval

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

BM25 유사 점수, CJK 음절+인접 바이그램 색인, 제목 2배 가중치, 태그 필터링을 지원하는 DSH용 로컬 어휘 색인·검색 플러그인.

> **비공식·비제휴 고지**: `dsh-hybrid-retrieval`는 PerryLink가 독립적으로 유지 관리하는 커뮤니티 플러그인이며, DSH 공식 프로젝트와 제휴하거나 공식 승인을 받지 않았습니다.

## 핵심 기능

- **전체 색인 구축(`retrieval_index`)**: `docsPath` 또는 인라인 `docs`(JSON 배열, `{ "docs": [...] }`, 단일 객체, JSONL)로부터 JSON 색인을 생성·저장하며 색인 경로, 문서 수, 용어 수, 평균 길이, 건너뜀/중복 수를 반환합니다.
- **어휘 검색 및 설명(`retrieval_query`)**: 저장된 `indexPath`를 조회하거나 `docsPath`를 메모리에서 색인해 `total`, `limit` 및 정렬 결과(`id`, `title`, `tags`, `score`, `snippet`, `matchedTerms`, 선택 `explain: true`)를 반환합니다.
- **BM25 유사 점수 및 CJK 지원**: 외부 형태소 분석기 없이 CJK 구간을 단일 문자+인접 바이그램으로 색인하고 제목은 2배 가중합니다. 대소문자 구분 없는 태그 필터(`tagMode`: 기본 `any` 또는 `all`)를 지원합니다.
- **평문 JSON 상태 파일**: 기본 `.dsh-hybrid-retrieval/index.json`(비암호화 JSON)과 `.dsh-hybrid-retrieval/docs.json`을 사용합니다.

## 설치

```bash
dsh plugin --profile <name> add dsh-hybrid-retrieval
```

모노레포 로컬 경로에서 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-hybrid-retrieval
```

## 도구 및 상태 파일

- **`retrieval_index`**: 호출 시마다 전체 색인을 재구축해 `.dsh-hybrid-retrieval/index.json`에 저장합니다.
- **`retrieval_query`**: 순위화된 어휘 검색을 수행합니다. 빈 질의는 결과를 반환하지 않으며 점수는 단일 질의 내에서만 비교 가능합니다.

## 요구 사항 및 권한

- **DSH 버전**: `>=0.3.0-rc.4 <0.5.0-0` (검증 버전: `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 버전**: `0.1.3`
- **권한**: `tools:register`, `fs:read`, `fs:write`

## 사용 범위 및 라이선스

순수 어휘 검색 전용으로 임베딩·벡터·어간 추출·동의어·리랭커를 포함하지 않으며, 저장 색인은 평문 비암호화 JSON입니다. 라이선스는 Apache-2.0입니다.
