# dsh-data-repro

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de manifesto de reprodutibilidade de dados e código para DeepSeek Harness.** Fixa as entradas de uma análise com hashes SHA-256 por arquivo, metadados de ambiente e comandos, e verifica desvios: arquivos ausentes, alterados ou extras. Plugin comunitário independente; **não afiliado à DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-data-repro
# Ou instalar de um diretório local
dsh plugin --profile <name> add ./packages/dsh-data-repro
```

Use na conversa, por exemplo:

> Execute `repro_pack` em `./analysis` para gerar um manifesto SHA-256 e `repro_check` antes de publicar para detectar arquivos ausentes, alterados ou extras.

Remover:

```bash
dsh plugin --profile <name> remove dsh-data-repro
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `repro_pack` | Gera manifesto com SHA-256 de pasta ou lista de arquivos | Entradas `dir` (ou `files`), caminho e relatório opcionais; grava `{ files, env, commands }` com SHA-256 por arquivo e relatório Markdown opcional |
| `repro_check` | Compara manifesto com o diretório atual | Entrada `manifestPath` ou `manifest` inline; retorna `missing`, `changed`, `extra` e `ok` estrito |

## Manifesto, estado e limites

- **Caminhos e exclusões**: Caminhos relativos, ordenados e com `/`; ignora `.git`, `node_modules` e `.dsh-*`, parando em `maxFiles` (`5000`) com `truncated`.
- **Arquivo de estado**: `.dsh-repro/manifest.json` por padrão (configurável por parâmetro).
- **Escopo**: Apenas verificação de integridade de entradas — **não** é prova completa de reprodutibilidade; não captura pacotes de SO, contêineres, snapshots de banco nem sementes aleatórias e nunca executa comandos; `extra` é estrito.

## Compatibilidade e segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e permissões**: Host-only, sem rede; declara `tools:register`, `fs:read` e `fs:write`.
- **Mais documentação**: Veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).
