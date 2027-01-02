# dsh-llm-jury

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

स्थानीय मल्टी-मॉडल वोट संग्रह, आत्मविश्वास-भारित गणना और असहमति रिपोर्टिंग के लिए DSH प्लगइन (संस्करण `0.1.1`)।

> स्वतंत्र तृतीय-पक्ष प्लगइन (`perrylink` द्वारा अनुरक्षित)। DSH मुख्य प्रोजेक्ट या किसी मॉडल प्रदाता से संबद्ध नहीं है।

## यह क्या करता है

`dsh-llm-jury` परमाणु फ़ाइल प्रतिस्थापन से `.dsh-vote/votes.json` (`path` से बदला जा सकता है) में वोट सहेजता है और दो टूल पंजीकृत करता है:

- `vote_collect`: किसी प्रश्न में `{ model, answer, confidence, weight? }` जोड़ता है; खाली प्रश्न/उत्तर अस्वीकार करता है, `confidence` (`0..1`) डिफ़ॉल्ट `0.5` और गैर-ऋणात्मक `weight` डिफ़ॉल्ट `1` रखता है।
- `vote_tally` (केवल-पठनीय): केस और रिक्त-स्थान की अनदेखी कर समान उत्तरों को समूहित करता है तथा विजेता, प्रभावी भार (`weight × confidence`) हिस्सा, `agreement`, `disagreement = 1 - agreement`, असहमति और सहमति लेबल (`unanimous` 1 समूह, `strong` ≥75%, `lean` ≥50%, `split` <50%, `none` कोई उत्तर नहीं) देता है।

## इंस्टॉलेशन और आवश्यकताएँ

```bash
dsh plugin --profile <name> add dsh-llm-jury
```

मोनोरिपो से स्थानीय पथ के ज़रिए जोड़ें:

```bash
dsh plugin --profile <name> add ./packages/dsh-llm-jury
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (सत्यापित `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- क्षमताएँ: `tools:register`, `fs:read`, `fs:write`

## त्वरित उपयोग

1. प्रत्येक मॉडल के उत्तर, आत्मविश्वास और भार के लिए `vote_collect` कॉल करें।
2. भारित विजेता, सहमति स्तर और असहमति देखने के लिए `vote_tally` चलाएँ।

## सीमाएँ और अस्वीकरण

- यह केवल स्व-रिपोर्ट किए गए डेटा पर अंकगणित करता है, सत्य-संकेत या ओरेकल नहीं है।
- उत्तरों का सत्यापन नहीं करता, दोहरे मतदान का पता नहीं लगाता, और मॉडल पहचान प्रमाणित नहीं करता।

## दस्तावेज़ और लाइसेंस

- [विस्तृत संदर्भ](docs/DETAIL.md) · [मार्केटिंग सारांश (EN)](docs/MARKET-en.md) · [मार्केटिंग सारांश (ZH)](docs/MARKET-zh.md) · [स्क्रीनशॉट स्टोरीबोर्ड](docs/SCREENSHOT-STORYBOARD.md)
- लाइसेंस: Apache-2.0 ([LICENSE](LICENSE))
