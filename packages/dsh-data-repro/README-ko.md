# dsh-data-repro

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 데이터·코드 재현성 매니페스트 플러그인.** 분석 입력 파일별 SHA-256 해시, 환경 정보, 명령 목록을 매니페스트에 고정하고 누락·변경·추가 파일 드리프트를 검증합니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관합니다**.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-data-repro
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-data-repro
```

대화에서 다음과 같이 실행합니다:

> `repro_pack`으로 `./analysis`의 SHA-256 매니페스트를 만들고 배포 전 `repro_check`로 누락·변경·추가 파일을 검증해 주세요.

제거:

```bash
dsh plugin --profile <name> remove dsh-data-repro
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `repro_pack` | 디렉터리/파일 목록을 해시 매니페스트로 고정 | `dir`(또는 명시적 `files`), 선택 경로·리포트 옵션; 파일별 SHA-256이 포함된 `{ files, env, commands }` 및 선택 Markdown 리포트 생성 |
| `repro_check` | 매니페스트와 현재 디렉터리 드리프트 대조 | `manifestPath` 또는 인라인 `manifest`; `missing`, `changed`, `extra` 및 엄격한 `ok` 반환 |

## 매니페스트, 상태 파일 및 한계

- **경로 규칙**: 상대 경로를 정렬해 `/` 형식으로 저장하며 `.git`, `node_modules`, `.dsh-*`는 건너뛰고 `maxFiles`(기본 `5000`)에서 중단하며 `truncated`를 보고합니다.
- **상태 파일**: 기본 경로는 `.dsh-repro/manifest.json`이며 호출 파라미터로 변경할 수 있습니다.
- **적용 범위**: 입력 무결성 확인 도구이며 완전한 재현성 증명이 **아닙니다**. OS 패키지, 컨테이너, DB 스냅샷, 난수 시드는 기록하지 않고 명령도 실행하지 않으며, `extra`는 엄격 모드입니다.

## 호환성 및 보안

- **호스트·런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처·권한**: Host-only, 외부 네트워크 호출 없음(`tools:register`, `fs:read`, `fs:write` 선언).
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md), [`docs/MARKET-en.md`](docs/MARKET-en.md).

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0 ([`LICENSE`](LICENSE)).
