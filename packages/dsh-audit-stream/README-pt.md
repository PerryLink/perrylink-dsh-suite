# dsh-audit-stream

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Fluxo de auditoria JSONL encadeado por hash para DeepSeek Harness.** Mantém um log append-only com cadeia SHA-256, verificação de integridade, leitura final e exportação para JSONL ou CEF simples. Plugin comunitário independente — **sem afiliação com a DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-audit-stream
# ou instalar de um checkout local
dsh plugin --profile <name> add ./packages/dsh-audit-stream
```

Registre e valide eventos na conversa:

> Use `audit_append` para registrar uma aprovação de deploy e depois `audit_tail` para ler os últimos 5 itens e verificar a integridade da cadeia.

Remover o plugin:

```bash
dsh plugin --profile <name> remove dsh-audit-stream
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `audit_append` | Anexar registro encadeado SHA-256 | Grava evento vinculado ao `prevHash` (64 zeros no gênese) |
| `audit_tail` | Ler registros recentes e validar cadeia | Retorna as últimas N entradas e o status de integridade |
| `audit_export` | Exportar o fluxo de auditoria | Exporta registros em formato JSONL ou CEF simples |

## Armazenamento e limites

- **Caminho padrão**: `.dsh-audit/stream.jsonl` (ajustável via `streamPath`).
- **Evidência de adulteração**: cada linha calcula SHA-256 com o hash anterior para detectar alterações retroativas.
- **Aviso de escopo**: **evidencia adulteração**, mas não é à prova de adulteração — sem assinatura criptográfica, ancoragem remota ou lock de arquivo; remoção de sufixo não é detectável apenas localmente.

## Compatibilidade e limites de segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e capacidades**: Host-only puro, sem rede; declara `tools:register`, `fs:read` e `fs:write` para `.dsh-audit/`.
- **Mais documentação**: veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).
