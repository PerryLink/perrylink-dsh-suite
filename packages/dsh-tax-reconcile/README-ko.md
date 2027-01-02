# dsh-tax-reconcile

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

송장 번호(`no`)를 기준으로 송장, 세무 신고, 총계정원장의 구조화된 데이터를 대조하여 누락 항목과 금액·세액 차이를 찾아내는 DSH(DeepSeek Shell) 읽기 전용 3자 세무 대사 플러그인입니다.

> **독립성 고지**: 본 플러그인은 PerryLink가 유지 관리하는 독립 커뮤니티 프로젝트이며 DeepSeek 또는 공식 DSH 팀과 무관합니다.

## 핵심 기능

- **3자 대사 (`tax_reconcile`)**: 인라인 `invoices`/`filings`/`ledger` 배열 또는 파일 경로(`invoicesPath`/`filingsPath`/`ledgerPath`)를 입력받고 `format: "json" | "csv"` 출력을 지원합니다.
- **차이 및 누락 보고**: `{ no, date, amount, tax }` 레코드를 읽어 송장 기준으로 `no`를 대조하고 `matched`, `missingInFiling`, `missingInLedger`, `amountDiffs`, `taxDiffs`(부호 있는 차이, 기본 허용 오차 `0.01`)를 반환합니다.
- **고아 레코드 및 품질 집계**: `orphanFilings`, `orphanLedger`, 유효하지 않은 레코드 수, 중복 송장 번호 수를 집계합니다.

## 설치 및 설정

```bash
dsh plugin --profile <name> add dsh-tax-reconcile
# 또는 로컬 모노레포 클론 경로에서 설치
dsh plugin --profile <name> add ./packages/dsh-tax-reconcile
```

권한: `tools:register`. 호환성: DSH `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.

## 사용 예시

```json
{
  "tool": "tax_reconcile",
  "arguments": {
    "invoicesPath": ".dsh-tax/invoices.json",
    "filingsPath": ".dsh-tax/filings.json",
    "ledgerPath": ".dsh-tax/ledger.json",
    "format": "json"
  }
}
```

인라인 배열로 즉시 대조하거나 `format: "csv"`로 검토용 표 출력을 생성할 수도 있습니다.

## 입력 및 한계

- **읽기 전용 기본 경로**: 기본적으로 `.dsh-tax/invoices.json`, `.dsh-tax/filings.json`, `.dsh-tax/ledger.json`을 읽으며(배열 또는 해당 키/`records` 객체 지원, 누락 파일은 빈 배열로 처리) 디스크에 아무것도 쓰지 않습니다.
- **한계**: `no`로만 매칭하며(`date`는 전달만 하고 비교하지 않음) 송장 집합이 기준이므로 고아 항목은 개수만 집계합니다. 중복 송장 번호는 첫 번째 레코드를 유지합니다. 단순 숫자만 처리하며 환율 변환, 반올림 정책, 세율 계산, PDF/Office 가져오기는 지원하지 않으며 세무 자문이 아닌 검토 보조 도구입니다.

## 문서 및 라이선스

- 기술 상세: `docs/DETAIL.md`
- 마켓 자료: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- 라이선스: Apache-2.0
