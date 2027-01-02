# dsh-sandbox-attest

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 샌드박스 설정 스냅샷의 정규화 JSON 증명, SHA-256 다이제스트, 환경 해싱 및 최상위 필드 드리프트 감지 플러그인입니다. PerryLink 커뮤니티의 서드파티 플러그인이며 DSH 공식 프로젝트와 무관합니다.

- **버전**: `0.1.2`
- **호환성**: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증), Node.js `^24.22.3 || >=26.13.1`
- **권한**: `tools:register`, `fs:read`, `fs:write`
- **라이선스**: Apache-2.0

## 이 플러그인이 필요한 이유

여러 환경에서 에이전트 샌드박스를 감사할 때는 원시 환경 변수를 노출하지 않고 선언된 정책을 결정적 스냅샷으로 고정해 설정 드리프트를 확인해야 합니다. `dsh-sandbox-attest`는 설정을 정규화해 SHA-256 다이제스트를 생성하고 6개 최상위 필드의 변화를 비교합니다.

## 주요 기능 및 도구

| 도구 | 용도 | 주요 입력 및 출력 |
| --- | --- | --- |
| `sandbox_attest` | 정규화 증명 및 SHA-256 다이제스트 생성 | 인라인 `config` 또는 `configPath`, 선택적 `outPath` 입력; 정규화 `attestation`, 정규화 JSON, SHA-256 `hash`, 검증 경고 반환; `outPath` 지정 시 `{ attestation, canonical, hash }` 저장 |
| `sandbox_drift` | 기준 스냅샷과 현재 스냅샷의 최상위 드리프트 비교 | `baseline`/`baselinePath`와 `current`/`currentPath`(원시 증명 또는 봉투 형식) 입력; 변경된 최상위 필드(`sandboxMode`, `network`, `filesystem`, `allowedTools`, `deniedTools`, `envHash`), 전후 값 및 양측 유효성 반환 |

정규화 규칙: `network`/`filesystem`은 축약형도 허용하며 `mode`와 정렬 목록으로 정규화; `allowedTools`/`deniedTools`는 중복 제거 및 정렬(순서 무관 해시); `envHash`는 `config.env` 정규화 JSON의 SHA-256이며 원시 `env`는 포함되지 않습니다(명시적 `envHash`는 유지·검증).

## 설치 및 연결

```bash
dsh plugin --profile <name> add dsh-sandbox-attest
```

로컬 모노레포 디렉터리에서 설치할 수도 있습니다:

```bash
dsh plugin --profile <name> add ./packages/dsh-sandbox-attest
```

## 빠른 시작 및 설정

1. **기준 증명 생성**: `sandbox_attest`에 `config`(또는 `configPath`)와 선택적 `outPath`(예: `.dsh-sandbox-attest/attestation.json`)를 전달합니다.
2. **드리프트 감지**: `sandbox_drift`로 기준과 현재 스냅샷을 비교해 변경된 필드를 검토합니다.

고정 상태 경로가 없으며 `outPath`가 주어질 때만 파일을 씁니다.

## 경계, 보안 및 문서

- **권고성 기록 도구이며 강제 집행 아님**: 실행 중인 샌드박스를 시작·검사·수정하지 않으며 실제 프로세스 환경 변수를 읽지 않습니다. 허위 스냅샷을 전달해도 유효한 형식의 증명이 생성됩니다.
- **비교 및 신뢰 한계**: 6개 최상위 필드 단위로만 비교하며(중첩 키 단위 diff 없음) 전자서명, PKI 또는 변조 방지 저장소를 제공하지 않습니다.
- **추가 문서**: [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)를 참고하세요.
