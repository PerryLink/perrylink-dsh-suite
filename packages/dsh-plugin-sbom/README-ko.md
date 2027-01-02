# dsh-plugin-sbom

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH 플러그인 디렉터리용 결정적 파일 단위 SBOM 생성 및 SHA-256 검증 플러그인(버전 `0.1.3`).

> `perrylink`가 유지 관리하는 독립 서드파티 플러그인입니다. DSH 코어 프로젝트나 공급망 서명 플랫폼과 제휴 관계가 아닙니다.

## 주요 기능

`dsh-plugin-sbom`은 고정 상태 경로 없이(`outPath` 호출자 지정) 두 도구를 등록합니다:

- `sbom_generate`: `pluginDir`의 모든 일반 파일(`node_modules`, `.git`, `.hg`, `.svn`, 심볼릭 링크 제외)을 SHA-256으로 해싱해 타임스탬프 없는 결정적 `DSH-Plugin-SBOM`(`rootHash`, 정렬된 `components`)을 생성하고 선택적으로 `outPath`에 저장합니다.
- `sbom_verify`: `pluginDir`을 인라인 `sbom` 또는 `sbomPath`와 비교해 `missing`, `changed`, `extra`, `verified`를 반환합니다(`pluginDir` 내부 SBOM 파일 자체는 무시).

## 설치 및 요구 사항

```bash
dsh plugin --profile <name> add dsh-plugin-sbom
```

모노레포 로컬 경로로 설치:

```bash
dsh plugin --profile <name> add ./packages/dsh-plugin-sbom
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` 검증)
- Node.js: `^24.22.3 || >=26.13.1`
- 권한: `tools:register`, `fs:read`, `fs:write`

## 빠른 시작

1. `sbom_generate`로 플러그인 디렉터리의 파일 단위 SBOM을 생성합니다.
2. `sbom_verify`로 누락·변경·추가 파일 드리프트를 점검합니다.

## 제한 사항

- 미서명 파일 단위 SBOM이며 의존성 내용 해싱이나 취약점 스캔은 수행하지 않습니다.
- `sbom_verify`는 파일명과 SHA-256만 비교해 우발적 드리프트 감지에 적합하며 서명·PKI·투명성 로그·UI는 제공하지 않습니다.

## 문서 및 라이선스

- [상세 참조](docs/DETAIL.md) · [마켓 개요 (EN)](docs/MARKET-en.md) · [마켓 개요 (ZH)](docs/MARKET-zh.md) · [스크린샷 스토리보드](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: Apache-2.0 ([LICENSE](LICENSE))
