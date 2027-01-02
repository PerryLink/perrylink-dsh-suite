# dsh-workflow-pack

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH (DeepSeek Shell) के लिए रीड-ओनली वर्कफ़्लो टेम्पलेट योजना और सत्यापन प्लगइन, जो पैकेज्ड या कस्टम JSON टेम्पलेट सूचीबद्ध करता है, स्तरित टोपोलॉजिकल योजना बनाता है और निर्भरता चक्र व अमान्य चरणों का पता लगाता है।

> **स्वतंत्रता सूचना**: यह PerryLink द्वारा अनुरक्षित एक स्वतंत्र सामुदायिक परियोजना है और इसका DeepSeek या आधिकारिक DSH टीम से कोई संबंध नहीं है।

## मुख्य क्षमताएँ

- **टेम्पलेट सूची (`workflow_pack_list`)**: पैकेज्ड रीड-ओनली `templates/` या कस्टम `templatesDir` में टेम्पलेट्स की चरण संख्या व वैधता स्थिति दिखाता है।
- **स्तरित योजना (`workflow_plan`)**: `templateId`, `templatePath` या इनलाइन `template` से `{ id, name, steps: [{ id, title, dependsOn, inputs }] }` लोड कर स्वतंत्र चरणों को समान परत में समूहित करता है और क्रमबद्ध परतें, कुल क्रम, चक्र तथा अवरुद्ध चरण लौटाता है।
- **संरचना सत्यापन (`workflow_validate`)**: डुप्लिकेट चरण ID, अज्ञात निर्भरता और निर्भरता चक्र की रिपोर्ट करता है; अमान्य टेम्पलेट कभी निष्पादित नहीं होते।

## इंस्टॉलेशन और सेटअप

```bash
dsh plugin --profile <name> add dsh-workflow-pack
# या स्थानीय monorepo क्लोन से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-workflow-pack
```

अनुमतियाँ: `tools:register`। संगतता: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`।

## उपयोग उदाहरण

```json
{
  "tool": "workflow_plan",
  "arguments": {
    "templateId": "release-check"
  }
}
```

पहले `workflow_pack_list` से उपलब्ध टेम्पलेट देखें, `workflow_validate` से जाँचें और `workflow_plan` से स्तरित क्रम तैयार करें।

## टेम्पलेट और सीमाएँ

- **रीड-ओनली संपत्तियाँ**: पैकेज्ड टेम्पलेट `templates/` में रीड-ओनली रहते हैं; प्लगइन डिस्क पर कुछ नहीं लिखता।
- **सीमाएँ**: यह निष्पादन इंजन नहीं बल्कि योजना व सत्यापन सहायक है; यह चरण नहीं चलाता, जॉब शेड्यूल नहीं करता, विफलताओं को पुनः प्रयास नहीं करता, अनुपालन लागू नहीं करता, चक्र नहीं सुधारता और अवधि/लागत/संसाधन प्रतिस्पर्धा का अनुमान नहीं लगाता।

## दस्तावेज़ और लाइसेंस

- तकनीकी विवरण: `docs/DETAIL.md`
- मार्केट सामग्री: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- लाइसेंस: Apache-2.0
