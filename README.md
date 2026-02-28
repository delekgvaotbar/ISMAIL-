# 🎓 NaqabEdu AI — منصة تحليلات التعليم البدوي

> **AI-powered Education Analytics Platform for the Bedouin Sector in the Negev**

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)](https://fastapi.tiangolo.com)
[![React Native](https://img.shields.io/badge/Mobile-React%20Native%20%2F%20Expo-61DAFB)](https://expo.dev)
[![AI](https://img.shields.io/badge/AI-scikit--learn-F7931E)](https://scikit-learn.org)
[![Languages](https://img.shields.io/badge/Languages-AR%20%7C%20HE%20%7C%20EN-blue)](#)

---

## 🌟 نظرة عامة / Overview

منصة تحليلية شاملة تستخدم الذكاء الاصطناعي لتحليل الفجوة التعليمية بين القطاع البدوي والقطاع اليهودي في منطقة النقب.

---

## 🗂️ هيكل المشروع / Project Structure

```
ISMAIL-/
├── backend/               # FastAPI Backend + AI Models
│   ├── main.py            # API endpoints
│   ├── data/
│   │   └── schools_data.json   # School dataset (10 schools)
│   └── requirements.txt
│
├── ml/                    # AI/ML Models
│   └── dropout_predictor.py   # Dropout + Performance predictors
│
├── frontend/              # Web Platform
│   ├── landing.html       # 🌐 Landing Page (AR/HE/EN)
│   ├── index.html         # 📊 Main Dashboard
│   ├── admin.html         # 🔐 Super Admin Panel
│   ├── css/
│   │   ├── landing.css
│   │   ├── style.css
│   │   └── admin.css
│   └── js/
│       ├── i18n.js        # Trilingual support
│       ├── dashboard.js   # Dashboard logic
│       ├── landing.js     # Landing page
│       └── admin.js       # Admin panel logic
│
└── mobile/                # React Native App (iOS + Android)
    ├── App.tsx             # App entry point
    ├── package.json
    ├── app.json            # Expo config
    └── src/
        ├── screens/
        │   ├── HomeScreen.tsx
        │   ├── SchoolsScreen.tsx
        │   └── PredictScreen.tsx
        ├── hooks/
        │   └── useI18n.ts     # i18n hook
        ├── services/
        │   └── api.ts         # API client
        ├── i18n/
        │   └── translations.ts # AR/HE/EN
        └── theme.ts            # Design system
```

---

## 🚀 تشغيل المشروع / Getting Started

### Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
python main.py
# API running at http://localhost:8000
# Docs at http://localhost:8000/api/docs
```

### Web Dashboard
```bash
# Open frontend/landing.html in browser (Landing Page)
# Open frontend/index.html in browser (Dashboard)
# Open frontend/admin.html in browser (Admin — admin/admin123)
```

### Mobile App (iOS & Android)
```bash
cd mobile
npm install
npx expo start
# Press 'a' for Android, 'i' for iOS
```

---

## 📱 المنصة / Platform Features

| الميزة | الوصف |
|--------|-------|
| 📊 **Dashboard** | لوحة تحكم تفاعلية مع رسوم بيانية |
| 🤖 **AI Prediction** | توقع التسرب والبجروت بالذكاء الاصطناعي |
| ⚖️ **Gap Analysis** | تحليل الفجوة بين القطاعات |
| 🔍 **Recommender** | نظام اختيار المدرسة للأهالي |
| 📋 **Reports** | تقارير جاهزة للبلديات والباحثين |
| 🌍 **i18n** | دعم العربية والعبرية والإنجليزية |
| 🔐 **Super Admin** | لوحة إدارة كاملة بدون كود |
| 📱 **Mobile** | تطبيق iOS وAndroid |
| 📡 **API** | RESTful API للباحثين |

---

## 🤖 نماذج الذكاء الاصطناعي / AI Models

### DropoutPredictor
- **Algorithm**: Gradient Boosting + Random Forest
- **Inputs**: تمويل، حجم الصف، جودة المعلمين، بنية تحتية، قطاع، فقر، مسافة
- **Output**: معدل تسرب متوقع، مستوى الخطر (عالٍ/متوسط/منخفض)، توصيات

### PerformancePredictor
- **Algorithm**: Gradient Boosting Regressor
- **Inputs**: نفس المدخلات
- **Output**: معدل بجروت متوقع، إمكانية التحسن، مقارنة بالمتوسطات

---

## 📊 API Endpoints

```
GET  /api/schools                   — All schools with filters
GET  /api/schools/{id}              — School details
GET  /api/schools/{id}/analysis     — Full AI analysis
GET  /api/analytics/overview        — Platform overview
GET  /api/analytics/gap-analysis    — Gap metrics
GET  /api/analytics/ranking         — School ranking
POST /api/predict/dropout           — Dropout prediction
POST /api/predict/performance       — Performance prediction
POST /api/predict/full              — Full AI analysis
POST /api/recommend-schools         — School recommender
```

---

## 🌍 اللغات المدعومة / Languages

| اللغة | الاتجاه |
|-------|---------|
| العربية | RTL ← |
| עברית | RTL ← |
| English | LTR → |

---

## 👤 Super Admin

**URL**: `frontend/admin.html`
**Credentials**: `admin` / `admin123`

**الصلاحيات**:
- ✅ إضافة/تعديل/حذف المدارس
- ✅ إدارة المستخدمين والاشتراكات
- ✅ تعديل نصوص الموقع (بدون كود)
- ✅ إعدادات المنصة والميزات
- ✅ ضبط نماذج AI
- ✅ تخصيص الألوان والهوية
- ✅ إدارة مفاتيح API
- ✅ إحصاءات الاستخدام
- ✅ سجل العمليات

---

## 📈 الفجوة التعليمية / Education Gap (2023)

| المؤشر | بدوي | يهودي | الفجوة |
|--------|------|-------|--------|
| التمويل/طالب | ₪8,600 | ₪14,900 | ₪6,300 |
| البجروت | 41.2% | 76.8% | 35.6 نقطة |
| التسرب | 17.8% | 6.2% | × 3 |
| نقاط الجودة | 55 | 85 | 30 نقطة |

---

## 📞 التواصل / Contact

- **Email**: info@negev-edu-ai.com
- **Platform**: [NaqabEdu AI](http://localhost:8000)

---

*بُني بشغف لتحقيق التعليم المتساوي للمجتمع البدوي في النقب*
*Built with passion for equal education in the Negev Bedouin community*
