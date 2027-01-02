# dsh-lab-notebook

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

स्थानीय JSONL प्रयोगशाला नोटबुक लॉगिंग, खोज और Markdown निर्यात के लिए DSH प्लगइन (संस्करण `0.1.2`)।

> स्वतंत्र तृतीय-पक्ष प्लगइन (`perrylink` द्वारा अनुरक्षित)। DSH मुख्य प्रोजेक्ट या किसी आधिकारिक ELN प्लेटफ़ॉर्म से संबद्ध नहीं है।

## यह क्या करता है

`dsh-lab-notebook` `.dsh-lab/notebook.jsonl` में प्रयोग प्रविष्टियाँ जोड़ता है और तीन टूल पंजीकृत करता है:

- `lab_add`: `{ id, ts, title, body, tags, attachments }` प्रविष्टि जोड़ता है; टैग और अटैचमेंट सामान्यीकृत करता है, डुप्लिकेट `id` पर प्रत्यय जोड़ता है, और `ts` न देने पर वर्तमान समय सेट करता है।
- `lab_query`: सटीक टैग, फ़्री टेक्स्ट और समावेशी ISO तिथि सीमा के आधार पर फ़िल्टर करता है और नवीनतम मिलानों को कालानुक्रमिक क्रम में लौटाता है।
- `lab_export`: पूरी नोटबुक को कालानुक्रमिक Markdown (डिफ़ॉल्ट `.dsh-lab/notebook.md`) के रूप में लिखता है और सामग्री लौटाता है।

## इंस्टॉलेशन और आवश्यकताएँ

```bash
dsh plugin --profile <name> add dsh-lab-notebook
```

मोनोरिपो से स्थानीय पथ के ज़रिए जोड़ें:

```bash
dsh plugin --profile <name> add ./packages/dsh-lab-notebook
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (सत्यापित `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- क्षमताएँ: `tools:register`, `fs:read`, `fs:write`

## त्वरित उपयोग

1. `lab_add` से शीर्षक, विवरण, टैग और अटैचमेंट पथ संदर्भ रिकॉर्ड करें।
2. `lab_query` से टैग, कीवर्ड या तिथि सीमा के आधार पर पिछले रिकॉर्ड खोजें।
3. `lab_export` से कालानुक्रमिक Markdown निर्यात बनाएं।

## सीमाएँ और अस्वीकरण

- बिना फ़ाइल लॉकिंग के सादा स्थानीय JSONL (`.dsh-lab/notebook.jsonl`); समवर्ती होस्ट लेखन आपस में मिल सकता है।
- कोई डिजिटल हस्ताक्षर, एन्क्रिप्शन, एक्सेस नियंत्रण या अटैचमेंट कॉपी नहीं (केवल पथ संदर्भ)।
- क्वेरी पूरी फ़ाइल को स्कैन करती है।

## दस्तावेज़ और लाइसेंस

- [विस्तृत संदर्भ](docs/DETAIL.md) · [मार्केटिंग सारांश (EN)](docs/MARKET-en.md) · [मार्केटिंग सारांश (ZH)](docs/MARKET-zh.md) · [स्क्रीनशॉट स्टोरीबोर्ड](docs/SCREENSHOT-STORYBOARD.md)
- लाइसेंस: Apache-2.0 ([LICENSE](LICENSE))
