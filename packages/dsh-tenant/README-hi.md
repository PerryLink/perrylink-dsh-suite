# dsh-tenant

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH (DeepSeek Shell) के लिए तार्किक मल्टी-टेनेंट नीति और ऑडिट प्लगइन, जो टेनेंट-एजेंट बाइंडिंग प्रबंधित करता है, वर्कस्पेस पथ सीमा जाँचता है और ऑडिट उपयोग सारांश प्रदान करता है।

> **स्वतंत्रता सूचना**: यह PerryLink द्वारा अनुरक्षित एक स्वतंत्र सामुदायिक परियोजना है और इसका DeepSeek या आधिकारिक DSH टीम से कोई संबंध नहीं है।

## मुख्य क्षमताएँ

- **एजेंट बाइंडिंग (`tenant_bind`)**: `.dsh-tenant/registry.json` में `{ tenantId, agentId }` बाइंड करता है और ऑडिट प्रविष्टि जोड़ता है; समान जोड़ी के लिए इडेम्पोटेंट है और अन्यत्र बाइंड एजेंट, अनुपस्थित टेनेंट या `maxAgents` पूर्ण होने पर अस्वीकार करता है।
- **एक्सेस जाँच (`tenant_check`)**: `{ tenantId, agentId, resource }` का मूल्यांकन कर टेनेंट अस्तित्व, बाइंडिंग और `workspaceRoot` समावेशन जाँचता है और कोड व कारण के साथ `allow`/`deny` देता है; `dryRun: true` न होने पर ऑडिट जोड़ता है।
- **टेनेंट सूची और उपयोग (`tenant_list`)**: प्लान, वर्कस्पेस रूट, सीमाएँ (`maxAgents`, `maxTokensPerDay`, जहाँ `0` का अर्थ असीमित), बाइंड एजेंट संख्या और `.dsh-tenant/audit.jsonl` से संकलित उपयोग दिखाता है (`maxAgents` बाइंड पर लागू होता है, `maxTokensPerDay` केवल रिपोर्ट किया जाता है)।

## इंस्टॉलेशन और सेटअप

```bash
dsh plugin --profile <name> add dsh-tenant
# या स्थानीय monorepo क्लोन से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-tenant
```

अनुमतियाँ: `tools:register`, `fs:read`, `fs:write`। संगतता: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`।

## उपयोग उदाहरण

```json
{
  "tool": "tenant_check",
  "arguments": {
    "tenantId": "acme",
    "agentId": "agent-1",
    "resource": "/srv/tenants/acme/reports/q1.json",
    "dryRun": false
  }
}
```

पहले `tenant_bind` से बाइंड करें, संसाधन उपयोग से पहले `tenant_check` चलाएँ और `tenant_list` से सीमाएँ व ऑडिट देखें।

## स्थानीय संग्रहण और सीमाएँ

- **संग्रहण**: डिफ़ॉल्ट रूप से `.dsh-tenant/registry.json` और `.dsh-tenant/audit.jsonl` उपयोग करता है (`registryPath`/`auditPath` से बदला जा सकता है)।
- **सीमाएँ**: केवल तार्किक नीति परत है; OS उपयोगकर्ता नहीं बनाता और न ही OS/फ़ाइलसिस्टम अनुमतियाँ लागू करता है; `agentId` स्व-घोषित और अप्रमाणित है; पथ जाँच केवल स्ट्रिंग सामान्यीकरण करती है (सिमलिंक या Windows शॉर्ट नाम हल नहीं करती, केस-संवेदनशील है); कोई क्रॉस-प्रोसेस लॉक नहीं है।

## दस्तावेज़ और लाइसेंस

- तकनीकी विवरण: `docs/DETAIL.md`
- मार्केट सामग्री: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- लाइसेंस: Apache-2.0
