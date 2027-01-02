# dsh-certify

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Scorecard estático de empacotamento de plugins para DeepSeek Harness.** Avalia um diretório local de plugin em 7 verificações ponderadas e retorna pontuação 0–100, nota (A≥90, B≥80, C≥70, D≥60, F<60) e achados. Plugin comunitário independente — **sem afiliação com a DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-certify
# ou instalar de um checkout local
dsh plugin --profile <name> add ./packages/dsh-certify
```

Avalie um diretório local na conversa:

> Use `certify_plugin` em `./packages/dsh-8d` e mostre o detalhamento ponderado, a nota e os achados.

Remover o plugin:

```bash
dsh plugin --profile <name> remove dsh-certify
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `certify_plugin` | Executar scorecard estático de empacotamento | Aceita `pluginDir`; retorna pontuação 0–100, nota (A–F), 7 verificações e `findings` |

## Pontuação e limites

- **7 verificações ponderadas (100 pontos)**: `package.json` (25), `README` (15), `LICENSE` (10), testes (15), ícone (10), `locale` (10) e `cordis.patch.yml` (15).
- **Notas**: A (≥90), B (≥80), C (≥70), D (≥60), F (<60).
- **Aviso de escopo**: apenas **scorecard estático de empacotamento** — não executa código nem segue symlinks, e **não** é uma auditoria de segurança.

## Compatibilidade e limites de segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e capacidades**: Host-only puro, sem estado e somente leitura, sem rede, declara apenas `tools:register`.
- **Mais documentação**: veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).
