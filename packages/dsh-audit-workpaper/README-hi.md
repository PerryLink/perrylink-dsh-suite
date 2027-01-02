# dsh-audit-workpaper

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए स्थानीय ऑडिट वर्कपेपर प्लगइन।** खातों, नमूनों, साक्ष्यों व निष्कर्षों को सहेजता है, पूर्णता, क्रॉस-इंडेक्स और `material` / `materiality` कवरेज की जाँच करता है, और Markdown / CSV एक्सपोर्ट करता है। स्वतंत्र समुदाय प्लगइन — **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-audit-workpaper
# या स्थानीय चेकआउट से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-audit-workpaper
```

बातचीत में वर्कपेपर बनाएँ और जाँचें:

> `workpaper_create` से प्राप्य खातों का वर्कपेपर नमूनों और साक्ष्यों के साथ बनाएँ, फिर `workpaper_check` से क्रॉस-इंडेक्स और मैटेरियलिटी कवरेज जाँचें।

प्लगइन हटाएँ:

```bash
dsh plugin --profile <name> remove dsh-audit-workpaper
```

## पंजीकृत टूल्स

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `workpaper_create` | ऑडिट वर्कपेपर बनाएँ या सहेजें | खातों, नमूनों, साक्ष्यों व निष्कर्षों को स्थानीय रूप से सहेजता है |
| `workpaper_check` | पूर्णता और कवरेज जाँचें | आवश्यक फ़ील्ड, क्रॉस-रेफ़रेंस और `material` / `materiality` कवरेज सत्यापित करता है |
| `workpaper_export` | वर्कपेपर एक्सपोर्ट करें | `.dsh-audit-wp/exports/` में Markdown या CSV सहेजता है |

## संग्रहण और सीमाएँ

- **स्थानीय संग्रहण**: `.dsh-audit-wp/workpapers.json` में वर्कपेपर और `.dsh-audit-wp/exports/` में एक्सपोर्ट सहेजता है।
- **संरचित जाँच**: छूटे फ़ील्ड, टूटे साक्ष्य संदर्भ और अपर्याप्त मैटेरियलिटी कवरेज को चिह्नित करता है।
- **दायरा सूचना**: केवल संरचित चेकलिस्ट सहायता — औपचारिक ऑडिट राय **नहीं**; बिना फ़ाइल-लॉक वाले स्थानीय JSON स्टोर का उपयोग करता है।

## संगतता और सुरक्षा सीमाएँ

- **होस्ट और रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.1-alpha.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर और क्षमताएँ**: शुद्ध Host-only, कोई नेटवर्क कॉल नहीं; `.dsh-audit-wp/` के लिए `tools:register`, `fs:read`, `fs:write` घोषित।
- **अतिरिक्त दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0। [`LICENSE`](LICENSE) देखें।
