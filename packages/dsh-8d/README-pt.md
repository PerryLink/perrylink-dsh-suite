# dsh-8d

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Verificador de completude de relatórios 8D / CAPA para DeepSeek Harness.** Verifica as disciplinas D1–D8 e seus elementos-chave, retornando status por etapa, `findings`, pontuação `summary` (0–100) e indicador `ready`. Plugin comunitário independente — **sem afiliação com a DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-8d
# ou instalar de um checkout local
dsh plugin --profile <name> add ./packages/dsh-8d
```

Acione a verificação na conversa:

> Use `eightd_check` para verificar se `./reports/8d-2026-04.md` cobre todas as disciplinas D1–D8 e liste os elementos ausentes.

Remover o plugin:

```bash
dsh plugin --profile <name> remove dsh-8d
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `eightd_check` | Verificar completude de relatórios 8D / CAPA | Aceita `input` / `inputPath` / `text` / `textPath`; retorna status D1–D8, `findings`, pontuação `summary` (0–100) e `ready` |
| `eightd_template` | Gerar modelo padrão 8D / CAPA | Retorna estrutura com todas as seções obrigatórias D1–D8 |

## Regras e escopo

- **Cobertura etapa por etapa D1–D8**: cobre D1 (equipe), D2 (problema), D3 (contenção), D4 (causa raiz), D5 (ações corretivas permanentes), D6 (implementação e verificação), D7 (prevenção) e D8 (encerramento).
- **Correspondência léxica determinística**: verificações offline reproduzíveis por palavras-chave para revisão prévia.
- **Aviso de escopo**: apenas pré-verificação de completude — **não** substitui parecer de auditoria de qualidade, certificação IATF 16949 ou formulário CAPA médico regulado.

## Compatibilidade e limites de segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e capacidades**: Host-only puro, sem estado, sem chamadas de rede, declara apenas `tools:register`.
- **Mais documentação**: veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).
