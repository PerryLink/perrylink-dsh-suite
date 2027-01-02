# dsh-agent-passport

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए प्रति-एजेंट पहचान रजिस्ट्री और प्राधिकरण ऑडिट प्लगइन।** प्रत्येक एजेंट के स्कोप, टूल अनुमत-सूची (`*` और `db_*` वाइल्डकार्ड सहित) तथा समाप्ति अवधि पंजीकृत करता है और हर जाँच को JSONL ऑडिट लॉग में जोड़ता है। स्वतंत्र समुदाय प्लगइन — **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-agent-passport
# या स्थानीय चेकआउट से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-agent-passport
```

बातचीत में पहचान पंजीकृत करें और जाँचें:

> `identity_bind` से `analyst-bot` के लिए रीड-ओनली स्कोप और `db_*` अनुमत-सूची बाँधें, फिर `db_query` के लिए `identity_check` चलाएँ।

प्लगइन हटाएँ:

```bash
dsh plugin --profile <name> remove dsh-agent-passport
```

## पंजीकृत टूल्स

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `identity_bind` | एजेंट पहचान पंजीकृत या अपडेट करें | एजेंट ID, स्कोप, टूल अनुमत-सूची (`*`, `db_*`) और समाप्ति समय बाँधता है |
| `identity_check` | टूल कॉल प्राधिकरण जाँचें | `allow` / `deny` / `expired` लौटाता है और ऑडिट प्रविष्टि जोड़ता है |
| `identity_list` | पंजीकृत पहचानों की सूची देखें | वर्तमान रजिस्ट्री में एजेंट सूची और स्थिति सारांश लौटाता है |

## स्थिति फ़ाइलें और सीमाएँ

- **स्थानीय संग्रहण**: `.dsh-identity/registry.json` में रजिस्ट्री और `.dsh-identity/audit.jsonl` में ऑडिट लॉग सहेजता है।
- **वाइल्डकार्ड अनुमत-सूची**: `*` तथा उपसर्ग/प्रत्यय पैटर्न (`db_*`) का समर्थन करता है; अवधि समाप्त होने पर `expired` लौटाता है।
- **दायरा सूचना**: केवल **परामर्शात्मक** जाँच — इसमें एन्क्रिप्शन, डिजिटल हस्ताक्षर या हैश चेनिंग नहीं है और यह स्थानीय सिस्टम घड़ी पर निर्भर करता है।

## संगतता और सुरक्षा सीमाएँ

- **होस्ट और रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.1-alpha.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर और क्षमताएँ**: शुद्ध Host-only, कोई नेटवर्क कॉल नहीं; `.dsh-identity/` के लिए `tools:register`, `fs:read`, `fs:write` घोषित।
- **अतिरिक्त दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0। [`LICENSE`](LICENSE) देखें।
