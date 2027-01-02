# dsh-contract-obligation

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 계약 의무 추출 및 기한 원장 플러그인.** 계약 텍스트에서 의무 조항과 기한을 추출하고 책임 당사자와 `dueAt` 날짜를 정규화해 로컬 JSON 원장에서 마감 임박 항목을 추적합니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관합니다**.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-contract-obligation
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-contract-obligation
```

대화에서 다음과 같이 실행합니다:

> `obligation_extract`로 `./contracts/vendor.txt`에서 의무와 기한을 추출한 뒤 `obligation_ledger`(`add`, `due`)로 등록하고 14일 이내 만기 항목을 조회해 주세요.

제거:

```bash
dsh plugin --profile <name> remove dsh-contract-obligation
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `obligation_extract` | 계약 의무·기한 조항 읽기 전용 추출 | `text` 또는 `textPath` 입력; 각 조항의 `party`, `obligation`, `deadline`, `clause`, 1-based `line` 반환 |
| `obligation_ledger` | 로컬 JSON 원장 관리 및 만기 조회 | `action`(`add`/`list`/`due`), 선택 `ledgerPath`; `add`는 중복 제외, `due`는 `days`(기본 `14`) 이내 만기·연체 항목을 `daysLeft` 순으로 반환 |

## 규칙, 상태 파일 및 한계

- **추출 및 원장**: 중·영문 의무 표현과 상대/절대 날짜를 정규식으로 추출하며 기본 원장은 `.dsh-contract/ledger.json`(최초 `add` 시 생성, `ledgerPath` 재정의 가능)입니다.
- **휴리스틱 한계**: 의역된 의무를 놓치거나 비의무 문장을 포착할 수 있으며, 첫 번째 언급 당사자를 기준으로 귀속합니다. 상대 기한은 등록 시점 기준이며 영업일을 달력일로 계산합니다.
- **적용 범위**: `due`는 조회 필터 전용으로 알림을 보내지 않습니다. PDF/DOCX/OCR·서명 검증을 지원하지 않으며 법률 자문이 **아닙니다**.

## 호환성 및 보안

- **호스트·런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처·권한**: Host-only, 외부 네트워크 호출 없음(`tools:register`, `fs:read`, `fs:write` 선언).
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md), [`docs/MARKET-en.md`](docs/MARKET-en.md).

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0 ([`LICENSE`](LICENSE)).
