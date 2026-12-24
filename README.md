# Masri Voice Studio

<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

تطبيق احترافي لتحويل النص إلى كلام بالذكاء الاصطناعي متخصص في اللهجة المصرية مع أكثر من 50 نغمة وشخصية صوتية.

A professional AI Text-to-Speech studio specialized in Egyptian dialect with 50+ distinct character tones and emotions.

## ⬇️ تحميل نسخة الويندوز (Desktop for Windows)

حمّل ملف التثبيت مباشرة من صفحة الإصدارات — تثبيت بنقرة واحدة، بدون الحاجة لتثبيت Node.js أو أي متطلبات إضافية:

**[MasriVoiceStudio-Setup-1.0.0.exe](https://github.com/waelsamir28/studio-masr/releases/download/v1.0.0/MasriVoiceStudio-Setup-1.0.0.exe)** *(≈98 MB)*

- صفحة الإصدار: https://github.com/waelsamir28/studio-masr/releases/tag/v1.0.0
- عند أول تشغيل سيطلب منك التطبيق **مفتاح Gemini API** — احصل عليه مجانًا من [Google AI Studio](https://aistudio.google.com/app/apikey) وأدخله في نافذة «مفتاح API» داخل التطبيق؛ يُحفظ على جهازك ويبقى بعد إعادة التشغيل.
- سيرفر الـ API (Express + Gemini) يعمل داخل التطبيق نفسه على منفذ محلي، والاختصارات تُنشأ تلقائيًا على سطح المكتب وقائمة ابدأ.

## التشغيل للمطوّرين (Run Locally)

**Prerequisites:** Node.js 22+

1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in `.env.local` (or use the in-app API Key dialog)
3. Run the app:
   `npm run dev`

## بناء ملف التثبيت للويندوز (Build the Windows installer)

- محليًا: `npm run build` ثم `npx electron-builder --win nsis --x64` — الملف الناتج في `release/`
- تلقائيًا: أي push إلى `main` يشغّل GitHub Action `Build Windows EXE` الذي يبني المثبت وينشره في GitHub Release تلقائيًا.
