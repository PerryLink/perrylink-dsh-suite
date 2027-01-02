# dsh-mcp-broker

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

स्थानीय MCP लीज़ लेज़र जारी करने, निरस्त करने और सूचीबद्ध करने के लिए सलाहकारी DSH प्लगइन (संस्करण `0.1.3`)।

> स्वतंत्र तृतीय-पक्ष प्लगइन (`perrylink` द्वारा अनुरक्षित)। DSH मुख्य प्रोजेक्ट या किसी सीक्रेट मैनेजर विक्रेता से संबद्ध नहीं है।

## यह क्या करता है

`dsh-mcp-broker` `.dsh-mcp/leases.json` में स्थानीय लीज़ लेज़र रखता है और तीन टूल पंजीकृत करता है (`lib/logic.js` से शुद्ध फ़ंक्शन `validateLease(broker, { id, server?, scopes? })` भी निर्यात करता है):

- `mcp_broker_issue`: `{ server, scopes, ttlSeconds?, id? }` लीज़ जोड़ता है; TTL डिफ़ॉल्ट `900s` (`1–86400s` सीमित), स्कोप डुप्लिकेट हटाता है और `*` किसी भी स्कोप को कवर करता है।
- `mcp_broker_revoke`: लीज़ को `revoked` चिह्नित करता है (आइडेम्पोटेंट)।
- `mcp_broker_list`: प्रभावी स्थिति `active | revoked | expired`, वैकल्पिक `server`/`status` फ़िल्टर और गणना लौटाता है; गुम या अमान्य `expiresAt` को `expired` और अज्ञात स्थिति को fail-closed `revoked` माना जाता है।

## इंस्टॉलेशन और आवश्यकताएँ

```bash
dsh plugin --profile <name> add dsh-mcp-broker
```

मोनोरिपो से स्थानीय पथ के ज़रिए जोड़ें:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-broker
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (सत्यापित `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- क्षमताएँ: `tools:register`, `fs:read`, `fs:write`

## त्वरित उपयोग

1. `mcp_broker_issue` से स्कोप और TTL सहित स्थानीय लीज़ जारी करें।
2. `mcp_broker_list` से सक्रिय, समाप्त और निरस्त लीज़ देखें।
3. `mcp_broker_revoke` से लीज़ को आइडेम्पोटेंट रूप से निरस्त करें।

## सीमाएँ और अस्वीकरण

- यह केवल स्थानीय सलाहकारी लीज़ लेज़र है; Vault, 1Password या किसी सीक्रेट मैनेजर से नहीं जुड़ता।
- यह क्रेडेंशियल/टोकन नहीं बनाता या सहेजता, न ही क्रिप्टोग्राफ़िक हस्ताक्षर, छेड़छाड़ प्रमाण, केंद्रीय निरस्तीकरण या MCP ट्रैफ़िक प्रवर्तन देता है।

## दस्तावेज़ और लाइसेंस

- [विस्तृत संदर्भ](docs/DETAIL.md) · [मार्केटिंग सारांश (EN)](docs/MARKET-en.md) · [मार्केटिंग सारांश (ZH)](docs/MARKET-zh.md) · [स्क्रीनशॉट स्टोरीबोर्ड](docs/SCREENSHOT-STORYBOARD.md)
- लाइसेंस: Apache-2.0 ([LICENSE](LICENSE))
