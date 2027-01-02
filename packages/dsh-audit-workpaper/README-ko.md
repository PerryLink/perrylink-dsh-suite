# dsh-audit-workpaper

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 감사 조서 플러그인.** 계정, 표본, 증빙, 결론을 로컬에 기록하고 완결성·교차 색인·중요성(`material` / `materiality`) 커버리지를 점검하며 Markdown / CSV로 내보냅니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관**합니다.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-audit-workpaper
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-audit-workpaper
```

대화에서 조서를 작성하고 점검하세요:

> `workpaper_create`로 매출채권 조서와 표본·증빙을 등록한 뒤 `workpaper_check`로 교차 색인과 중요성 커버리지를 확인해 주세요.

플러그인 제거:

```bash
dsh plugin --profile <name> remove dsh-audit-workpaper
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `workpaper_create` | 감사 조서 생성 및 저장 | 계정, 표본, 증빙, 결론을 로컬 저장소에 기록 |
| `workpaper_check` | 완결성 및 커버리지 점검 | 필수 필드, 교차 색인 일관성, `material` / `materiality` 커버리지 검증 |
| `workpaper_export` | 조서 내보내기 | `.dsh-audit-wp/exports/`에 Markdown 또는 CSV 출력 |

## 저장소 및 경계

- **로컬 저장**: 조서는 `.dsh-audit-wp/workpapers.json`, 내보내기 파일은 `.dsh-audit-wp/exports/`에 저장됩니다.
- **구조화 점검**: 누락 항목, 끊긴 증빙 참조, 중요성 커버리지 미달을 탐지합니다.
- **범위 고지**: 구조화 체크리스트 보조 도구일 뿐 공식 감사 의견이 아니며, 잠금 없는 로컬 JSON 저장소를 사용합니다.

## 호환성 및 보안 경계

- **호스트 및 런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.1-alpha.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처 및 권한**: 순수 Host-only, 외부 통신 없음, `.dsh-audit-wp/`용 `tools:register`·`fs:read`·`fs:write` 선언.
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md) 및 [`docs/MARKET-en.md`](docs/MARKET-en.md) 참고.

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0([`LICENSE`](LICENSE)).
