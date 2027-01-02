# dsh-litigation-timeline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

मुकदमे के पाठ से तिथि-आधारित घटना निष्कर्षण, चरण अंतराल विश्लेषण और Markdown/CSV निर्यात के लिए DSH प्लगइन (संस्करण `0.1.3`)।

> स्वतंत्र तृतीय-पक्ष प्लगइन (`perrylink` द्वारा अनुरक्षित)। DSH मुख्य प्रोजेक्ट या किसी न्यायालय डॉकेट प्रणाली से संबद्ध नहीं है।

## यह क्या करता है

`dsh-litigation-timeline` डिफ़ॉल्ट रूप से कोई स्थिति फ़ाइल नहीं लिखता (केवल `outputPath` देने पर लिखता है) और तीन टूल पंजीकृत करता है:

- `timeline_extract`: `text` या `textPath` को स्कैन कर `{ date, text, raw, line, index }` को कालानुक्रमिक क्रम में लौटाता है; `2026-01-02`, `2026年1月2日`, `Jan 2, 2026`, `2 January 2026` पार्स करता है, `2026-02-30` जैसी अमान्य तिथियाँ छोड़ता है और एक पंक्ति की एकाधिक तिथियों को विभाजित करता है।
- `timeline_gaps`: `timeline`/`timelinePath` और वैकल्पिक `stages` से क्रमिक अंतराल, सबसे बड़ा अंतराल, मिलान/छूटे चरण और कवरेज लौटाता है (डिफ़ॉल्ट चरण: `filing`/`service`/`answer`/`discovery`/`trial`/`judgment` और चीनी उपनाम)।
- `timeline_export`: `md` या `csv` निर्यात करता है; `outputPath` देने पर ही फ़ाइल लिखता है और CSV फ़ॉर्मूला-प्रारंभ सेल के आगे `'` जोड़ता है।

## इंस्टॉलेशन और आवश्यकताएँ

```bash
dsh plugin --profile <name> add dsh-litigation-timeline
```

मोनोरिपो से स्थानीय पथ के ज़रिए जोड़ें:

```bash
dsh plugin --profile <name> add ./packages/dsh-litigation-timeline
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (सत्यापित `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- क्षमताएँ: `tools:register`, `fs:read`, `fs:write`

## त्वरित उपयोग

1. `timeline_extract` से केस नोट्स या फ़ाइल से तिथियुक्त घटनाएँ निकालें।
2. `timeline_gaps` से चरण कवरेज और सबसे बड़े अंतराल की जांच करें।
3. `timeline_export` से Markdown या फ़ॉर्मूला-सुरक्षित CSV निकालें।

## सीमाएँ और अस्वीकरण

- केवल पंक्ति-आधारित और स्पष्ट तिथि-चालित ड्राफ़्टिंग सहायक है; कानूनी सलाह या आधिकारिक न्यायालय डॉकेट नहीं।
- सापेक्ष तिथियों, तिथि श्रेणियों या वैधानिक समय-सीमा नियमों को पार्स नहीं करता; चरण मिलान कीवर्ड आधारित है और अंतराल केवल कैलेंडर दिनों में हैं।

## दस्तावेज़ और लाइसेंस

- [विस्तृत संदर्भ](docs/DETAIL.md) · [मार्केटिंग सारांश (EN)](docs/MARKET-en.md) · [मार्केटिंग सारांश (ZH)](docs/MARKET-zh.md) · [स्क्रीनशॉट स्टोरीबोर्ड](docs/SCREENSHOT-STORYBOARD.md)
- लाइसेंस: Apache-2.0 ([LICENSE](LICENSE))
