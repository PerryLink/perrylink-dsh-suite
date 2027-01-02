# dsh-compliance-evidence

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de evidências de conformidade para DeepSeek Harness.** Varre logs locais `*.jsonl`, mapeia registros para controles SOC 2, ISO 27001 e MLPS e gera pacotes com hash SHA-256 e relatório de lacunas. Plugin comunitário independente; **não afiliado à DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-compliance-evidence
# Ou instalar de um diretório local
dsh plugin --profile <name> add ./packages/dsh-compliance-evidence
```

Use na conversa, por exemplo:

> Execute `evidence_collect` em `./audit-logs` para montar o pacote com hash SHA-256 e `evidence_gaps` para listar controles cobertos, parciais e ausentes.

Remover:

```bash
dsh plugin --profile <name> remove dsh-compliance-evidence
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `evidence_collect` | Varre `*.jsonl` e monta pacote com SHA-256 | Entradas `evidenceDir`, opcionais `controlsPath` e `outputPath`; mapeia `type`/`action`/`evidenceType`/`types` para 8 controles iniciais (SOC 2 / ISO 27001 / MLPS); retorna `items` com SHA-256, `sha256` do pacote, contagens, `gaps` e `markdown` |
| `evidence_gaps` | Relata lacunas de cobertura de controles | Entradas `evidencePath` e opcional `controlsPath`; retorna controles cobertos, parciais e ausentes |

## Regras, estado e limites

- **Controles e escrita**: Caminho sugerido para controles customizados: `.dsh-compliance-evidence/controls.json`. Nenhum arquivo é gravado sem `outputPath`.
- **Controles iniciais**: Traz 8 controles de exemplo que exigem todos os `evidenceTypes`; substitua pela matriz da sua organização.
- **Escopo**: Organizador local de evidências apenas — **não** constitui certificação nem parecer de auditoria; sem assinatura digital, TSA ou retenção.

## Compatibilidade e segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e permissões**: Host-only, sem rede; declara `tools:register`, `fs:read` e `fs:write`.
- **Mais documentação**: Veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).
