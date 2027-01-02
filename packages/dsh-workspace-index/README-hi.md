# dsh-workspace-index

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH (DeepSeek Shell) के लिए हल्का स्थानीय वर्कस्पेस सबस्ट्रिंग इंडेक्स प्लगइन, जो कॉलर द्वारा प्रदान की गई फ़ाइल प्रविष्टियों से क्वेरी योग्य JSON इंडेक्स बनाता है और टेक्स्ट, टैग व एक्सटेंशन से फ़िल्टर करता है।

> **स्वतंत्रता सूचना**: यह PerryLink द्वारा अनुरक्षित एक स्वतंत्र सामुदायिक परियोजना है और इसका DeepSeek या आधिकारिक DSH टीम से कोई संबंध नहीं है।

## मुख्य क्षमताएँ

- **इंडेक्स निर्माण (`index_build`)**: इनलाइन `files` या `filesPath` (`{ path, size?, tags?, text? }`, `size` डिफ़ॉल्ट रूप से `text` की UTF-8 बाइट लंबाई, डुप्लिकेट पथ में अंतिम प्रविष्टि रखी जाती है और पथ `root` के सापेक्ष होते हैं) से `.dsh-workspace-index/index.json` या कस्टम `indexPath` लिखता है।
- **इंडेक्स क्वेरी (`index_query`)**: सहेजे गए इंडेक्स या इनलाइन `index` ऑब्जेक्ट को `{ text, tag, ext, limit }` से फ़िल्टर करता है।

## इंस्टॉलेशन और सेटअप

```bash
dsh plugin --profile <name> add dsh-workspace-index
# या स्थानीय monorepo क्लोन से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-workspace-index
```

अनुमतियाँ: `tools:register`, `fs:read`, `fs:write`। संगतता: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`।

## उपयोग उदाहरण

```json
{
  "tool": "index_build",
  "arguments": {
    "root": "/workspace/demo",
    "files": [
      { "path": "/workspace/demo/src/app.js", "tags": ["core"], "text": "export function run() {}" }
    ]
  }
}
```

निर्माण के बाद `{ "text": "export", "ext": ".js", "limit": 20 }` जैसे पैरामीटर के साथ `index_query` चलाएँ।

## स्थानीय संग्रहण और सीमाएँ

- **संग्रहण**: डिफ़ॉल्ट `.dsh-workspace-index/index.json` में सहेजता है (`indexPath` से बदला जा सकता है)।
- **सीमाएँ**: यह पूर्ण-टेक्स्ट खोज इंजन नहीं बल्कि सबस्ट्रिंग इंडेक्स है (स्टेमिंग, टोकनाइज़ेशन, रैंकिंग मॉडल या अनुमति फ़िल्टरिंग नहीं); केवल कॉलर द्वारा दिए गए टेक्स्ट को इंडेक्स करता है और कभी फ़ाइलसिस्टम स्कैन, फ़ाइल पठन, सिमलिंक फॉलो, सीक्रेट बहिष्करण या परिवर्तन निगरानी नहीं करता; बदलाव पर पुनः निर्माण करें और बड़े वर्कस्पेस में बड़ी JSON फ़ाइलें बनती हैं।

## दस्तावेज़ और लाइसेंस

- तकनीकी विवरण: `docs/DETAIL.md`
- मार्केट सामग्री: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- लाइसेंस: Apache-2.0
