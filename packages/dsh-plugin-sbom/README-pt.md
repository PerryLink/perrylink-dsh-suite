# dsh-plugin-sbom

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH para geração determinística de SBOM por arquivo e verificação SHA-256 em diretórios de plugins (versão `0.1.3`).

> Plugin independente de terceiros (mantido por `perrylink`). Não afiliado nem endossado pelo projeto principal DSH ou por plataformas de assinatura de cadeia de suprimentos.

## O que faz

`dsh-plugin-sbom` não fixa caminhos de estado (`outPath` é escolhido pelo chamador) e registra duas ferramentas:

- `sbom_generate`: calcula SHA-256 de cada arquivo regular em `pluginDir` (excluindo `node_modules`, `.git`, `.hg`, `.svn` e links simbólicos), retorna um `DSH-Plugin-SBOM` determinístico sem carimbo de data (`rootHash` e `components` ordenados) e opcionalmente grava em `outPath`.
- `sbom_verify`: compara `pluginDir` com um `sbom` inline ou `sbomPath`, retornando `missing`, `changed`, `extra` e `verified` (ignora o próprio SBOM se estiver dentro de `pluginDir`).

## Instalação e requisitos

```bash
dsh plugin --profile <name> add dsh-plugin-sbom
```

Ou a partir do monorepo via caminho local:

```bash
dsh plugin --profile <name> add ./packages/dsh-plugin-sbom
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Gere o SBOM determinístico de um diretório de plugin com `sbom_generate`.
2. Verifique arquivos ausentes, alterados ou extras com `sbom_verify`.

## Limitações

- Apenas SBOM em nível de arquivo e sem assinatura; não calcula hash do conteúdo de dependências nem faz varredura de vulnerabilidades.
- `sbom_verify` compara apenas nomes e SHA-256 (detecta deriva acidental, não um atacante determinado); sem assinatura, PKI, log de transparência ou UI.

## Documentação e licença

- [Referência detalhada](docs/DETAIL.md) · [Resumo de mercado (EN)](docs/MARKET-en.md) · [Resumo de mercado (ZH)](docs/MARKET-zh.md) · [Roteiro de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licença: Apache-2.0 ([LICENSE](LICENSE))
