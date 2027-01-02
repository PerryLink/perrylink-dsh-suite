# dsh-plugin-sbom

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH प्लगइन निर्देशिकाओं के लिए निर्धारक फ़ाइल-स्तरीय SBOM निर्माण और SHA-256 सत्यापन प्लगइन (संस्करण `0.1.2`)।

> स्वतंत्र तृतीय-पक्ष प्लगइन (`perrylink` द्वारा अनुरक्षित)। DSH मुख्य प्रोजेक्ट या किसी आपूर्ति-श्रृंखला हस्ताक्षर प्लेटफ़ॉर्म से संबद्ध नहीं है।

## यह क्या करता है

`dsh-plugin-sbom` में कोई हार्डकोड स्थिति पथ नहीं है (`outPath` कॉलर द्वारा चुना जाता है) और यह दो टूल पंजीकृत करता है:

- `sbom_generate`: `pluginDir` की सभी नियमित फ़ाइलों (`node_modules`, `.git`, `.hg`, `.svn`, सिमलिंक को छोड़कर) का SHA-256 हैश बनाकर निर्धारक `DSH-Plugin-SBOM` (`rootHash` और क्रमबद्ध `components`) लौटाता है और वैकल्पिक रूप से `outPath` में लिखता है।
- `sbom_verify`: `pluginDir` की इनलाइन `sbom` या `sbomPath` से तुलना कर `missing`, `changed`, `extra` और `verified` लौटाता है (`pluginDir` के भीतर स्थित SBOM फ़ाइल स्वयं अनदेखी की जाती है)।

## इंस्टॉलेशन और आवश्यकताएँ

```bash
dsh plugin --profile <name> add dsh-plugin-sbom
```

मोनोरिपो से स्थानीय पथ के ज़रिए जोड़ें:

```bash
dsh plugin --profile <name> add ./packages/dsh-plugin-sbom
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (सत्यापित `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- क्षमताएँ: `tools:register`, `fs:read`, `fs:write`

## त्वरित उपयोग

1. `sbom_generate` से किसी प्लगइन निर्देशिका का फ़ाइल-स्तरीय SBOM बनाएं।
2. `sbom_verify` से गुम, बदली या अतिरिक्त फ़ाइलों की जांच करें।

## सीमाएँ और अस्वीकरण

- यह केवल फ़ाइल-स्तरीय और अहस्ताक्षरित SBOM है; निर्भरता सामग्री हैश नहीं करता और न ही भेद्यता स्कैन करता है।
- `sbom_verify` केवल नाम और SHA-256 की तुलना करता है (आकस्मिक बदलाव पकड़ता है, दृढ़ हमलावर को नहीं); कोई हस्ताक्षर, PKI, पारदर्शिता लॉग या UI नहीं।

## दस्तावेज़ और लाइसेंस

- [विस्तृत संदर्भ](docs/DETAIL.md) · [मार्केटिंग सारांश (EN)](docs/MARKET-en.md) · [मार्केटिंग सारांश (ZH)](docs/MARKET-zh.md) · [स्क्रीनशॉट स्टोरीबोर्ड](docs/SCREENSHOT-STORYBOARD.md)
- लाइसेंस: Apache-2.0 ([LICENSE](LICENSE))
