# dsh-workspace-index

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin leve de índice local por substring para DSH (DeepSeek Shell) que constrói um índice JSON consultável a partir de entradas de arquivo fornecidas pelo chamador e filtra por texto, tag e extensão.

> **Aviso de independência**: Projeto comunitário independente mantido pela PerryLink, sem afiliação com a DeepSeek ou a equipe oficial do DSH.

## Recursos principais

- **Construir índice (`index_build`)**: Recebe `files` em linha ou `filesPath` com `{ path, size?, tags?, text? }` (`size` usa por padrão o tamanho em bytes UTF-8 de `text`, caminhos duplicados mantêm a última entrada e caminhos ficam relativos a `root`) e grava em `.dsh-workspace-index/index.json` ou `indexPath`.
- **Consultar índice (`index_query`)**: Filtra um índice salvo ou objeto `index` em linha por `{ text, tag, ext, limit }`.

## Instalação e configuração

```bash
dsh plugin --profile <name> add dsh-workspace-index
# Ou a partir de um clone local do monorepo
dsh plugin --profile <name> add ./packages/dsh-workspace-index
```

Permissões: `tools:register`, `fs:read`, `fs:write`. Compatibilidade: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Exemplo de uso

```json
{
  "tool": "index_build",
  "arguments": {
    "root": "/workspace/demo",
    "files": [
      { "path": "/workspace/demo/src/app.js", "tags": ["core"], "text": "export function run() {}" }
    ]
  }
}
```

Depois de construir, consulte com `index_query` (por exemplo `{ "text": "export", "ext": ".js", "limit": 20 }`).

## Armazenamento local e limites

- **Armazenamento**: Padrão em `.dsh-workspace-index/index.json`, ajustável via `indexPath`.
- **Limites**: Índice por substring, não um motor de busca de texto completo (sem radicalização, tokenização, modelo de ranqueamento ou filtro de permissões); indexa apenas texto fornecido pelo chamador e nunca percorre o sistema de arquivos, lê arquivos, segue links simbólicos, exclui segredos ou monitora alterações; reconstrua ao mudar o workspace (workspaces grandes geram arquivos JSON grandes).

## Documentação e licença

- Detalhes técnicos: `docs/DETAIL.md`
- Materiais de catálogo: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licença: Apache-2.0
