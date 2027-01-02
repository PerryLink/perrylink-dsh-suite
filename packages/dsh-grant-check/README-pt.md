# dsh-grant-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Verificador prévio e sem estado de propostas de fomento para DSH: valida texto simples e dados orçamentários com regras configuráveis de seção, regex e soma.

> **Aviso de não afiliação**: `dsh-grant-check` é um plugin comunitário mantido de forma independente pela PerryLink, sem afiliação ou endosso oficial do projeto DSH, da NSFC ou de qualquer agência de fomento.

## Principais recursos

- **Pré-verificação (`grant_check`)**: aceita `text`/`textPath`, `data`/`dataPath` opcional de orçamento e `checklistPath`; retorna `findings` por regra e `summary` com totais (aprovadas/reprovadas/ignoradas) e pontuação.
- **Checklist de exemplo incluso (`checklists/nsfc.json`)**: traz 8 regras não oficiais no estilo NSFC: `NSFC-01` seção 立项依据 (≥80 caracteres), `NSFC-02` seção 研究内容 (≥60), `NSFC-03` seção 研究基础 (≥40), `NSFC-04` soma orçamentária, `NSFC-05` regex de ética, `NSFC-06` regex de cronograma, `NSFC-07` seção de referências e `NSFC-08` regex de assinatura/carimbo.
- **3 tipos de regras**: suporta `section` (`aliases`, `minChars`), `regex` (`required`/`forbidden`) e `sum` (`itemsField`, `totalField`, `amountKeys`, `tolerance`; dados ausentes são ignorados como `no-data`).
- **Sem estado**: não grava nenhum arquivo de estado em disco.

## Instalação

```bash
dsh plugin --profile <name> add dsh-grant-check
```

A partir do caminho local no monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-grant-check
```

## Ferramentas e checklists

- **`grant_check`**: executa a verificação sobre o texto simples da proposta e dados orçamentários opcionais.
- **`checklists/nsfc.json`**: exemplo não oficial incluso; use `checklistPath` para aplicar seu próprio checklist.

## Requisitos e permissões

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Versão do pacote**: `0.1.3`
- **Permissões**: `tools:register`

## Limites e licença

Apenas checklist lexical pré-submissão: não lê PDF/DOCX, não verifica veracidade, carimbos ou digitalizações, não constitui consultoria jurídica/financeira/oficial e `100/100` não garante aprovação. Licença Apache-2.0.
