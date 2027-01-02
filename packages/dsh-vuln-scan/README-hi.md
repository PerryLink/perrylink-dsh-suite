# dsh-vuln-scan

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH (DeepSeek Shell) के लिए पूर्णतः ऑफ़लाइन, रीड-ओनली निर्भरता सलाहकार मैचर प्लगइन, जो स्थानीय JSON डेटाबेस के विरुद्ध स्पष्ट निर्भरता सूचियों का मिलान कर गंभीरता के अनुसार सारांश देता है।

> **स्वतंत्रता सूचना**: यह PerryLink द्वारा अनुरक्षित एक स्वतंत्र सामुदायिक परियोजना है और इसका DeepSeek या आधिकारिक DSH टीम से कोई संबंध नहीं है।

## मुख्य क्षमताएँ

- **ऑफ़लाइन स्कैन (`vuln_scan`)**: इनलाइन `deps` या `depsPath` को `.dsh-vuln/advisories.json` (या `dbPath`) से मिलाकर निष्कर्ष, गंभीरता गणना, उच्चतम गंभीरता और सर्वाधिक सलाह वाले पैकेज लौटाता है।
- **सलाह DB निरीक्षण (`vuln_db`)**: सटीक पैकेज-नाम फ़िल्टर और `limit` के साथ स्थानीय सलाह प्रविष्टियाँ सूचीबद्ध करता है।
- **लचीला इनपुट और सरल तुलना**: `[{ name, version }]`, `["name@version"]`, `package.json` जैसा `{ dependencies, devDependencies, optionalDependencies }` या सरल नाम-संस्करण मैप स्वीकार करता है; `*`, सटीक संस्करण और `<=`, `>=`, `<`, `>`, `=` (संख्यात्मक खंड तुलना) समर्थित हैं।

## इंस्टॉलेशन और सेटअप

```bash
dsh plugin --profile <name> add dsh-vuln-scan
# या स्थानीय monorepo क्लोन से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-vuln-scan
```

अनुमतियाँ: `tools:register`। संगतता: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`।

## उपयोग उदाहरण

```json
{
  "tool": "vuln_scan",
  "arguments": {
    "depsPath": "package.json",
    "dbPath": ".dsh-vuln/advisories.json"
  }
}
```

पहले `vuln_db` से उपलब्ध नियम देखें और फिर `vuln_scan` से ऑफ़लाइन मिलान चलाएँ।

## इनपुट और सीमाएँ

- **रीड-ओनली वैकल्पिक DB**: डिफ़ॉल्ट रूप से `.dsh-vuln/advisories.json` पढ़ता है (अनुपस्थित होने पर खाली DB मानकर बिना त्रुटि 0 परिणाम देता है) और डिस्क पर कुछ नहीं लिखता।
- **सीमाएँ**: पूरी तरह ऑफ़लाइन है (OSV/npm फ़ीड नहीं लाता); `~`, `^`, `||`, npm रेंज सेट, ट्रांज़िटिव निर्भरता, लॉकफ़ाइल, peer निर्भरता या उपनाम नहीं解析 करता और न ही सलाह की सटीकता सत्यापित करता है; यह `npm audit` या OSV-Scanner का विकल्प नहीं है।

## दस्तावेज़ और लाइसेंस

- तकनीकी विवरण: `docs/DETAIL.md`
- मार्केट सामग्री: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- लाइसेंस: Apache-2.0
