# dsh-permit-to-work

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

ऑफ़लाइन परमिट-टू-वर्क (PTW) जांच, अनुमोदन रिकॉर्डिंग और वैधता अवधि परीक्षण के लिए DSH प्लगइन (संस्करण `0.1.3`)।

> स्वतंत्र तृतीय-पक्ष प्लगइन (`perrylink` द्वारा अनुरक्षित)। DSH मुख्य प्रोजेक्ट या किसी EHS/MES विक्रेता से संबद्ध नहीं है।

## यह क्या करता है

`dsh-permit-to-work` दो टूल पंजीकृत करता है:

- `permit_check` (केवल-पठनीय): `permit`/`permitPath` और वैकल्पिक `now` पर आवश्यक फ़ील्ड, उच्च-जोखिम नियंत्रण (`hot-work`/`confined-space`/`working-at-height`/`electrical`/`excavation`/`lifting`), आवश्यक अनुमोदन (`area-authority`, `safety`) और वैधता विंडो की जांच कर `ok`, `decision`, `phase`, `findings`, `missingControls`, `missingApprovals` और `summary` लौटाता है।
- `permit_approve`: `permitPath` में अनुमोदन जोड़ता है और `outPath` (न देने पर मूल फ़ाइल) में लिखता है; डुप्लिकेट भूमिका, भविष्य-तिथि अनुमोदन, समाप्त/बंद परमिट, अमान्य तिथियाँ और नियंत्रण-कमी से अवरुद्ध परमिट अस्वीकार करता है।

## इंस्टॉलेशन और आवश्यकताएँ

```bash
dsh plugin --profile <name> add dsh-permit-to-work
```

मोनोरिपो से स्थानीय पथ के ज़रिए जोड़ें:

```bash
dsh plugin --profile <name> add ./packages/dsh-permit-to-work
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (सत्यापित `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- क्षमताएँ: `tools:register`, `fs:read`, `fs:write`

## त्वरित उपयोग

1. `permit_check` से परमिट JSON के नियंत्रण, अनुमोदन और वैधता विंडो की समीक्षा करें।
2. `permit_approve` से क्षेत्र प्राधिकारी व सुरक्षा अनुमोदन दर्ज करें।

## सीमाएँ और अस्वीकरण

- यह केवल चेकलिस्ट व रिकॉर्ड-कीपिंग सहायक है, परमिट जारी करने की प्रणाली या कानूनी/सुरक्षा अनुमोदन नहीं।
- नियंत्रण व भूमिकाएँ उदाहरण सेट हैं और सबस्ट्रिंग मिलान पर आधारित हैं; हस्ताक्षर, प्रशिक्षण रिकॉर्ड, गैस-मीटर रीडिंग या उपयोगकर्ता पहचान सत्यापित नहीं करता और किसी लाइव EHS/MES सिस्टम से नहीं जुड़ता।

## दस्तावेज़ और लाइसेंस

- [विस्तृत संदर्भ](docs/DETAIL.md) · [मार्केटिंग सारांश (EN)](docs/MARKET-en.md) · [मार्केटिंग सारांश (ZH)](docs/MARKET-zh.md) · [स्क्रीनशॉट स्टोरीबोर्ड](docs/SCREENSHOT-STORYBOARD.md)
- लाइसेंस: Apache-2.0 ([LICENSE](LICENSE))
