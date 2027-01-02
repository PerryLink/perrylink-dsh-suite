# dsh-entity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 경량 엔티티 매칭·병합 플러그인.** 이름, 이메일, 전화번호, 조직 필드를 정규화하고 정확 일치 및 가중 토큰 Jaccard 유사도로 중복 레코드를 군집화한 뒤 별칭을 포함한 표준 엔티티로 병합합니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관합니다**.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-entity
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-entity
```

대화에서 다음과 같이 실행합니다:

> `entity_resolve`로 `.dsh-entity/records.json`(`threshold: 0.7`)의 중복을 군집화하고 `entity_merge`로 표준 엔티티와 별칭을 생성해 주세요.

제거:

```bash
dsh plugin --profile <name> remove dsh-entity
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `entity_resolve` | 레코드 쌍 점수 계산 및 중복 군집화 | `records`/`recordsPath`(기본 `.dsh-entity/records.json`), 선택 `threshold`(기본 `0.7`); `clusters`와 일치 링크 반환 |
| `entity_merge` | 각 군집을 별칭 포함 표준 엔티티로 병합 | `clusters`와 동일 레코드 입력; 표준 엔티티, 별칭, 미일치 ID 반환 |

## 매칭 규칙 및 한계

- **점수 및 전이 병합**: 이메일 일치 ≥ `0.95`, 전화 일치 `0.85`, 정규화 이름 일치 `0.80`; 그 외에는 이름(`0.7`), 조직(`0.2`), 이메일 로컬부(`0.1`) 가중 Jaccard를 계산해 임계값 이상을 전이 병합합니다.
- **기본 입력**: 배열 또는 `{ "records": [...] }` 형식의 `.dsh-entity/records.json`을 읽으며 원본 레코드를 수정하지 않습니다.
- **적용 범위**: 결정적 어휘 매칭 전용으로 오타 편집 거리, 병음/음역, 별명, 국가번호 등가를 지원하지 않습니다. 모든 쌍을 비교하므로 소규모 데이터에 적합하며 병합 전 군집을 검토하세요.

## 호환성 및 보안

- **호스트·런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처·권한**: Host-only, 무상태 읽기 전용, 외부 네트워크 호출 없음(`tools:register`만 선언).
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md), [`docs/MARKET-en.md`](docs/MARKET-en.md).

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0 ([`LICENSE`](LICENSE)).
