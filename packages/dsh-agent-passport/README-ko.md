# dsh-agent-passport

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 에이전트 신원 레지스트리 및 권한 감사 플러그인.** 에이전트별 스코프, 도구 허용 목록(`*` 및 `db_*` 와일드카드 지원), 만료 시점을 등록하고 모든 권한 검증을 JSONL 감사 로그에 기록합니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관**합니다.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-agent-passport
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-agent-passport
```

대화에서 신원을 등록하고 검증하세요:

> `identity_bind`로 `analyst-bot`에 읽기 전용 스코프와 `db_*` 허용 목록을 바인딩한 뒤 `identity_check`로 `db_query` 권한을 확인해 주세요.

플러그인 제거:

```bash
dsh plugin --profile <name> remove dsh-agent-passport
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `identity_bind` | 에이전트 신원 등록 또는 갱신 | 에이전트 ID, 스코프, 도구 허용 목록(`*`, `db_*`), 만료 시간 바인딩 |
| `identity_check` | 도구 호출 권한 검사 | `allow` / `deny` / `expired` 반환 및 감사 로그 추가 |
| `identity_list` | 등록된 신원 목록 조회 | 레지스트리 내 에이전트 목록과 상태 요약 반환 |

## 상태 파일 및 경계

- **로컬 저장소**: `.dsh-identity/registry.json`에 신원을 저장하고 `.dsh-identity/audit.jsonl`에 감사 기록을 추가합니다.
- **와일드카드 허용 목록**: 전체 `*` 및 접두/접미 패턴(`db_*`)을 지원하며 만료 후 자동으로 `expired`를 반환합니다.
- **범위 고지**: **권고용** 점검 도구로 암호화·전자서명·해시 체인은 제공하지 않으며 로컬 시스템 시계를 신뢰합니다.

## 호환성 및 보안 경계

- **호스트 및 런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.1-alpha.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처 및 권한**: 순수 Host-only, 외부 통신 없음, `.dsh-identity/` 접근을 위해 `tools:register`·`fs:read`·`fs:write` 선언.
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md) 및 [`docs/MARKET-en.md`](docs/MARKET-en.md) 참고.

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0([`LICENSE`](LICENSE)).
