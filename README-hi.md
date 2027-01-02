# perrylink-dsh-suite

[![npm version](https://img.shields.io/npm/v/perrylink-dsh-suite?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/perrylink-dsh-suite) [![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](#सुरक्षा-सीमाएँ-और-संगतता) [![dshfind downloads](https://dshfind.com/api/badge/PerryLink/perrylink-dsh-suite?metric=downloads)](https://dshfind.com/plugins/PerryLink/perrylink-dsh-suite?ref=badge)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**PerryLink एंटरप्राइज़ Host-only प्लगइन मोनोरेपो सूट — 59 स्वतंत्र रूप से प्रकाशित DeepSeek Harness प्लगइन्स (129 टूल्स, 598 यूनिट टेस्ट), जो सुरक्षा गवर्नेंस, अनुपालन ऑडिट, डेटा इंजीनियरिंग, अनुसंधान, स्वास्थ्य सेवा, वित्त और मल्टी-एजेंट कार्यप्रवाह को कवर करते हैं।**

<!-- automd:compat -->
> **संगतता**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (सभी 59 पैकेज `0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के लिए अनुकूलित: सख्त `output.schema` और रीड-ओनली `isConcurrencySafe`) · Node.js `^24.22.3 || >=26.13.1` · लाइसेंस `Apache-2.0` · अंतिम सत्यापन `dsh-v0.4.1-alpha.1` (2026-12-29)
<!-- /automd:compat -->

> PerryLink द्वारा अनुरक्षित स्वतंत्र समुदाय प्लगइन सूट (**DeepSeek से संबद्ध नहीं**)। यह रिपॉजिटरी 59 स्वतंत्र प्लगइन पैकेजों का मोनोरेपो है; केवल आवश्यक व्यक्तिगत सब-पैकेज इंस्टॉल करें।

## त्वरित शुरुआत

1. नीचे दी गई तालिका से आवश्यक प्लगइन चुनें और अपने DSH प्रोफ़ाइल में इंस्टॉल करें (उदाहरण के लिए `dsh-egress`):

```bash
dsh plugin --profile <name> add dsh-egress
```

या स्थानीय चेकआउट से एकल सब-पैकेज इंस्टॉल करें:

```bash
dsh plugin --profile <name> add ./packages/dsh-egress
```

2. सत्यापित करें कि प्लगइन माउंट हो गया है:

```bash
# macOS / Linux
dsh --profile <name> --dump-config | grep -A4 'dsh-egress'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-egress' -Context 0,4
```

3. बातचीत में सीधे टूल चलाएँ, या `0.4.1-alpha.1` के डिफ़ॉल्ट PTC (`run_code`) मोड में कई रीड-ओनली टूल्स को समानांतर में जोड़ें:

> वर्तमान कार्यक्षेत्र की आउटबाउंड डोमेन नीति की जाँच करने और संरचित जोखिम सूची देने के लिए `egress_check` का उपयोग करें।

4. किसी एक प्लगइन को हटाएँ:

```bash
dsh plugin --profile <name> remove dsh-egress
```

### DSH Desktop मार्केट से इंस्टॉल करें

सभी PerryLink प्लगइन्स DSH Desktop के अंतर्निहित मार्केट में उपलब्ध हैं: **मार्केट → स्रोत → स्रोत जोड़ें → पेस्ट करें** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ चुनें**। आप **Plugins → Experimental plugins → Custom plugin indexes** में कस्टम इंडेक्स `https://raw.githubusercontent.com/PerryLink/perrylink-dsh-suite/main/index.json` भी जोड़ सकते हैं। इंस्टॉलेशन के लिए मार्केट का npm पहचान सत्यापन और आपकी पुष्टि आवश्यक है।

## 59 स्वतंत्र प्लगइन्स और टूल्स

प्रत्येक सब-पैकेज `packages/<name>` के अंतर्गत स्थित है, शुद्ध Host-only आर्किटेक्चर (कोई बिल्ड चरण नहीं, DSH के बाहर कोई रनटाइम निर्भरता नहीं) का उपयोग करता है, और `0.4.1-alpha.1` के लिए संरचित आउटपुट व समवर्ती-सुरक्षा ध्वज प्रदान करता है:

| पैकेज | पंजीकृत टूल्स | यूनिट टेस्ट |
| --- | --- | ---: |
| `dsh-egress` | `egress_check`, `egress_audit` | 7 |
| `dsh-check-engine` | `check_run`, `check_packs` | 8 |
| `dsh-run-trace` | `trace_summarize`, `trace_failures` | 8 |
| `dsh-compliance-evidence` | `evidence_collect`, `evidence_gaps` | 8 |
| `dsh-agent-passport` | `identity_bind`, `identity_check`, `identity_list` | 8 |
| `dsh-review-inbox` | `review_enqueue`, `review_list`, `review_decide` | 8 |
| `dsh-audit-stream` | `audit_append`, `audit_tail`, `audit_export` | 9 |
| `dsh-context-atlas` | `context_atlas` | 8 |
| `dsh-cost-router` | `route_model`, `cost_record` | 9 |
| `dsh-grant-check` | `grant_check` | 8 |
| `dsh-contract-obligation` | `obligation_extract`, `obligation_ledger` | 8 |
| `dsh-tax-reconcile` | `tax_reconcile` | 8 |
| `dsh-mcp-gateway` | `mcp_registry`, `mcp_check` | 11 |
| `dsh-certify` | `certify_plugin` | 8 |
| `dsh-run-diff` | `diff_runs` | 9 |
| `dsh-incident` | `incident_open`, `incident_update`, `incident_report` | 12 |
| `dsh-run-alert` | `alert_check`, `alert_rules` | 10 |
| `dsh-vuln-scan` | `vuln_scan`, `vuln_db` | 10 |
| `dsh-permission-migrate` | `permission_migrate`, `permission_validate` | 12 |
| `dsh-data-guard` | `data_scan`, `data_redact` | 11 |
| `dsh-injection-lab` | `injection_run`, `injection_cases` | 11 |
| `dsh-tenant` | `tenant_bind`, `tenant_check`, `tenant_list` | 11 |
| `dsh-forget` | `forget_plan`, `forget_apply` | 9 |
| `dsh-hybrid-retrieval` | `retrieval_index`, `retrieval_query` | 9 |
| `dsh-run-replay` | `replay_plan`, `replay_diff` | 10 |
| `dsh-pia-review` | `privacy_assess`, `privacy_checklist` | 9 |
| `dsh-8d` | `eightd_check`, `eightd_template` | 9 |
| `dsh-sanctions` | `sanctions_screen`, `sanctions_list` | 11 |
| `dsh-litigation-timeline` | `timeline_extract`, `timeline_gaps`, `timeline_export` | 11 |
| `dsh-data-contract` | `contract_validate`, `contract_diff` | 10 |
| `dsh-etl` | `etl_plan`, `etl_run`, `etl_lineage` | 11 |
| `dsh-entity` | `entity_resolve`, `entity_merge` | 11 |
| `dsh-citation-graph` | `citation_graph`, `citation_gaps` | 8 |
| `dsh-data-repro` | `repro_pack`, `repro_check` | 9 |
| `dsh-lab-notebook` | `lab_add`, `lab_query`, `lab_export` | 10 |
| `dsh-scheduler-plus` | `job_add`, `job_list`, `job_run` | 12 |
| `dsh-audit-workpaper` | `workpaper_create`, `workpaper_check`, `workpaper_export` | 11 |
| `dsh-claim-review` | `claim_check`, `claim_summary` | 10 |
| `dsh-clinical-pathway` | `pathway_check`, `pathway_variance` | 10 |
| `dsh-fin-statement` | `statement_check`, `statement_ratios` | 11 |
| `dsh-fraud` | `fraud_scan`, `fraud_rules` | 12 |
| `dsh-mes-connector` | `mes_map`, `mes_validate` | 9 |
| `dsh-predictive-maintenance` | `maintenance_score`, `maintenance_plan` | 8 |
| `dsh-permit-to-work` | `permit_check`, `permit_approve` | 10 |
| `dsh-workflow-pack` | `workflow_pack_list`, `workflow_plan`, `workflow_validate` | 12 |
| `dsh-approval-rules` | `approval_evaluate`, `approval_rules` | 11 |
| `dsh-race` | `race_plan`, `race_score` | 11 |
| `dsh-llm-jury` | `vote_collect`, `vote_tally` | 11 |
| `dsh-sandbox-attest` | `sandbox_attest`, `sandbox_drift` | 13 |
| `dsh-mcp-broker` | `mcp_broker_issue`, `mcp_broker_revoke`, `mcp_broker_list` | 14 |
| `dsh-mcp-tool-policy` | `mcp_policy_check`, `mcp_policy_rules` | 14 |
| `dsh-plugin-sbom` | `sbom_generate`, `sbom_verify` | 13 |
| `dsh-profile-migrate` | `profile_export`, `profile_import`, `profile_check` | 12 |
| `dsh-task-handoff` | `handoff_create`, `handoff_accept`, `handoff_list` | 10 |
| `dsh-workspace-index` | `index_build`, `index_query` | 11 |
| `dsh-legal-hold` | `hold_create`, `hold_check`, `hold_release` | 12 |
| `dsh-ip-portfolio` | `ip_add`, `ip_check`, `ip_report` | 10 |
| `dsh-clinical-trial` | `trial_check`, `trial_summary` | 10 |
| `dsh-grading` | `grade_submission`, `grade_rubric` | 12 |

## सुरक्षा सीमाएँ और संगतता

- **स्थानीय-प्रथम और शुद्ध Host-only**: सभी प्लगइन्स आपके स्थानीय कार्यक्षेत्र में चलते हैं, अनचाहे बाहरी नेटवर्क कॉल नहीं करते, और DSH के बाहर किसी तृतीय-पक्ष रनटाइम निर्भरता पर निर्भर नहीं हैं।
- **स्पष्ट क्षमता घोषणा**: रीड-ओनली विश्लेषण प्लगइन्स केवल `tools:register` घोषित करते हैं; स्थानीय स्थिति सहेजने वाले प्लगइन्स स्पष्ट रूप से `fs:read` और `fs:write` घोषित करते हैं और अपनी छिपी निर्देशिका में डेटा लिखते हैं।
- **संगतता मैट्रिक्स**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड पर सत्यापित) और Node.js `^24.22.3 || >=26.13.1` आवश्यक है।
- **असंबद्धता और दायरा**: स्वतंत्र समुदाय परियोजना, DeepSeek से संबद्ध नहीं। अनुपालन, स्वास्थ्य, ऑडिट और कानूनी प्लगइन्स केवल संरचित पूर्व-समीक्षा जाँच सूचियाँ प्रदान करते हैं और लाइसेंस प्राप्त पेशेवर निर्णय का स्थान नहीं लेते।

## विकास, सत्यापन और लाइसेंस

```bash
pnpm install
pnpm run check
pnpm test
pnpm run index
```

- `pnpm run check`: सभी 59 पैकेज मैनिफेस्ट, टूल-नाम विशिष्टता, मेटाडेटा सिंक, `index.json`, और बहुभाषी README सिंक गेट की पुष्टि करता है।
- `pnpm test`: पूरे सूट में 598 `node:test` यूनिट टेस्ट चलाता है।
- प्रकाशन और रिलीज़ विवरण के लिए [`PUBLISH.md`](PUBLISH.md) और [`RELEASES.md`](RELEASES.md) देखें।
- लाइसेंस: Apache-2.0। [`LICENSE`](LICENSE) देखें।
