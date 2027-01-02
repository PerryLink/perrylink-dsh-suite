# dsh-mcp-gateway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

स्थानीय MCP सर्वर रजिस्ट्री, प्रीफ़्लाइट allow/deny/ask जांच और JSONL ऑडिट लॉगिंग के लिए सलाहकारी DSH प्लगइन (संस्करण `0.1.1`)।

> स्वतंत्र तृतीय-पक्ष प्लगइन (`perrylink` द्वारा अनुरक्षित)। DSH मुख्य प्रोजेक्ट या किसी MCP प्रॉक्सी विक्रेता से संबद्ध नहीं है।

## यह क्या करता है

`dsh-mcp-gateway` `.dsh-mcp/registry.json` और `.dsh-mcp/audit.jsonl` का प्रबंधन करता है और दो टूल पंजीकृत करता है:

- `mcp_registry`: `action: "list"` रजिस्ट्री पढ़ता है; `action: "add"` `transport` (`stdio`/`http`), कनेक्शन विवरण, घोषित `tools`, `*` ग्लॉब पैटर्न वाले `allow`/`deny` और `risk` स्तर जोड़ता/बदलता है।
- `mcp_check`: `{ server, tool }` का मूल्यांकन कर `.dsh-mcp/audit.jsonl` में निर्णय जोड़ता है और `action` (`allow | deny | ask`), `matched`, `reason`, `risk` लौटाता है। प्राथमिकता: (1) स्पष्ट `deny` रोकता है; (2) स्पष्ट `allow` उच्च जोखिम पर भी अनुमति देता है; (3) खाली `tools` → `ask`; (4) `tools` में न होने पर `deny`; (5) घोषित `low` जोखिम → `allow`, `medium`/`high`/`critical` → `ask`।

## इंस्टॉलेशन और आवश्यकताएँ

```bash
dsh plugin --profile <name> add dsh-mcp-gateway
```

मोनोरिपो से स्थानीय पथ के ज़रिए जोड़ें:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-gateway
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (सत्यापित `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- क्षमताएँ: `tools:register`, `fs:read`, `fs:write`

## त्वरित उपयोग

1. `mcp_registry` (`action: "add"`) से सर्वर, टूल सूची, जोखिम स्तर और `allow`/`deny` नियम जोड़ें।
2. `{ server, tool }` के लिए `mcp_check` चलाएँ और `.dsh-mcp/audit.jsonl` में निर्णय लॉग करें।

## सीमाएँ और अस्वीकरण

- यह केवल प्रीफ़्लाइट सलाहकारी जांच है, MCP प्रॉक्सी नहीं; यह ट्रैफ़िक को इंटरसेप्ट, स्टार्ट या प्रॉक्सी नहीं करता।
- अहस्ताक्षरित स्थानीय JSONL ऑडिट लॉग; कोई OAuth, सीक्रेट स्टोरेज या रिमोट सिंक नहीं; जोखिम लेबल ऑपरेटर द्वारा दिए जाते हैं।

## दस्तावेज़ और लाइसेंस

- [विस्तृत संदर्भ](docs/DETAIL.md) · [मार्केटिंग सारांश (EN)](docs/MARKET-en.md) · [मार्केटिंग सारांश (ZH)](docs/MARKET-zh.md) · [स्क्रीनशॉट स्टोरीबोर्ड](docs/SCREENSHOT-STORYBOARD.md)
- लाइसेंस: Apache-2.0 ([LICENSE](LICENSE))
