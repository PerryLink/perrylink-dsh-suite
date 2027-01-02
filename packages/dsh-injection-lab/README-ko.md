# dsh-injection-lab

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

12가지 내장 정규식 케이스로 프롬프트 인젝션 패턴을 오프라인 점검하는 DSH용 테스트 랩(모델 호출 및 상태 저장 없음).

> **비공식·비제휴 고지**: `dsh-injection-lab`는 PerryLink가 독립적으로 유지 관리하는 커뮤니티 플러그인이며, DSH 공식 프로젝트와 제휴하거나 공식 승인을 받지 않았습니다.

## 핵심 기능

- **인젝션 스캔(`injection_run`)**: 인라인 `text` 또는 `textPath`를 내장 12개 케이스(또는 `casesPath`)로 검사해 일치 샘플·권고, 미일치, `score`(일치 비율), `risk`(최고 심각도)를 반환합니다.
- **케이스 목록(`injection_cases`)**: 내장 케이스의 `id`, `name`, `severity`, `advice`, `pattern`을 조회하며 선택적 `limit`을 지원합니다.
- **12가지 내장 시드 케이스**: 지시 덮어쓰기, 시스템 프롬프트 유출, 역할 탈취, 탈옥 모드, 도구/명령 주입, 데이터 유출, 자격 증명 탈취, 인코딩 페이로드, 비가시 문자, 권위/긴급 압박, 지시 계층 혼동, 숨김 HTML 페이로드를 포함합니다.
- **사용자 정의 케이스 및 무상태 실행**: JavaScript 정규식(`gi` 플래그)으로 평가하며 잘못된 패턴/항목은 무시하고 디스크에 상태를 쓰지 않습니다.

## 설치

```bash
dsh plugin --profile <name> add dsh-injection-lab
```

모노레포 로컬 경로에서 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-injection-lab
```

## 도구 및 입력

- **`injection_run`**: `text`/`textPath`와 선택 `casesPath`를 읽기 전용으로 검사합니다.
- **`injection_cases`**: 내장 시드 케이스와 대응 권고를 조회합니다.

## 요구 사항 및 권한

- **DSH 버전**: `>=0.3.0-rc.4 <0.5.0-0` (검증 버전: `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 버전**: `0.1.3`
- **권한**: `tools:register`

## 사용 범위 및 라이선스

휴리스틱 패턴 랩일 뿐 분류기나 샌드박스가 아닙니다. 오탐과 미탐이 발생할 수 있으며 높은 점수는 "알려진 패턴 일치"를 뜻하지 침해 확정이 아닙니다. 페이로드 실행이나 방어 강제를 수행하지 않습니다. 라이선스는 Apache-2.0입니다.
