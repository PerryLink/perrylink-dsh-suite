# dsh-audit-workpaper

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin local de papéis de trabalho de auditoria para DeepSeek Harness.** Registra contas, amostras, evidências e conclusões, verifica completude, referências cruzadas e cobertura de materialidade (`material` / `materiality`), e exporta em Markdown ou CSV. Plugin comunitário independente — **sem afiliação com a DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-audit-workpaper
# ou instalar de um checkout local
dsh plugin --profile <name> add ./packages/dsh-audit-workpaper
```

Crie e verifique um papel de trabalho na conversa:

> Use `workpaper_create` para registrar um papel de contas a receber com amostras e evidências, e depois `workpaper_check` para validar índices cruzados e cobertura de materialidade.

Remover o plugin:

```bash
dsh plugin --profile <name> remove dsh-audit-workpaper
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `workpaper_create` | Criar ou salvar papel de trabalho | Armazena contas, amostras, evidências e conclusões localmente |
| `workpaper_check` | Verificar completude e cobertura | Valida campos obrigatórios, referências cruzadas e cobertura `material` / `materiality` |
| `workpaper_export` | Exportar papéis de trabalho | Grava arquivos Markdown ou CSV em `.dsh-audit-wp/exports/` |

## Armazenamento e limites

- **Persistência local**: salva papéis em `.dsh-audit-wp/workpapers.json` e exportações em `.dsh-audit-wp/exports/`.
- **Checagens estruturadas**: identifica campos ausentes, referências de evidência quebradas e baixa cobertura de materialidade.
- **Aviso de escopo**: apenas checklist estruturado — **não** constitui parecer formal de auditoria; armazenamento JSON local sem lock de arquivo.

## Compatibilidade e limites de segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e capacidades**: Host-only puro, sem rede; declara `tools:register`, `fs:read` e `fs:write` para `.dsh-audit-wp/`.
- **Mais documentação**: veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).
