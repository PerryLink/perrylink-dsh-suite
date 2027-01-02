# dsh-citation-graph

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए स्थानीय उद्धरण नेटवर्क और संबंधित-कार्य अंतराल खोजक प्लगइन।** इन/आउट डिग्री व अनिर्देशित संबद्ध घटकों के साथ उद्धरण ग्राफ़ बनाता है और छूटे `required` संदर्भ, टूटे लिंक, पृथक प्रविष्टियाँ, बिना वर्ष वाले कार्य व वर्ष अंतराल खोजता है। स्वतंत्र समुदाय प्लगइन — **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-citation-graph
# या स्थानीय चेकआउट से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-citation-graph
```

बातचीत में संदर्भ नेटवर्क का विश्लेषण करें:

> `.dsh-citation-graph/refs.json` पर `citation_graph` चलाएँ और फिर `citation_gaps` से टूटे संदर्भ, पृथक साहित्य व वर्ष अंतराल सूचीबद्ध करें।

प्लगइन हटाएँ:

```bash
dsh plugin --profile <name> remove dsh-citation-graph
```

## पंजीकृत टूल्स

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `citation_graph` | स्थानीय उद्धरण नेटवर्क व टोपोलॉजी बनाएँ | नोड्स, एजेज़, इन/आउट डिग्री, संबद्ध घटक और छूटे ID लौटाता है |
| `citation_gaps` | संबंधित-कार्य व उद्धरण अंतराल खोजें | छूटे `required`, टूटे संदर्भ, पृथक प्रविष्टियाँ, बिना वर्ष व वर्ष अंतराल चिह्नित करता है |

## डेटा फ़ाइल और सीमाएँ

- **स्थानीय डेटासेट**: डिफ़ॉल्ट रूप से `.dsh-citation-graph/refs.json` पढ़ता है।
- **ऑफ़लाइन निर्धारक विश्लेषण**: दोहराने योग्य स्थानीय ग्राफ़ ट्रैवर्सल और सेट जाँच करता है।
- **दायरा सूचना**: ऑनलाइन DOI / arXiv / Crossref / OpenAlex फ़ेच, डी-डुप्लीकेशन या PageRank स्कोरिंग नहीं करता।

## संगतता और सुरक्षा सीमाएँ

- **होस्ट और रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.1-alpha.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर और क्षमताएँ**: शुद्ध Host-only, कोई नेटवर्क कॉल नहीं, केवल `tools:register` घोषित।
- **अतिरिक्त दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0। [`LICENSE`](LICENSE) देखें।
