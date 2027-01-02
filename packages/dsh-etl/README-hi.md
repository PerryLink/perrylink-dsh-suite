# dsh-etl

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए डिक्लेरेटिव ETL पाइपलाइन प्लानर, रन लेजर और लिनिएज प्लगइन।** निर्भरता ग्राफ़ को टोपोलॉजिकल क्रम में जांचता है, स्थानीय JSONL रन लेजर लिखता है और आउटपुट-टू-इनपुट लिनिएज दिखाता है। स्वतंत्र सामुदायिक प्लगइन; **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-etl
# या स्थानीय फ़ोल्डर से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-etl
```

संवाद में उपयोग करें:

> `.dsh-etl/pipelines.json` पर `etl_plan` और `etl_lineage` चलाएं, या `etl_run` से रन लेजर दर्ज करें।

हटाने के लिए:

```bash
dsh plugin --profile <name> remove dsh-etl
```

## पंजीकृत टूल

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `etl_plan` | पाइपलाइन का सामान्यीकरण, टोपोलॉजिकल क्रम व चक्र जांच | `.dsh-etl/pipelines.json` या इनलाइन पाइपलाइन (`pipelineId` वैकल्पिक); क्रम और त्रुटियां लौटाता है |
| `etl_run` | डिफ़ॉल्ट no-op हैंडलर से रन लेजर लिखना | पाइपलाइन व वैकल्पिक `dryRun`; `.dsh-etl/runs.jsonl` में प्रविष्टि जोड़ता है |
| `etl_lineage` | पाइपलाइन नोड्स और लिनिएज एज दिखाना | नोड्स, निर्भरता एज और आउटपुट-इनपुट एज लौटाता है |

## स्टेट फ़ाइलें और सीमाएं

- **डिफ़ॉल्ट फ़ाइलें**: `.dsh-etl/pipelines.json` और `.dsh-etl/runs.jsonl`।
- **केवल प्लानर व लेजर**: वास्तविक डेटा निष्पादन इंजन **नहीं** है; डेटासेट पढ़ना/बदलना, वेयरहाउस कनेक्शन, शेड्यूलिंग या समानांतर निष्पादन नहीं करता।
- **दायरा**: `etl_run` no-op हैंडलर उपयोग करता है और इनपुट/आउटपुट पथ अपारदर्शी स्ट्रिंग माने जाते हैं।

## संगतता और सुरक्षा

- **होस्ट व रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर व अनुमतियां**: Host-only, कोई नेटवर्क कॉल नहीं; `tools:register`, `fs:read`, `fs:write`।
- **अधिक दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0 ([`LICENSE`](LICENSE))।
