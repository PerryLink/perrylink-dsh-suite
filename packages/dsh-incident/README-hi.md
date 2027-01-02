# dsh-incident

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

गंभीरता उपनाम और MTTR गणना के साथ DSH के लिए एकल-फ़ाइल स्थानीय घटना रजिस्टर और Markdown पोस्टमॉर्टम रिपोर्टर।

> **गैर-संबद्धता सूचना**: `dsh-incident` PerryLink द्वारा स्वतंत्र रूप से अनुरक्षित एक कम्युनिटी प्लगइन है और इसका DSH आधिकारिक प्रोजेक्ट से कोई आधिकारिक संबंध या अनुमोदन नहीं है।

## मुख्य विशेषताएँ

- **घटना खोलें (`incident_open`)**: `title`, वैकल्पिक `id` (ऑटो `INC-N`), `severity`, `status`, टाइमस्टैम्प, `rootCause`, `timeline` और `actions` के साथ नई घटना दर्ज करता है।
- **घटना अपडेट करें (`incident_update`)**: `id` से अपडेट करता है—`status`/`severity`/`rootCause`/टाइमस्टैम्प को बदलता है और `timeline`/`actions` जोड़ता है; `resolved` पर जाने पर `resolvedAt` भरता है और हटने पर साफ़ करता है।
- **Markdown रिपोर्ट व MTTR (`incident_report`)**: एकल `id` या संपूर्ण रजिस्टर के लिए गंभीरता गणना और MTTR सहित Markdown बनाता है, जिसे वैकल्पिक `outPath` में सहेजा जा सकता है।
- **उपनाम और MTTR सूत्र**: `sev1`–`sev4` → `critical`/`high`/`medium`/`low`, `closed`/`fixed` → `resolved`, `triage`/`ack` → `investigating`; MTTR पार्स योग्य टाइमस्टैम्प वाली `resolved` घटनाओं के `resolvedAt - startedAt` (न होने पर `detectedAt`) का औसत है।

## इंस्टॉलेशन

```bash
dsh plugin --profile <name> add dsh-incident
```

मोनोरेपो स्थानीय पथ से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add ./packages/dsh-incident
```

## टूल्स और स्टेट फ़ाइल

- **`incident_open` / `incident_update` / `incident_report`**: `.dsh-incident/incidents.json` में घटनाएँ प्रबंधित करते हैं और वैकल्पिक `outPath` पर Markdown रिपोर्ट निर्यात करते हैं।

## आवश्यकताएँ और अनुमतियाँ

- **DSH संस्करण**: `>=0.3.0-rc.4 <0.5.0-0` (सत्यापित: `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **पैकेज संस्करण**: `0.1.3`
- **अनुमतियाँ**: `tools:register`, `fs:read`, `fs:write`

## सीमाएँ और लाइसेंस

यह बिना समवर्ती नियंत्रण वाला एकल-फ़ाइल स्थानीय रजिस्टर है (एक साथ लिखने से ओवरराइट हो सकता है); यह PagerDuty/Jira/अलर्ट सिस्टम से सिंक या पेज नहीं करता और टाइमस्टैम्प का टाइमज़ोन सामान्यीकरण नहीं करता। लाइसेंस: Apache-2.0।
