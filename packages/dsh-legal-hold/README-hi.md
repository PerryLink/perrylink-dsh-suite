# dsh-legal-hold

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

स्थानीय लीगल होल्ड लेज़र, पूर्णता जांच और रिलीज़ लॉगिंग के लिए DSH प्लगइन (संस्करण `0.1.2`)।

> स्वतंत्र तृतीय-पक्ष प्लगइन (`perrylink` द्वारा अनुरक्षित)। DSH मुख्य प्रोजेक्ट या किसी ई-डिस्कवरी प्लेटफ़ॉर्म से संबद्ध नहीं है।

## यह क्या करता है

`dsh-legal-hold` `.dsh-legal-hold/holds.json` (`{ "version": 1, "holds": [] }`, `path` से बदला जा सकता है) में लीगल होल्ड रिकॉर्ड सहेजता है और तीन टूल पंजीकृत करता है:

- `hold_create`: `{ id, matter, custodians, sources, startedAt, releasedAt, status, notes }` रिकॉर्ड बनाता है और स्टोर में जोड़ता है।
- `hold_check`: इनलाइन होल्ड, `id` द्वारा संग्रहीत होल्ड या सभी होल्ड की जांच करता है और `missing-matter`, `missing-custodians`, `missing-sources`, `missing-startedAt`, `invalid-startedAt` रिपोर्ट करता है।
- `hold_release`: रिलीज़ समय और वैकल्पिक नोट के साथ होल्ड को रिलीज़ चिह्नित करता है (आइडेम्पोटेंट)।

## इंस्टॉलेशन और आवश्यकताएँ

```bash
dsh plugin --profile <name> add dsh-legal-hold
```

मोनोरिपो से स्थानीय पथ के ज़रिए जोड़ें:

```bash
dsh plugin --profile <name> add ./packages/dsh-legal-hold
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (सत्यापित `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- क्षमताएँ: `tools:register`, `fs:read`, `fs:write`

## त्वरित उपयोग

1. `hold_create` से मामला (`matter`), कस्टोडियन (`custodians`), स्रोत (`sources`) और आरंभ समय दर्ज करें।
2. `hold_check` से छूटे फ़ील्ड और अमान्य समय की समीक्षा करें।
3. संरक्षण समाप्त होने पर `hold_release` से रिलीज़ रिकॉर्ड करें।

## सीमाएँ और अस्वीकरण

- यह केवल रिकॉर्ड-कीपिंग सहायक है, कानूनी सलाह या साक्ष्य संरक्षण प्रणाली नहीं।
- यह वास्तविक होल्ड लागू नहीं करता, कस्टोडियन को सूचित नहीं करता, डेटा फ़्रीज़ नहीं करता, और लॉकिंग या ऑडिट ट्रेल नहीं देता।

## दस्तावेज़ और लाइसेंस

- [विस्तृत संदर्भ](docs/DETAIL.md) · [मार्केटिंग सारांश (EN)](docs/MARKET-en.md) · [मार्केटिंग सारांश (ZH)](docs/MARKET-zh.md) · [स्क्रीनशॉट स्टोरीबोर्ड](docs/SCREENSHOT-STORYBOARD.md)
- लाइसेंस: Apache-2.0 ([LICENSE](LICENSE))
