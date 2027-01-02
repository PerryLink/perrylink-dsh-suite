# dsh-context-atlas

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de mapa de contexto para DeepSeek Harness.** Analisa uma transcrição para reportar tokens por papel e seção Markdown, parágrafos duplicados e eventos de compactação, gerando um relatório somente leitura com recomendações sem editar o histórico. Plugin comunitário independente; **não afiliado à DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-context-atlas
# Ou instalar de um diretório local
dsh plugin --profile <name> add ./packages/dsh-context-atlas
```

Use na conversa, por exemplo:

> Use `context_atlas` em `./data/transcript.json` (`top: 10`) para listar tokens por papel e seção, duplicados e eventos de compactação.

Remover:

```bash
dsh plugin --profile <name> remove dsh-context-atlas
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `context_atlas` | Mapeia tokens, duplicados e compactações | Entrada `transcript` ou `transcriptPath` e opcional `top` (`10`); retorna `totalChars`, `totalTokens` (`ceil(chars / 4)`), `byRole`, `bySection`, `duplicates` (top 5), `compactionEvents` e pelo menos 3 `recommendations` |

## Regras e limites

- **Entrada flexível**: `messages[].content` aceita string, número ou lista de blocos; detecta eventos com `compact`, `summar`, `truncat`, `prune`, `compress` ou `condens`.
- **Limites heurísticos**: A contagem de tokens usa `chars / 4` (não um tokenizador real), podendo divergir em CJK ou código; seções dependem de títulos Markdown e duplicados comparam repetições exatas com ≥40 caracteres normalizados.
- **Somente leitura**: Nunca compacta nem altera a transcrição.

## Compatibilidade e segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e permissões**: Host-only, sem estado, somente leitura e sem rede; declara apenas `tools:register`.
- **Mais documentação**: Veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).
