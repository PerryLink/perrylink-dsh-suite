# dsh-audit-stream

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 해시 체인 JSONL 감사 스트림 플러그인.** 추가 전용 SHA-256 해시 체인 로그를 유지하며 무결성 검증, 테일 조회 및 JSONL / 단순 CEF 내보내기를 지원합니다. 독립 커뮤니티 플러그인이며 **DeepSeek 공식과 무관**합니다.

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-audit-stream
# 또는 로컬 디렉터리에서 설치
dsh plugin --profile <name> add ./packages/dsh-audit-stream
```

대화에서 감사 이벤트를 기록하고 검증하세요:

> `audit_append`로 배포 승인 이벤트를 추가한 뒤 `audit_tail`로 최근 5건과 해시 체인 무결성을 확인해 주세요.

플러그인 제거:

```bash
dsh plugin --profile <name> remove dsh-audit-stream
```

## 등록 도구

| 도구 | 용도 | 주요 입력 / 출력 |
| --- | --- | --- |
| `audit_append` | SHA-256 해시 체인 레코드 추가 | 이전 `prevHash`(제네시스 0 64자리)에 연결해 이벤트 기록 |
| `audit_tail` | 최근 레코드 조회 및 체인 검증 | 최근 N건과 해시 체인 검증 결과 반환 |
| `audit_export` | 감사 스트림 내보내기 | JSONL 또는 단순 CEF 형식으로 출력 |

## 저장 형식 및 경계

- **기본 경로**: `.dsh-audit/stream.jsonl`(`streamPath`로 변경 가능).
- **변조 감지(Tamper-evident)**: 각 줄의 SHA-256과 이전 해시를 연결해 과거 레코드 수정 여부를 감지합니다.
- **범위 고지**: 변조 **감지용**이며 변조 방지가 아닙니다. 전자서명·원격 앵커링·파일 잠금은 없으며 끝부분 삭제는 로컬만으로 감지할 수 없습니다.

## 호환성 및 보안 경계

- **호스트 및 런타임**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.1-alpha.1` 검증), Node.js `^24.22.3 || >=26.13.1`.
- **아키텍처 및 권한**: 순수 Host-only, 외부 통신 없음, `.dsh-audit/`용 `tools:register`·`fs:read`·`fs:write` 선언.
- **상세 문서**: [`docs/DETAIL.md`](docs/DETAIL.md) 및 [`docs/MARKET-en.md`](docs/MARKET-en.md) 참고.

## 개발 및 라이선스

```bash
pnpm test
```

라이선스: Apache-2.0([`LICENSE`](LICENSE)).
