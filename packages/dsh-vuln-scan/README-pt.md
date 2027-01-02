# dsh-vuln-scan

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin somente leitura e totalmente offline para DSH (DeepSeek Shell) que compara listas explícitas de dependências com uma base local de avisos em JSON e resume achados por severidade.

> **Aviso de independência**: Projeto comunitário independente mantido pela PerryLink, sem afiliação com a DeepSeek ou a equipe oficial do DSH.

## Recursos principais

- **Varredura offline (`vuln_scan`)**: Compara `deps` em linha ou `depsPath` contra `.dsh-vuln/advisories.json` (ou `dbPath`), retornando achados, contagens por severidade, maior severidade e pacotes com mais avisos.
- **Inspecionar base local (`vuln_db`)**: Lista avisos locais com filtro exato de pacote e `limit`.
- **Entradas flexíveis e comparadores simples**: Aceita `[{ name, version }]`, `["name@version"]`, `{ dependencies, devDependencies, optionalDependencies }` ou mapa simples nome-versão; suporta `*`, versão exata e `<=`, `>=`, `<`, `>`, `=` por segmentos numéricos.

## Instalação e configuração

```bash
dsh plugin --profile <name> add dsh-vuln-scan
# Ou a partir de um clone local do monorepo
dsh plugin --profile <name> add ./packages/dsh-vuln-scan
```

Permissões: `tools:register`. Compatibilidade: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Exemplo de uso

```json
{
  "tool": "vuln_scan",
  "arguments": {
    "depsPath": "package.json",
    "dbPath": ".dsh-vuln/advisories.json"
  }
}
```

Consulte as regras locais com `vuln_db` e execute `vuln_scan` para conferir dependências offline.

## Entradas e limites

- **Base opcional somente leitura**: Lê `.dsh-vuln/advisories.json` por padrão (ausência equivale a base vazia com 0 achados sem erro) e não grava nada em disco.
- **Limites**: Totalmente offline (nunca busca feeds OSV ou npm); não interpreta `~`, `^`, `||` nem faixas npm; não resolve dependências transitivas, lockfiles, peer deps ou aliases, nem valida a precisão dos avisos; não substitui `npm audit` nem OSV-Scanner.

## Documentação e licença

- Detalhes técnicos: `docs/DETAIL.md`
- Materiais de catálogo: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licença: Apache-2.0
