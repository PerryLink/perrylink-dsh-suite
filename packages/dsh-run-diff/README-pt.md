# dsh-run-diff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Comparação agregada somente leitura entre duas execuções do DSH: passos, tokens, duração, uso de ferramentas e falhas. Plugin comunitário de terceiros da PerryLink; não é afiliado ao projeto oficial DSH.

- **Versão**: `0.1.2`
- **Compatibilidade**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`
- **Licença**: Apache-2.0

## Por que este plugin

Após ajustar prompts, trocar de modelo ou alterar ferramentas, inspecionar manualmente dois traces brutos dificulta medir variações de passos, tokens, duração e falhas. `dsh-run-diff` compara duas execuções em modo somente leitura (arrays inline, `{ events }`, JSON ou JSONL) e retorna deltas agregados com `topChanges` ordenados por variação absoluta.

## Capacidades e ferramentas

| Ferramenta | Finalidade | Entradas e saídas principais |
| --- | --- | --- |
| `diff_runs` | Compara métricas agregadas, contagem de ferramentas e falhas entre duas execuções | Aceita `a`/`aPath` e `b`/`bPath` (padrão `.dsh-run-diff/a.json` e `.dsh-run-diff/b.json`); retorna deltas de `steps`, `tokensIn`, `tokensOut`, `durationMs`, `tools.{added,removed,changed,unchanged}`, `failures.{added,removed,changed}` e `topChanges` ordenados pelo delta absoluto |

Tolerância a falhas: linhas JSONL inválidas são contabilizadas em `malformed` sem interromper a comparação; valores negativos ou não numéricos contam como `0`.

## Instalação e ativação

```bash
dsh plugin --profile <name> add dsh-run-diff
```

Ou instale a partir do diretório local do monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-diff
```

## Início rápido e configuração

1. **Arquivos padrão**: salve os traces de referência e candidato em `.dsh-run-diff/a.json` e `.dsh-run-diff/b.json` e chame `diff_runs`.
2. **Entradas personalizadas**: passe `a`/`aPath` e `b`/`bPath` como JSON, JSONL, array ou `{ events }` para analisar deltas e `topChanges`.

Somente leitura, sem configuração global e sem gravações em disco.

## Limites, segurança e documentação

- **Apenas estatísticas agregadas**: não executa nem retoma traces, não pareia eventos por ID, não alinha timestamps, não compara textos de prompt/saída, não atribui tokens por ferramenta nem emite vereditos de regressão.
- **Zero gravações**: lê apenas as entradas fornecidas sem modificar arquivos nem gravar estado.
- **Mais documentação**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) e [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
