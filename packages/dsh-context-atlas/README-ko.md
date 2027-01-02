# dsh-context-atlas

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 컨텍스트 구성 지도 플러그인.** 단일 대화 기록의 역할별·섹션별 토큰 분포, 중복 문단, 기록된 압축 이벤트를 분석해 정리 제안을 담은 읽기 전용 리포트를 제공합니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관합니다**.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-context-atlas
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-context-atlas
```

대화에서 다음과 같이 실행합니다:

> `context_atlas`로 `./data/transcript.json`(`top: 10`)을 분석해 역할별·섹션별 토큰, 중복 문단, 압축 이벤트와 정리 제안을 보여 주세요.

제거:

```bash
dsh plugin --profile <name> remove dsh-context-atlas
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `context_atlas` | 대화 기록의 토큰·중복·압축 구성 분석 | 인라인 `transcript` 또는 `transcriptPath`, 선택 `top`(기본 `10`) 입력; `totalChars`, `totalTokens`(`chars / 4` 올림), `byRole`, `bySection`, `duplicates`(상위 5건), `compactionEvents`, 최소 3개 `recommendations` 반환 |

## 분석 규칙 및 한계

- **유연한 입력**: `messages[].content`는 문자열·숫자·블록 배열을 지원하며, `events` 중 `compact`/`summar`/`truncat`/`prune`/`compress`/`condens` 유형을 압축 이벤트로 집계합니다.
- **휴리스틱 한계**: 토큰 수는 모델 토크나이저가 아닌 `chars / 4` 추정치이므로 CJK 텍스트·코드에서 오차가 클 수 있습니다. 섹션은 Markdown 제목 기준이며, 중복 감지는 공백 정규화 후 40자 이상 완전 일치만 찾습니다.
- **읽기 전용**: 원본 대화 기록을 수정하거나 압축하지 않습니다.

## 호환성 및 보안

- **호스트·런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처·권한**: Host-only, 무상태 읽기 전용, 외부 네트워크 호출 없음(`tools:register`만 선언).
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md), [`docs/MARKET-en.md`](docs/MARKET-en.md).

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0 ([`LICENSE`](LICENSE)).
