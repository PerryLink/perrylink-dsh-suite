# dsh-check-engine

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Motor declarativo de pacotes de regras para DeepSeek Harness.** Avalia documentos de texto ou objetos JSON com pacotes integrados (`tender`, `ehs`) ou `*.json` personalizados, retornando achados estruturados e saída opcional SARIF 2.1.0. Plugin comunitário independente — **sem afiliação com a DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-check-engine
# ou instalar de um checkout local
dsh plugin --profile <name> add ./packages/dsh-check-engine
```

Execute um pacote de regras na conversa:

> Chame `check_packs` para listar pacotes disponíveis e depois execute `check_run` com `tender` e `format: "sarif"` sobre a proposta.

Remover o plugin:

```bash
dsh plugin --profile <name> remove dsh-check-engine
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `check_run` | Executar pacote de regras em texto ou JSON | Aceita `packId` / `packPath`, `text` / `data`, opcional `format: "sarif"`; retorna achados ou SARIF 2.1.0 |
| `check_packs` | Listar pacotes integrados e locais | Lista `tender`, `ehs` e pacotes `*.json` locais |

## Modos de regra e limites

- **Regras de texto**: suporta `required`, `forbidden` e `extract`.
- **Regras de campo JSON**: suporta `required`, `min`, `max`, `equals` e `pattern`.
- **Aviso de escopo**: os achados servem apenas como **sinais para revisão humana** — não substituem parecer jurídico, aprovação EHS ou certificação formal.

## Compatibilidade e limites de segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e capacidades**: Host-only puro, sem estado e somente leitura, sem rede, declara apenas `tools:register`.
- **Mais documentação**: veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).
