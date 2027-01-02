# @perrylink/dsh-pia-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

व्यक्तिगत डेटा प्रोसेसिंग योजनाओं के लिए PIPL/GDPR गोपनीयता प्रभाव प्रारंभिक जांच और आठ-बिंदु नियंत्रण चेकलिस्ट DSH प्लगइन (पैकेज `@perrylink/dsh-pia-review`, संस्करण `0.1.1`)।

> स्वतंत्र तृतीय-पक्ष प्लगइन (`perrylink` द्वारा अनुरक्षित)। DSH मुख्य प्रोजेक्ट या किसी नियामक अथवा लॉ फ़र्म से संबद्ध नहीं है।

## यह क्या करता है

`@perrylink/dsh-pia-review` कोई स्थिति नहीं लिखता और कोई नेटवर्क कॉल नहीं करता (केवल वैकल्पिक `inputPath` पढ़ता है); यह दो टूल पंजीकृत करता है:

- `privacy_assess`: `input` या `inputPath` (`dataTypes`, `purpose`, `retentionDays`, `crossBorder`, `consent`, `thirdParties`) का मूल्यांकन कर `risk`, `score`, `findings`, `missingControls`, `recommendations` और `summary` लौटाता है। छूटे फ़ील्ड, संवेदनशील डेटा पर अलग सहमति की कमी, सीमा-पार स्थानांतरण तंत्र, तृतीय-पक्ष DPA और DPIA ट्रिगर की जांच करता है।
- `privacy_checklist`: साक्ष्य आवश्यकताओं और कानूनी आधार सहित आठ-बिंदु नियंत्रण चेकलिस्ट लौटाता है।

## इंस्टॉलेशन और आवश्यकताएँ

```bash
dsh plugin --profile <name> add @perrylink/dsh-pia-review
```

मोनोरिपो से स्थानीय पथ के ज़रिए जोड़ें:

```bash
dsh plugin --profile <name> add ./packages/dsh-pia-review
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (सत्यापित `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- क्षमताएँ: `tools:register`

## त्वरित उपयोग

1. `privacy_assess` से व्यक्तिगत-डेटा योजना JSON के जोखिम और छूटे नियंत्रण पहचानें।
2. `privacy_checklist` से वकील या DPO समीक्षा से पहले आवश्यक साक्ष्य तैयार करें।

## सीमाएँ और अस्वीकरण

- यह केवल प्रारंभिक जांच सहायक है, कानूनी सलाह या PIPL/GDPR अनुपालन प्रमाणन नहीं।
- केवल प्रदान किए गए फ़ील्ड और कीवर्ड पर आधारित है; वास्तविक सहमति रिकॉर्ड, अनुबंध या सुरक्षा उपायों को सत्यापित नहीं करता। वास्तविक गतिविधि के लिए योग्य गोपनीयता वकील या DPO से परामर्श करें।

## दस्तावेज़ और लाइसेंस

- [विस्तृत संदर्भ](docs/DETAIL.md) · [मार्केटिंग सारांश (EN)](docs/MARKET-en.md) · [मार्केटिंग सारांश (ZH)](docs/MARKET-zh.md) · [स्क्रीनशॉट स्टोरीबोर्ड](docs/SCREENSHOT-STORYBOARD.md)
- लाइसेंस: Apache-2.0 ([LICENSE](LICENSE))
