# dsh-permission-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Claude Code के `allow`/`deny`/`ask` अनुमति नियमों को DSH-शैली ऑब्जेक्ट में स्थिर रूप से बदलने और सत्यापित करने वाला केवल-पठनीय DSH प्लगइन (संस्करण `0.1.2`)।

> स्वतंत्र तृतीय-पक्ष प्लगइन (`perrylink` द्वारा अनुरक्षित)। DSH मुख्य प्रोजेक्ट या Anthropic / Claude Code से संबद्ध नहीं है।

## यह क्या करता है

`dsh-permission-migrate` कोई स्थिति नहीं लिखता और कोई प्रोफ़ाइल नहीं बदलता; यह दो टूल पंजीकृत करता है:

- `permission_migrate`: इनलाइन `settings` या `settingsPath` को `{ action, tool, pattern, raw }` में बदलता है और प्रति-क्रिया गणना, चेतावनियाँ तथा `format: "json" | "yaml"` लौटाता है (`:*` संक्षिप्त रूप सुरक्षित रखता है; बिना पैटर्न वाले टूल को `pattern: "*"` देता है)।
- `permission_validate`: इनलाइन `rules`, `rulesPath` या सेटिंग्स को सत्यापित कर अज्ञात क्रिया, खाली फ़ील्ड, गैर-ऑब्जेक्ट नियम, समान `tool(pattern)` पर परस्पर विरोधी क्रिया (त्रुटियाँ) तथा गुम `raw` व डुप्लिकेट नियम (चेतावनियाँ) रिपोर्ट करता है।

## इंस्टॉलेशन और आवश्यकताएँ

```bash
dsh plugin --profile <name> add dsh-permission-migrate
```

मोनोरिपो से स्थानीय पथ के ज़रिए जोड़ें:

```bash
dsh plugin --profile <name> add ./packages/dsh-permission-migrate
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (सत्यापित `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- क्षमताएँ: `tools:register`

## त्वरित उपयोग

1. `permission_migrate` से Claude Code सेटिंग्स को JSON या YAML नियम मसौदे में बदलें।
2. `permission_validate` से खाली फ़ील्ड, डुप्लिकेट और `tool(pattern)` टकराव जांचें और समीक्षा के बाद लागू करें।

## सीमाएँ और अस्वीकरण

- यह केवल स्थिर सिंटैक्स अनुवादक है, प्रवर्तन परत नहीं; नियम लागू नहीं करता या प्रोफ़ाइल नहीं बदलता।
- टूल अस्तित्व सत्यापित नहीं करता और hooks, sandbox, env, model या MCP सेटिंग्स माइग्रेट नहीं करता; टकराव जांच केवल समान `tool(pattern)` जोड़ों तक सीमित है।

## दस्तावेज़ और लाइसेंस

- [विस्तृत संदर्भ](docs/DETAIL.md) · [मार्केटिंग सारांश (EN)](docs/MARKET-en.md) · [मार्केटिंग सारांश (ZH)](docs/MARKET-zh.md) · [स्क्रीनशॉट स्टोरीबोर्ड](docs/SCREENSHOT-STORYBOARD.md)
- लाइसेंस: Apache-2.0 ([LICENSE](LICENSE))
