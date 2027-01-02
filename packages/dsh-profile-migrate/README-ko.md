# dsh-profile-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DSH 프로필 파일의 정규화 내보내기, 차이 기반 가져오기 및 구조 검증 플러그인입니다. PerryLink 커뮤니티의 서드파티 플러그인이며 DSH 공식 프로젝트와 무관합니다.

- **버전**: `0.1.3`
- **호환성**: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`
- **권한**: `tools:register`, `fs:read`, `fs:write`
- **라이선스**: Apache-2.0

## 이 플러그인이 필요한 이유

여러 장비나 환경 간에 DSH 프로필 JSON을 수동 복사하면 고정된 플러그인 버전이나 설정 변경 사항이 덮어써질 수 있습니다. `dsh-profile-migrate`는 프로필을 `version: 1` 스냅샷으로 정규화하고, 가져오기 전에 추가·삭제·설정 변경·버전 충돌을 명확히 구분해 안전한 마이그레이션을 돕습니다.

## 주요 기능 및 도구

| 도구 | 용도 | 주요 입력 및 출력 |
| --- | --- | --- |
| `profile_export` | 프로필을 정규화하고 검증하여 내보냄 | `input` 또는 `inputPath`, 선택적 `outPath` 입력; `{ version: 1, plugins: [...], settings: {} }`로 정규화하며 필요 시 `outPath`에 기록 |
| `profile_import` | 내보낸 프로필과 현재 프로필의 차이를 비교 및 병합 | `exported`/`exportPath`와 `current`/`currentPath` 입력; `added`, `removed`, `changed`, `conflict`, `unchanged` 반환; `dryRun: false`와 `currentPath`가 모두 주어진 경우에만 병합 결과 기록 |
| `profile_check` | 프로필 구조 유효성 검사 | 프로필 객체 또는 파일 경로 입력; `{ path, message }` 오류 목록 반환 |

차이 기준: `changed`는 이름과 버전이 같지만 `enabled` 또는 `config`가 다른 항목이며, `conflict`는 같은 이름에 서로 다른 알려진 버전이 두 개 존재하는 항목으로 사람이 해결할 때까지 현재 버전을 유지합니다.

## 설치 및 연결

```bash
dsh plugin --profile <name> add dsh-profile-migrate
```

로컬 모노레포 디렉터리에서 설치할 수도 있습니다:

```bash
dsh plugin --profile <name> add ./packages/dsh-profile-migrate
```

## 빠른 시작 및 설정

1. **검증 및 내보내기**: `profile_check`로 원본을 점검한 뒤 `profile_export`에 `inputPath`와 `outPath`를 전달해 정규화 스냅샷을 생성합니다.
2. **드라이런 후 병합**: `profile_import`로 `exportPath`와 `currentPath`를 먼저 비교하고, `added`/`changed`/`conflict`를 확인한 뒤 `dryRun: false`로 저장합니다.

전역 설정 파일이 필요 없으며 호출자가 지정한 경로만 읽고 씁니다.

## 경계, 보안 및 문서

- **호출자 지정 경로 전용**: DSH 라이브 프로필 저장소에 직접 접근하지 않으며 플러그인 다운로드, `settings` 충돌 자동 해결, 쓰기 롤백을 수행하지 않습니다.
- **충돌 보호**: 버전 충돌 시 항상 현재 버전을 유지합니다.
- **추가 문서**: [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)를 참고하세요.
