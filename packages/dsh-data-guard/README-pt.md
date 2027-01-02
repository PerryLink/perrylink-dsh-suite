# dsh-data-guard

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin local de detecção e mascaramento de dados sensíveis para DeepSeek Harness.** Varre textos em busca de telefones, e-mails, documentos de identidade, cartões bancários e chaves de API, substituindo-os por `[REDACTED:TYPE]` antes de armazenar ou compartilhar. Detecção local por regex; nada sai da máquina. Plugin comunitário independente; **não afiliado à DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-data-guard
# Ou instalar de um diretório local
dsh plugin --profile <name> add ./packages/dsh-data-guard
```

Use na conversa, por exemplo:

> Execute `data_scan` em `./notes/export.txt` para detectar dados sensíveis e `data_redact` para retornar o texto mascarado.

Remover:

```bash
dsh plugin --profile <name> remove dsh-data-guard
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `data_scan` | Detecta identificadores sensíveis em texto | Entrada `text` ou `textPath`; retorna `{ type, severity, start, end, match }`, contagens por tipo/severidade e severidade máxima |
| `data_redact` | Substitui ocorrências por `[REDACTED:TYPE]` | Entrada `text` ou `textPath`; retorna texto mascarado e número de substituições |

## Regras, configuração e limites

- **Pacote integrado**: `phone`, `email`, `id_card`, `api_key`, `bank_card` (`id_card`/`api_key` critical, `phone`/`bank_card` high, `email` medium); sobreposições seguem a ordem das regras (`id_card` vence `bank_card`).
- **Regras customizadas**: `.dsh-dataguard/rules.json` (somente leitura) substitui o pacote integrado se existir; adiciona `g` preservando `i`/`m`/`s`/`u` e ignora regras inválidas; não grava arquivos.
- **Escopo**: Proteção heurística por regex, não um sistema de classificação de dados. Sem validação de checksum/Luhn, sem leitura de imagens/PDF/planilhas nem interceptação automática; revise antes de considerar conforme.

## Compatibilidade e segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e permissões**: Host-only, sem estado, somente leitura e sem rede; declara apenas `tools:register`.
- **Mais documentação**: Veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).
