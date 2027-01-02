# dsh-certify

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 정적 플러그인 패키징 스코어카드.** 로컬 플러그인 디렉터리를 7개 가중 항목으로 검사하여 0–100 점수, 등급(A≥90, B≥80, C≥70, D≥60, F<60) 및 지적 사항을 반환합니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관**합니다.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-certify
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-certify
```

대화에서 로컬 플러그인을 채점하세요:

> `certify_plugin`으로 `./packages/dsh-8d`를 검사해 항목별 점수, 등급, 개선 사항을 알려 주세요.

플러그인 제거:

```bash
dsh plugin --profile <name> remove dsh-certify
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `certify_plugin` | 플러그인 정적 패키징 채점 | `pluginDir` 입력, 0–100 점수, 등급(A–F), 7개 가중 항목 및 `findings` 출력 |

## 채점 기준 및 경계

- **7개 가중 검사(총 100점)**: `package.json`(25), `README`(15), `LICENSE`(10), 테스트(15), 아이콘(10), `locale`(10), `cordis.patch.yml`(15).
- **등급**: A(≥90), B(≥80), C(≥70), D(≥60), F(<60).
- **범위 고지**: 정적 **패키징 스코어카드** 전용이며 코드를 실행하거나 심볼릭 링크를 따라가지 않으며 보안 감사를 대체하지 않습니다.

## 호환성 및 보안 경계

- **호스트 및 런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.1-alpha.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처 및 권한**: 순수 Host-only, 무상태 읽기 전용, 외부 통신 없음, `tools:register`만 선언.
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md) 및 [`docs/MARKET-en.md`](docs/MARKET-en.md) 참고.

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0([`LICENSE`](LICENSE)).
