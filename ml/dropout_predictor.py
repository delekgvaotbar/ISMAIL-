"""
نموذج التنبؤ بالتسرب المدرسي
AI Dropout Prediction Model for Bedouin Education Sector
"""

import numpy as np
from sklearn.ensemble import RandomForestClassifier, GradientBoostingRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
import json
import os

# ====================================================
# بيانات تدريب اصطناعية لنموذج التسرب
# ====================================================

def generate_training_data(n_samples: int = 500):
    """توليد بيانات تدريبية واقعية للنموذج"""
    np.random.seed(42)

    # ميزات كل مدرسة
    funding = np.random.normal(9000, 2500, n_samples)
    class_size = np.random.normal(29, 5, n_samples)
    teacher_quality = np.random.normal(65, 15, n_samples)
    digital_score = np.random.normal(50, 20, n_samples)
    infrastructure = np.random.normal(60, 18, n_samples)
    is_bedouin = np.random.binomial(1, 0.6, n_samples)
    poverty_index = np.random.normal(0.6, 0.2, n_samples).clip(0, 1)
    distance_from_city = np.random.exponential(15, n_samples)

    X = np.column_stack([
        funding, class_size, teacher_quality, digital_score,
        infrastructure, is_bedouin, poverty_index, distance_from_city
    ])

    # معدل التسرب (نسبة مئوية)
    dropout_rate = (
        25
        - 0.0008 * funding
        + 0.3 * class_size
        - 0.15 * teacher_quality
        - 0.05 * digital_score
        - 0.1 * infrastructure
        + 8 * is_bedouin
        + 15 * poverty_index
        + 0.1 * distance_from_city
        + np.random.normal(0, 2, n_samples)
    ).clip(0, 45)

    # تصنيف الخطر: عالي (>20%), متوسط (10-20%), منخفض (<10%)
    risk_labels = np.where(dropout_rate > 20, 2,
                  np.where(dropout_rate > 10, 1, 0))

    return X, dropout_rate, risk_labels


# ====================================================
# نماذج الذكاء الاصطناعي
# ====================================================

class DropoutPredictor:
    """نموذج التنبؤ بمعدل التسرب"""

    FEATURE_NAMES = [
        'funding_per_student', 'avg_class_size', 'teacher_quality_score',
        'digital_resources_score', 'infrastructure_score', 'is_bedouin_sector',
        'poverty_index', 'distance_from_city_km'
    ]

    RISK_LABELS = {0: 'منخفض', 1: 'متوسط', 2: 'عالي'}
    RISK_COLORS = {0: '#22c55e', 1: '#f59e0b', 2: '#ef4444'}

    def __init__(self):
        self.regressor = Pipeline([
            ('scaler', StandardScaler()),
            ('model', GradientBoostingRegressor(
                n_estimators=200, max_depth=4,
                learning_rate=0.05, random_state=42
            ))
        ])
        self.classifier = Pipeline([
            ('scaler', StandardScaler()),
            ('model', RandomForestClassifier(
                n_estimators=100, max_depth=6,
                random_state=42, class_weight='balanced'
            ))
        ])
        self._train()

    def _train(self):
        X, y_rate, y_risk = generate_training_data(500)
        self.regressor.fit(X, y_rate)
        self.classifier.fit(X, y_risk)

    def predict(self, school_features: dict) -> dict:
        """توقع معدل التسرب ومستوى الخطر"""
        X = np.array([[
            school_features.get('funding_per_student', 8600),
            school_features.get('avg_class_size', 30),
            school_features.get('teacher_quality_score', 65),
            school_features.get('digital_resources_score', 50),
            school_features.get('infrastructure_score', 60),
            1 if school_features.get('sector') == 'بدوي' else 0,
            school_features.get('poverty_index', 0.6),
            school_features.get('distance_from_city_km', 15)
        ]])

        dropout_rate = float(self.regressor.predict(X)[0])
        risk_label = int(self.classifier.predict(X)[0])
        risk_proba = self.classifier.predict_proba(X)[0].tolist()

        # توصيات مخصصة
        recommendations = self._generate_recommendations(school_features, dropout_rate)

        # حساب أهمية الميزات
        importance = self._feature_importance(school_features)

        return {
            'predicted_dropout_rate': round(dropout_rate, 2),
            'risk_level': self.RISK_LABELS[risk_label],
            'risk_level_code': risk_label,
            'risk_color': self.RISK_COLORS[risk_label],
            'risk_probabilities': {
                'منخفض': round(risk_proba[0] * 100, 1),
                'متوسط': round(risk_proba[1] * 100, 1),
                'عالي': round(risk_proba[2] * 100, 1)
            },
            'recommendations': recommendations,
            'key_factors': importance
        }

    def _generate_recommendations(self, features: dict, dropout_rate: float) -> list:
        recs = []
        funding = features.get('funding_per_student', 8600)
        class_size = features.get('avg_class_size', 30)
        teacher_score = features.get('teacher_quality_score', 65)
        digital = features.get('digital_resources_score', 50)

        if funding < 9000:
            gap = 9000 - funding
            recs.append({
                'priority': 'عالية',
                'action': f'زيادة التمويل بمقدار {gap:,.0f} شيكل لكل طالب',
                'impact': 'تخفيض التسرب بنسبة 3-5%',
                'icon': '💰'
            })
        if class_size > 28:
            recs.append({
                'priority': 'عالية',
                'action': f'تخفيض حجم الصف من {class_size:.0f} إلى 25 طالب',
                'impact': 'تحسين التحصيل بنسبة 12%',
                'icon': '👥'
            })
        if teacher_score < 70:
            recs.append({
                'priority': 'متوسطة',
                'action': 'برنامج تطوير مهني للمعلمين (40 ساعة سنوياً)',
                'impact': 'رفع جودة التعليم 15%',
                'icon': '📚'
            })
        if digital < 60:
            recs.append({
                'priority': 'متوسطة',
                'action': 'توفير أجهزة وانترنت لكل طالب',
                'impact': 'تعزيز التعلم الرقمي',
                'icon': '💻'
            })
        if dropout_rate > 15:
            recs.append({
                'priority': 'فورية',
                'action': 'برنامج دعم نفسي واجتماعي للطلاب في خطر',
                'impact': 'تخفيض التسرب الفوري 8%',
                'icon': '🤝'
            })
        return recs

    def _feature_importance(self, features: dict) -> list:
        """العوامل الأكثر تأثيراً على التسرب"""
        model = self.classifier.named_steps['model']
        importances = model.feature_importances_
        factors = []
        for name, imp in zip(self.FEATURE_NAMES, importances):
            factors.append({
                'factor': name,
                'importance': round(float(imp) * 100, 1)
            })
        return sorted(factors, key=lambda x: x['importance'], reverse=True)[:5]


class PerformancePredictor:
    """نموذج التنبؤ بأداء المدرسة (معدل البجروت)"""

    def __init__(self):
        self.model = Pipeline([
            ('scaler', StandardScaler()),
            ('model', GradientBoostingRegressor(
                n_estimators=150, max_depth=4,
                learning_rate=0.08, random_state=42
            ))
        ])
        self._train()

    def _train(self):
        np.random.seed(123)
        n = 400
        X = np.column_stack([
            np.random.normal(10000, 3000, n),   # funding
            np.random.normal(28, 4, n),          # class size
            np.random.normal(70, 15, n),         # teacher quality
            np.random.normal(55, 20, n),         # digital
            np.random.normal(65, 18, n),         # infrastructure
            np.random.binomial(1, 0.55, n),      # is_bedouin
        ])
        y = (
            20
            + 0.002 * X[:, 0]
            - 0.8 * X[:, 1]
            + 0.4 * X[:, 2]
            + 0.2 * X[:, 3]
            + 0.15 * X[:, 4]
            - 18 * X[:, 5]
            + np.random.normal(0, 3, n)
        ).clip(20, 95)
        self.model.fit(X, y)

    def predict(self, features: dict) -> dict:
        X = np.array([[
            features.get('funding_per_student', 8600),
            features.get('avg_class_size', 30),
            features.get('teacher_quality_score', 65),
            features.get('digital_resources_score', 50),
            features.get('infrastructure_score', 60),
            1 if features.get('sector') == 'بدوي' else 0,
        ]])

        predicted_bagrut = float(self.model.predict(X)[0])
        current = features.get('bagrut_rate', 40)
        improvement_potential = max(0, predicted_bagrut - current)

        return {
            'predicted_bagrut_rate': round(predicted_bagrut, 1),
            'current_bagrut_rate': current,
            'improvement_potential': round(improvement_potential, 1),
            'performance_grade': self._grade(predicted_bagrut),
            'benchmark_comparison': {
                'vs_national_avg': round(predicted_bagrut - 67.5, 1),
                'vs_bedouin_avg': round(predicted_bagrut - 41.2, 1),
                'vs_jewish_avg': round(predicted_bagrut - 76.8, 1)
            }
        }

    def _grade(self, rate: float) -> str:
        if rate >= 80: return 'ممتاز'
        if rate >= 65: return 'جيد جداً'
        if rate >= 50: return 'جيد'
        if rate >= 35: return 'مقبول'
        return 'يحتاج تحسين'


# Singleton instances
_dropout_predictor = None
_performance_predictor = None


def get_dropout_predictor() -> DropoutPredictor:
    global _dropout_predictor
    if _dropout_predictor is None:
        _dropout_predictor = DropoutPredictor()
    return _dropout_predictor


def get_performance_predictor() -> PerformancePredictor:
    global _performance_predictor
    if _performance_predictor is None:
        _performance_predictor = PerformancePredictor()
    return _performance_predictor
