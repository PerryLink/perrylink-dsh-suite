# dsh-task-handoff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH (DeepSeek Shell) के लिए स्थानीय संरचित कार्य हैंडऑफ़ प्लगइन, जो एजेंटों, सत्रों या शिफ्ट सहयोगियों के बीच लक्ष्य, पूर्ण कार्य, लंबित आइटम, संबंधित फ़ाइलें और प्रमुख निर्णय रिकॉर्ड करता है।

> **स्वतंत्रता सूचना**: यह PerryLink द्वारा अनुरक्षित एक स्वतंत्र सामुदायिक परियोजना है और इसका DeepSeek या आधिकारिक DSH टीम से कोई संबंध नहीं है।

## मुख्य क्षमताएँ

- **हैंडऑफ़ बनाना (`handoff_create`)**: `{ id, task, from, to, context: { goal, done, pending, files, decisions }, createdAt, status: "pending" }` रिकॉर्ड बनाता है और स्थानीय स्टोर में जोड़ता है।
- **हैंडऑफ़ स्वीकार करना (`handoff_accept`)**: `acceptedAt` और `acceptedBy` के साथ हैंडऑफ़ को स्वीकृत चिह्नित करता है; दोहराए गए कॉल इडेम्पोटेंट रहते हैं।
- **सूची और फ़िल्टर (`handoff_list`)**: नवीनतम पहले क्रम में दिखाता है, `status`, `to`, `from` या कीवर्ड `q` से फ़िल्टर करता है और पठनीय Markdown सारांश देता है।

## इंस्टॉलेशन और सेटअप

```bash
dsh plugin --profile <name> add dsh-task-handoff
# या स्थानीय monorepo क्लोन से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-task-handoff
```

अनुमतियाँ: `tools:register`, `fs:read`, `fs:write`। संगतता: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`।

## उपयोग उदाहरण

```json
{
  "tool": "handoff_create",
  "arguments": {
    "task": "Pre-release regression check",
    "from": "agent-build",
    "to": "agent-qa",
    "context": {
      "goal": "Verify all core test suites pass",
      "done": ["Updated dependency manifest"],
      "pending": ["Run smoke test cases"],
      "files": ["package.json", "test/smoke.test.js"],
      "decisions": ["Keep major version unchanged"]
    }
  }
}
```

प्राप्तकर्ता `handoff_list` से `to` और `status: "pending"` फ़िल्टर करके संदर्भ पढ़ सकता है और `handoff_accept` से स्वीकृति दर्ज कर सकता है।

## स्थानीय संग्रहण और सीमाएँ

- **संग्रहण**: डिफ़ॉल्ट रूप से `.dsh-handoff/handoffs.json` (`{ "version": 1, "handoffs": [] }`) में सहेजता है, जिसे `path` पैरामीटर से बदला जा सकता है।
- **सीमाएँ**: यह संदेश बस नहीं बल्कि स्थानीय समन्वय रिकॉर्ड है; यह प्राप्तकर्ता को सूचित नहीं करता, पढ़ने के लिए बाध्य नहीं करता या मशीनों के बीच सिंक नहीं करता; बिना लॉकिंग वाली सादा JSON फ़ाइल होने से समवर्ती लेखन एक-दूसरे को ओवरराइट कर सकते हैं।

## दस्तावेज़ और लाइसेंस

- तकनीकी विवरण: `docs/DETAIL.md`
- मार्केट सामग्री: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- लाइसेंस: Apache-2.0
