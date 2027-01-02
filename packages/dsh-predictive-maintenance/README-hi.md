# dsh-predictive-maintenance

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> उपकरण एसेट स्नैपशॉट से ह्यूरिस्टिक प्रेडिक्टिव-मेंटेनेंस जोखिम स्कोरिंग और योजना बनाने वाला प्लगइन। यह PerryLink समुदाय का तृतीय-पक्ष प्लगइन है और आधिकारिक DSH प्रोजेक्ट से संबद्ध नहीं है।

- **संस्करण**: `0.1.3`
- **संगतता**: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`
- **अनुमतियाँ**: `tools:register`
- **लाइसेंस**: Apache-2.0

## यह प्लगइन क्यों उपयोगी है

रखरखाव टीमों को अक्सर रनटाइम घंटे, साइकिल गिनती, तापमान, कंपन और पिछली सर्विस के बाद के दिनों जैसे बिखरे आँकड़ों से प्राथमिकता तय करनी पड़ती है। `dsh-predictive-maintenance` विन्यास योग्य थ्रेशहोल्ड वेट का उपयोग करके एकल या बहु-उपकरण स्नैपशॉट को ऑफ़लाइन ही 0–100 जोखिम स्कोर, गंभीरता स्तर और समयावधि-आधारित रखरखाव योजना में बदल देता है।

## क्षमताएँ और उपकरण

| उपकरण | उद्देश्य | मुख्य इनपुट और आउटपुट |
| --- | --- | --- |
| `maintenance_score` | एकल उपकरण एसेट स्नैपशॉट का जोखिम स्कोर निकालता है | `asset` या `assetPath` और वैकल्पिक `thresholds` लेता है; `id`, `score` (0–100), `level` (`low`/`moderate`/`high`/`critical`), `reasons`, `missing` और `summary` लौटाता है |
| `maintenance_plan` | कई उपकरणों के लिए निर्धारित अवधि की रखरखाव योजना बनाता है | `assets` या `assetsPath` और वैकल्पिक `horizonDays` (डिफ़ॉल्ट `30`) लेता है; देय `items`, `warnings` और `deferred` व `incomplete` गिनती सहित `summary` लौटाता है |

डिफ़ॉल्ट वैकल्पिक मीट्रिक्स और भार (अनुपस्थित फ़ील्ड जोखिम नहीं जोड़ते और `incomplete` बढ़ाते हैं): `runtimeHours` (भार 25, चेतावनी 6000 / गंभीर 9000), `cycles` (भार 20, 400000 / 600000), `temperatureC` (भार 15, 70 / 90), `vibrationMm` (भार 25, 3.5 / 6), `lastServiceDays` (भार 15, 120 / 180)। स्तर: `low` (<20), `moderate` (<45), `high` (<70), `critical` (≥70)। देय श्रेणियाँ: तत्काल (0 दिन, ≥70), अत्यावश्यक (7 दिन, ≥45), नियोजित (30 दिन, ≥20), निगरानी (90 दिन, >0), केवल मॉनिटर (0)।

## इंस्टॉलेशन और सेटअप

```bash
dsh plugin --profile <name> add dsh-predictive-maintenance
```

या स्थानीय monorepo निर्देशिका से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add ./packages/dsh-predictive-maintenance
```

## त्वरित शुरुआत और कॉन्फ़िगरेशन

1. **एकल एसेट स्कोर करें**: `maintenance_score` को `asset` (या `assetPath`) के साथ कॉल करें और आवश्यकतानुसार `thresholds` ओवरराइड करें।
2. **रखरखाव योजना बनाएँ**: `maintenance_plan` को `assets` (या `assetsPath`) और `horizonDays` (डिफ़ॉल्ट `30`) के साथ कॉल करके देय `items`, `warnings` और `deferred` सारांश प्राप्त करें।

किसी वैश्विक कॉन्फ़िगरेशन फ़ाइल की आवश्यकता नहीं है और डिस्क पर कोई स्थिति सहेजी नहीं जाती।

## सीमाएँ, सुरक्षा और दस्तावेज़

- **केवल ह्यूरिस्टिक थ्रेशहोल्ड स्कोरिंग**: यह प्रशिक्षित मशीन लर्निंग मॉडल नहीं है; यह टाइम-सीरीज़ विश्लेषण, RUL पूर्वानुमान या OEM सुरक्षा सीमाओं का विकल्प नहीं देता।
- **ऑफ़लाइन और स्टेटलेस**: सेंसर, हिस्टोरियन, PLC, SCADA, MES या नेटवर्क से नहीं जुड़ता और कोई स्थायी स्थिति नहीं लिखता।
- **अतिरिक्त दस्तावेज़**: [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) और [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md) देखें।
