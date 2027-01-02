# dsh-contract-obligation

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de extração de obrigações contratuais e registro local de prazos para DeepSeek Harness.** Extrai cláusulas com obrigações ou prazos, identifica a parte responsável, normaliza datas em `dueAt` e acompanha vencimentos em um livro JSON local. Plugin comunitário independente; **não afiliado à DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-contract-obligation
# Ou instalar de um diretório local
dsh plugin --profile <name> add ./packages/dsh-contract-obligation
```

Use na conversa, por exemplo:

> Execute `obligation_extract` em `./contracts/vendor.txt` e depois `obligation_ledger` (`add` e `due`) para registrar obrigações e listar itens com vencimento em 14 dias.

Remover:

```bash
dsh plugin --profile <name> remove dsh-contract-obligation
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `obligation_extract` | Extração somente leitura de cláusulas e prazos | Entrada `text` ou `textPath`; retorna `party`, `obligation`, `deadline`, `clause` e `line` (base 1) |
| `obligation_ledger` | Gerencia o livro JSON local e consulta vencimentos | Entradas `action` (`add`/`list`/`due`) e opcional `ledgerPath`; `add` deduplica; `due` retorna itens abertos em `days` (padrão `14`, incluindo vencidos) ordenados por `daysLeft` |

## Regras, estado e limites

- **Extração e estado**: Reconhece termos de obrigação em chinês/inglês e datas relativas/absolutas; salva por padrão em `.dsh-contract/ledger.json` (criado no primeiro `add`, ajustável por `ledgerPath`).
- **Limites heurísticos**: Regex pode perder obrigações parafraseadas ou capturar cláusulas sem dever; atribui à primeira parte citada e conta dias úteis como dias corridos.
- **Escopo**: `due` apenas filtra na leitura (sem lembretes). Sem PDF/DOCX/OCR ou validação de assinatura; **não** é aconselhamento jurídico.

## Compatibilidade e segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e permissões**: Host-only, sem rede; declara `tools:register`, `fs:read` e `fs:write`.
- **Mais documentação**: Veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).
