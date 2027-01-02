# dsh-grant-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH용 무상태 연구비 신청서 제출 전 체크리스트 검사 플러그인(평문 텍스트와 예산 데이터의 섹션·정규식·합계 검증).

> **비공식·비제휴 고지**: `dsh-grant-check`는 PerryLink가 독립적으로 유지 관리하는 커뮤니티 플러그인이며, DSH 공식 프로젝트나 NSFC 등 어떠한 지원 기관과도 제휴하거나 공식 승인을 받지 않았습니다.

## 핵심 기능

- **신청서 사전 점검(`grant_check`)**: `text`/`textPath`, 선택적 예산 `data`/`dataPath`, `checklistPath`를 입력받아 항목별 `findings`와 통과/실패/건너뜀 수 및 점수가 포함된 `summary`를 반환합니다.
- **내장 예시 체크리스트(`checklists/nsfc.json`)**: 비공식 NSFC 스타일 예시 규칙 8종(`NSFC-01` 立项依据 ≥80자, `NSFC-02` 研究内容 ≥60자, `NSFC-03` 研究基础 ≥40자, `NSFC-04` 예산 합계, `NSFC-05` 윤리 정규식, `NSFC-06` 일정 정규식, `NSFC-07` 참고문헌 섹션, `NSFC-08` 서명·날인 정규식) 제공.
- **3가지 규칙 유형**: `section`(`aliases`, `minChars`), `regex`(`required`/`forbidden`), `sum`(`itemsField`, `totalField`, `amountKeys`, `tolerance`; 데이터 부재 시 `no-data` 건너뜀) 지원.
- **무상태 실행**: 디스크에 어떠한 상태 파일도 기록하지 않습니다.

## 설치

```bash
dsh plugin --profile <name> add dsh-grant-check
```

모노레포 로컬 경로에서 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-grant-check
```

## 도구 및 체크리스트

- **`grant_check`**: 신청서 평문 텍스트와 선택 예산 데이터를 내장 또는 사용자 정의 체크리스트로 점검합니다.
- **`checklists/nsfc.json`**: 비공식 예시 체크리스트이며 `checklistPath`로 다른 기관 체크리스트를 지정할 수 있습니다.

## 요구 사항 및 권한

- **DSH 버전**: `>=0.3.0-rc.4 <0.5.0-0` (검증 버전: `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 버전**: `0.1.2`
- **권한**: `tools:register`

## 사용 범위 및 라이선스

제출 전 어휘·구조 체크리스트 도구일 뿐이며 PDF/DOCX 파싱, 사실·직인·스캔본 검증, 법률·재무·기관 자문을 제공하지 않습니다. `100/100` 점수도 접수를 보장하지 않습니다. 라이선스는 Apache-2.0입니다.
