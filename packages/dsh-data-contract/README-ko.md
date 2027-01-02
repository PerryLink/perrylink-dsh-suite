# dsh-data-contract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 JSON 데이터 계약 검증 및 버전 비교 플러그인.** 필드 규칙으로 JSON 객체 또는 객체 배열을 검증하고 배포 전에 두 계약 버전의 차이를 비교합니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관합니다**.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-data-contract
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-data-contract
```

대화에서 다음과 같이 실행합니다:

> `contract_validate`로 `./data/users.json`을 `.dsh-data-contract/contract.json` 기준으로 검증하고 `contract_diff`로 `v1.json`과 `v2.json`의 차이를 비교해 주세요.

제거:

```bash
dsh plugin --profile <name> remove dsh-data-contract
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `contract_validate` | 필드 계약으로 JSON 객체/배열 검증 | `data`/`dataPath`, `contract`/`contractPath`(기본 `.dsh-data-contract/contract.json`); `findings` 및 범주 요약 반환 |
| `contract_diff` | 두 데이터 계약 버전의 차이 비교 | `a`/`aPath`, `b`/`bPath`; 추가·삭제·변경 필드 목록 반환 |

## 규칙 및 한계

- **지원 제약**: `integer`, `number`, `string`, `boolean`, `required`, `min`/`max`, `pattern`, `enum`을 지원하며 필수 필드의 누락·`null`·빈 문자열은 `missing`으로 보고됩니다.
- **기본 경로**: 기본 계약 경로는 `.dsh-data-contract/contract.json`이며 상태 파일을 쓰지 않습니다.
- **적용 범위**: 최상위 필드만 검증합니다. 중첩 계약, JSON Schema, 타입 강제 변환, 유일성, 교차 필드 규칙, 데이터 자동 수정은 지원하지 않으며 알 수 없는 필드는 무시됩니다.

## 호환성 및 보안

- **호스트·런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처·권한**: Host-only, 무상태 읽기 전용, 외부 네트워크 호출 없음(`tools:register`만 선언).
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md), [`docs/MARKET-en.md`](docs/MARKET-en.md).

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0 ([`LICENSE`](LICENSE)).
