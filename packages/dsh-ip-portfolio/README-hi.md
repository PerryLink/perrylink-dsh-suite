# dsh-ip-portfolio

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

स्थानीय बौद्धिक संपदा (पेटेंट, ट्रेडमार्क, कॉपीराइट) रजिस्टर, नवीनीकरण जांच और रिपोर्टिंग के लिए DSH प्लगइन (संस्करण `0.1.2`)।

> स्वतंत्र तृतीय-पक्ष प्लगइन (`perrylink` द्वारा अनुरक्षित)। DSH मुख्य प्रोजेक्ट या किसी आधिकारिक IP कार्यालय से संबद्ध या समर्थित नहीं है।

## यह क्या करता है

`dsh-ip-portfolio` एक स्थानीय JSON रजिस्टर (`.dsh-ip/portfolio.json`) में पेटेंट, ट्रेडमार्क और कॉपीराइट संपत्तियों को ट्रैक करता है और तीन टूल पंजीकृत करता है:

- `ip_add`: नई `patent`, `trademark` या `copyright` संपत्ति जोड़ता है (`id` न देने पर स्वचालित रूप से बनाता है और डुप्लिकेट पर प्रत्यय जोड़ता है; `status`: `draft` / `pending` / `active` डिफ़ॉल्ट / `expired` / `abandoned` / `renewed`)।
- `ip_check`: छूटे फ़ील्ड, अमान्य तिथियों, तिथि-क्रम त्रुटियों, समाप्त संपत्तियों, आगामी नवीनीकरण (कॉन्फ़िगर करने योग्य विंडो में) और छूटी नवीनीकरण तिथियों की जांच करता है।
- `ip_report`: Markdown या CSV रिपोर्ट तैयार करता है (केवल `outPath` देने पर फ़ाइल लिखता है)।

## इंस्टॉलेशन और आवश्यकताएँ

```bash
dsh plugin --profile <name> add dsh-ip-portfolio
```

मोनोरिपो से स्थानीय पथ के ज़रिए जोड़ें:

```bash
dsh plugin --profile <name> add ./packages/dsh-ip-portfolio
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (सत्यापित `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- क्षमताएँ: `tools:register`, `fs:read`, `fs:write`

## त्वरित उपयोग

1. `ip_add` से संपत्ति जोड़ें (`type`, `title`, `jurisdiction`, `filingDate`, `renewalDate`, `status` सहित)।
2. `ip_check` से अमान्य तिथियों, समाप्ति और आगामी नवीनीकरण की समीक्षा करें।
3. `ip_report` से Markdown या CSV सारांश निकालें (`portfolioPath` से डिफ़ॉल्ट `.dsh-ip/portfolio.json` बदला जा सकता है)।

## सीमाएँ और अस्वीकरण

- यह केवल स्थानीय रजिस्टर और अनुस्मारक सहायक है, कानूनी सलाह नहीं।
- यह आधिकारिक पेटेंट/ट्रेडमार्क रजिस्ट्री से पूछताछ नहीं करता, स्वामित्व सत्यापित नहीं करता, और न ही नवीनीकरण दाखिल करता है।
- डेटा `.dsh-ip/portfolio.json` (`{ "assets": [...] }`) में स्थानीय रूप से सहेजा जाता है।

## दस्तावेज़ और लाइसेंस

- [विस्तृत संदर्भ](docs/DETAIL.md) · [मार्केटिंग सारांश (EN)](docs/MARKET-en.md) · [मार्केटिंग सारांश (ZH)](docs/MARKET-zh.md) · [स्क्रीनशॉट स्टोरीबोर्ड](docs/SCREENSHOT-STORYBOARD.md)
- लाइसेंस: Apache-2.0 ([LICENSE](LICENSE))
