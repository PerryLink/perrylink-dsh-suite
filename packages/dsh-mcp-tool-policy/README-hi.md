# dsh-mcp-tool-policy

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

`.dsh-mcp/policy.json` के लिए केवल-पठनीय सलाहकारी MCP टूल नीति मूल्यांकन और नियम सत्यापन DSH प्लगइन (संस्करण `0.1.3`)।

> स्वतंत्र तृतीय-पक्ष प्लगइन (`perrylink` द्वारा अनुरक्षित)। DSH मुख्य प्रोजेक्ट या किसी MCP प्रॉक्सी विक्रेता से संबद्ध नहीं है।

## यह क्या करता है

`dsh-mcp-tool-policy` कोई स्थिति नहीं लिखता और केवल `.dsh-mcp/policy.json` पढ़ता है; यह दो टूल पंजीकृत करता है:

- `mcp_policy_check`: `{ server, tool }` का मूल्यांकन कर विजेता क्रिया (`allow`/`ask`/`deny`), मेल खाने वाले नियम ID, कारण, डिफ़ॉल्ट और डिफ़ॉल्ट उपयोग स्थिति लौटाता है। `server` सटीक या `*`, `tool` सटीक या रिक्त/`*`, केस-असंवेदनशील मिलान और प्राथमिकता **deny > ask > allow** (फिर घोषणा क्रम); फ़ाइल न होने पर डिफ़ॉल्ट `ask`, अमान्य JSON पर त्रुटि और अवैध क्रिया पर fail-closed सामान्यीकरण लागू होता है।
- `mcp_policy_rules`: `mode: "list"` (डिफ़ॉल्ट) सामान्यीकृत नियम व गणना लौटाता है; `mode: "validate"` `valid`, `errors` और `warnings` देता है।

## इंस्टॉलेशन और आवश्यकताएँ

```bash
dsh plugin --profile <name> add dsh-mcp-tool-policy
```

मोनोरिपो से स्थानीय पथ के ज़रिए जोड़ें:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-tool-policy
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (सत्यापित `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- क्षमताएँ: `tools:register`

## त्वरित उपयोग

1. `.dsh-mcp/policy.json` में नियम परिभाषित करें।
2. `mcp_policy_rules` (`validate` / `list`) से नियमों की जांच करें।
3. `mcp_policy_check` से `{ server, tool }` के लिए विजेता निर्णय देखें।

## सीमाएँ और अस्वीकरण

- यह केवल सलाहकारी नीति निर्णय टूल है, MCP प्रॉक्सी या प्रवर्तन परत नहीं।
- कोई हस्ताक्षर, छेड़छाड़ प्रमाण, UI या लाइव रीलोड नहीं।

## दस्तावेज़ और लाइसेंस

- [विस्तृत संदर्भ](docs/DETAIL.md) · [मार्केटिंग सारांश (EN)](docs/MARKET-en.md) · [मार्केटिंग सारांश (ZH)](docs/MARKET-zh.md) · [स्क्रीनशॉट स्टोरीबोर्ड](docs/SCREENSHOT-STORYBOARD.md)
- लाइसेंस: Apache-2.0 ([LICENSE](LICENSE))
