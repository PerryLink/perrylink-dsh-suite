# dsh-citation-graph

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 로컬 인용 그래프 및 선행연구 공백 분석 플러그인.** 진입/진출 차수와 무방향 연결 요소를 계산하여 인용 네트워크를 구성하고 누락된 `required` 문헌, 끊긴 참조, 고립 노드, 연도 누락 및 연도 단절을 찾습니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관**합니다.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-citation-graph
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-citation-graph
```

대화에서 인용 네트워크를 분석하세요:

> `.dsh-citation-graph/refs.json`에 `citation_graph`를 실행한 뒤 `citation_gaps`로 끊긴 참조, 고립 문헌, 연도 단절을 정리해 주세요.

플러그인 제거:

```bash
dsh plugin --profile <name> remove dsh-citation-graph
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `citation_graph` | 로컬 인용 네트워크 및 토폴로지 생성 | 노드, 엣지, 진입/진출 차수, 무방향 연결 요소, 누락 ID 반환 |
| `citation_gaps` | 선행연구 및 인용 공백 탐지 | 누락된 `required`, 끊긴 참조, 고립 문헌, 연도 미기재, 연도 단절 검출 |

## 데이터 파일 및 경계

- **로컬 데이터**: 기본 경로는 `.dsh-citation-graph/refs.json`입니다.
- **오프라인 결정론적 분석**: 재현 가능한 로컬 그래프 탐색과 집합 검사를 수행합니다.
- **범위 고지**: DOI / arXiv / Crossref / OpenAlex 온라인 조회, 중복 제거, PageRank 계산은 지원하지 않습니다.

## 호환성 및 보안 경계

- **호스트 및 런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.1-alpha.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처 및 권한**: 순수 Host-only, 외부 통신 없음, `tools:register`만 선언.
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md) 및 [`docs/MARKET-en.md`](docs/MARKET-en.md) 참고.

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0([`LICENSE`](LICENSE)).
