# dsh-vuln-scan

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

로컬 권고 데이터베이스와 명시적으로 전달된 의존성 목록을 대조하여 심각도별로 집계하는 DSH(DeepSeek Shell) 완전 오프라인 읽기 전용 취약점 매처 플러그인입니다.

> **독립성 고지**: 본 플러그인은 PerryLink가 유지 관리하는 독립 커뮤니티 프로젝트이며 DeepSeek 또는 공식 DSH 팀과 무관합니다.

## 핵심 기능

- **오프라인 의존성 스캔 (`vuln_scan`)**: 인라인 `deps` 또는 `depsPath`를 `.dsh-vuln/advisories.json`(또는 `dbPath`)과 대조해 탐지 결과, 심각도별 건수, 최고 심각도, 최다 권고 패키지를 반환합니다.
- **권고 DB 조회 (`vuln_db`)**: 로컬 권고 항목을 나열하며 정확한 패키지명 필터와 `limit`을 지원합니다.
- **다양한 입력 및 비교 연산자**: `[{ name, version }]`, `["name@version"]`, `package.json` 형태의 `{ dependencies, devDependencies, optionalDependencies }`, 단순 이름-버전 맵을 지원하며 `*`, 정확 일치, 숫자 세그먼트 비교(`<=`, `>=`, `<`, `>`, `=`)를 처리합니다.

## 설치 및 설정

```bash
dsh plugin --profile <name> add dsh-vuln-scan
# 또는 로컬 모노레포 클론 경로에서 설치
dsh plugin --profile <name> add ./packages/dsh-vuln-scan
```

권한: `tools:register`. 호환성: DSH `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.

## 사용 예시

```json
{
  "tool": "vuln_scan",
  "arguments": {
    "depsPath": "package.json",
    "dbPath": ".dsh-vuln/advisories.json"
  }
}
```

먼저 `vuln_db`로 로컬 규칙을 확인한 뒤 `vuln_scan`으로 오프라인 매칭을 실행할 수 있습니다.

## 입력 및 한계

- **읽기 전용 선택적 DB**: 기본값은 `.dsh-vuln/advisories.json`이며 파일이 없으면 빈 DB로 처리해 오류 없이 0건을 반환합니다. 디스크에 아무것도 쓰지 않습니다.
- **한계**: 완전 오프라인으로 OSV·npm 피드를 가져오지 않습니다. `~`, `^`, `||`, npm 범위 구문, 전이적 의존성, 락파일, peer 의존성, 별칭은 해석하지 않으며 권고 내용의 정확성도 검증하지 않습니다. `npm audit`이나 OSV-Scanner를 대체하지 않습니다.

## 문서 및 라이선스

- 기술 상세: `docs/DETAIL.md`
- 마켓 자료: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- 라이선스: Apache-2.0
