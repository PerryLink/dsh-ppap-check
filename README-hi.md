# dsh-ppap-check

![dsh-ppap-check tool card](docs/assets/dsh-ppap-check-tool-card-2026-12-13.png)

**हिन्दी** | [中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [Português](README-pt.md)

DeepSeek Harness (DSH) के लिए AIAG PPAP मैनुअल आधारित PPAP (Production Part Approval Process) सत्यापन प्लगइन, जो संरचित जांच नियम (`PP-001`–`PP-007`) प्रदान करता है।

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,855** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-ppap-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## यह क्या हल करता है

ऑटोमोटिव गुणवत्ता और आपूर्तिकर्ता टीमों को सबमिशन से पहले PPAP रिकॉर्ड की पूर्णता सत्यापित करनी होती है। `dsh-ppap-check` JSON/YAML रिकॉर्ड को पुनरुत्पादनीय रूप से जांचता है और `warn` या `info` स्तर के निष्कर्ष देता है।

## इंस्टॉलेशन

```bash
dsh plugin --profile <name> add dsh-ppap-check
```

## त्वरित शुरुआत

![dsh-ppap-check quickstart](docs/assets/quickstart.png)

अंतर्निहित नमूना चलाएं:

```bash
node samples/quickstart/run.mjs
```

`samples/quickstart/input/PP-001-unsafe.json` इनपुट पर यह `1 issue(s) — error 0, warn 1, info 0` और `skipped: 1` लौटाता है।

## यह कैसे काम करता है

![dsh-ppap-check flow](docs/assets/dsh-ppap-check-flow-v5-light.svg)

`ppap_check` टूल `file` या `material` लेता है और `PP-001`–`PP-007` नियमों का मूल्यांकन करके निष्कर्ष, छोड़े गए नियम और सुधार सुझाव देता है।

## अंतर्निहित नियम

| नियम | विवरण | नोट्स |
| --- | --- | --- |
| `PP-001`–`PP-007` | PPAP पूर्णता और संगति जांच | `conditionValues` का उपयोग करता है; खाली `values` के साथ `PP-005` डिफ़ॉल्ट रूप से छोड़ दिया जाता है |

## टूल संदर्भ

| टूल | पैरामीटर | कार्य |
| --- | --- | --- |
| `ppap_check` | `file` / `material` | उत्पादन भाग अनुमोदन रिकॉर्ड की जांच करता है |

## कॉन्फ़िगरेशन

| कुंजी | डिफ़ॉल्ट | विवरण |
| --- | --- | --- |
| `rulesFile` | — | कस्टम नियम फ़ाइल का पथ |
| `disabledRules` | `[]` | अक्षम नियम IDs |
| `onlyRules` | `[]` | केवल निर्दिष्ट नियम IDs चलाता है |
| `skipNotes` | `false` | सूचनात्मक नोट्स छोड़ता है |
| `timeoutMs` | `120000` | मिलीसेकंड में निष्पादन समय सीमा |

## ज्ञात सीमाएं

- AIAG PPAP मैनुअल पैकेज में शामिल नहीं है, इसलिए नियमों की अधिकतम गंभीरता `warn`/`info` तक सीमित है।
- `PP-005` का `values` डिफ़ॉल्ट रूप से खाली है और कस्टम नियम फ़ाइल देने तक छोड़ दिया जाता है।
- परिणाम ग्राहक की औपचारिक गुणवत्ता स्वीकृति का स्थान नहीं लेते।

## संगतता

- DeepSeek Harness (DSH): `>=0.4.0-alpha.1 <0.5.0-0`
- Node.js: `>=24.9.0 <25`
- पैकेज मैनेजर: `pnpm@11.7.0`

## अक्सर पूछे जाने वाले प्रश्न

**`PP-001`–`PP-007` `error` स्तर क्यों नहीं देते?**  
क्योंकि AIAG PPAP मैनुअल का आधिकारिक पाठ पैकेज में शामिल नहीं है; इसलिए नियम `warn` और `info` तक सीमित हैं।

**`PP-005` `skipped` में क्यों दिखता है?**  
इसकी `values` सूची डिफ़ॉल्ट रूप से खाली है। आप कस्टम `rulesFile` में अपने अपेक्षित मान जोड़ सकते हैं।

## पारिस्थितिकी तंत्र

`dsh-fmea-table-check`, `dsh-spc-gbt-adapter` और `dsh-sop-sync-check` से संबंधित। `docs/family.md` में 99 प्लगइनों की सूची देखें।

## लाइसेंस

Apache-2.0
