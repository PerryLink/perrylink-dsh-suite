# dsh-mes-connector

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

फ़्लैट JSON रिकॉर्ड के लिए ऑफ़लाइन MES/ERP घोषणात्मक फ़ील्ड मैपिंग और सत्यापन DSH प्लगइन (संस्करण `0.1.3`)।

> स्वतंत्र तृतीय-पक्ष प्लगइन (`perrylink` द्वारा अनुरक्षित)। DSH मुख्य प्रोजेक्ट या किसी MES/ERP/SCADA विक्रेता से संबद्ध नहीं है।

## यह क्या करता है

`dsh-mes-connector` कोई स्थिति नहीं लिखता और केवल स्थानीय JSON पढ़ता है; यह दो टूल पंजीकृत करता है:

- `mes_map`: `records`/`recordsPath` और `mapping`/`mappingPath` लेता है और `ok`, `summary`, मैप किए गए `records`, `errors`, `mappingErrors`, `warnings` लौटाता है। चार रूपांतरण (`direct`, `number`, `date` UTC ISO 8601, `uppercase`) समर्थित हैं; शीर्ष-स्तरीय कुंजियाँ `sourceFields`/`targetFields` में घोषित होनी चाहिए (डुप्लिकेट लक्ष्य त्रुटि है; मैपिंग जारी रहने पर पहला नियम जीतता है)।
- `mes_validate`: रिकॉर्ड छुए बिना इनलाइन `mapping` की संरचना जांचता है और `ok`, `errors`, `warnings`, `summary` लौटाता है।

## इंस्टॉलेशन और आवश्यकताएँ

```bash
dsh plugin --profile <name> add dsh-mes-connector
```

मोनोरिपो से स्थानीय पथ के ज़रिए जोड़ें:

```bash
dsh plugin --profile <name> add ./packages/dsh-mes-connector
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (सत्यापित `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- क्षमताएँ: `tools:register`

## त्वरित उपयोग

1. `mes_validate` से घोषणात्मक मैपिंग नियमों को सत्यापित करें।
2. `mes_map` से स्थानीय JSON रिकॉर्ड मैप करें और पंक्ति त्रुटियों व चेतावनियों की समीक्षा करें।

## सीमाएँ और अस्वीकरण

- यह केवल ऑफ़लाइन मैपिंग व सत्यापन सहायक है; लाइव MES/ERP/SCADA/OPC कनेक्शन, प्रमाणीकरण या नेटवर्क कॉल नहीं करता।
- केवल शीर्ष-स्तरीय कुंजियाँ समर्थित हैं (नेस्टेड ऑब्जेक्ट/सरणी पथ, स्कीमा खोज या इकाई रूपांतरण नहीं); `number` मुद्रा प्रतीकों को नहीं संभालता।

## दस्तावेज़ और लाइसेंस

- [विस्तृत संदर्भ](docs/DETAIL.md) · [मार्केटिंग सारांश (EN)](docs/MARKET-en.md) · [मार्केटिंग सारांश (ZH)](docs/MARKET-zh.md) · [स्क्रीनशॉट स्टोरीबोर्ड](docs/SCREENSHOT-STORYBOARD.md)
- लाइसेंस: Apache-2.0 ([LICENSE](LICENSE))
