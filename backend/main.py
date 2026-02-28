"""
منصة تحليلات التعليم بالذكاء الاصطناعي - القطاع البدوي
AI Education Analytics Platform - Bedouin Sector
"""

import json
import sys
import os
from pathlib import Path
from typing import Optional, List
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel

# Add parent directory to path for ML imports
sys.path.insert(0, str(Path(__file__).parent.parent))
from ml.dropout_predictor import get_dropout_predictor, get_performance_predictor

# ====================================================
# Initialize FastAPI App
# ====================================================

app = FastAPI(
    title="منصة تحليلات التعليم - النقب البدوي",
    description="AI-powered education analytics for the Bedouin sector in the Negev",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load data
DATA_PATH = Path(__file__).parent / "data" / "schools_data.json"
with open(DATA_PATH, 'r', encoding='utf-8') as f:
    DB = json.load(f)

# ====================================================
# Pydantic Models
# ====================================================

class SchoolFeatures(BaseModel):
    funding_per_student: float = 8600
    avg_class_size: float = 30
    teacher_quality_score: float = 65
    digital_resources_score: float = 50
    infrastructure_score: float = 60
    sector: str = "بدوي"
    poverty_index: float = 0.6
    distance_from_city_km: float = 15
    bagrut_rate: float = 40

class SchoolRecommendation(BaseModel):
    location: str
    family_income: str
    education_type: str
    children_age: str

# ====================================================
# API Endpoints — Schools
# ====================================================

@app.get("/api/schools", summary="جميع المدارس")
def get_schools(
    sector: Optional[str] = Query(None, description="القطاع: بدوي، يهودي، مختلط"),
    level: Optional[str] = Query(None, description="المرحلة: ابتدائي، متوسط، ثانوي"),
    region: Optional[str] = Query(None, description="المنطقة"),
    min_score: Optional[float] = Query(None, description="أقل نقاط"),
    max_score: Optional[float] = Query(None, description="أعلى نقاط"),
):
    schools = DB["schools"]
    if sector:
        schools = [s for s in schools if s["sector"] == sector]
    if level:
        schools = [s for s in schools if s["level"] == level]
    if region:
        schools = [s for s in schools if region in s["region"]]
    if min_score is not None:
        schools = [s for s in schools if s["overall_score"] >= min_score]
    if max_score is not None:
        schools = [s for s in schools if s["overall_score"] <= max_score]
    return {"count": len(schools), "schools": schools}


@app.get("/api/schools/{school_id}", summary="تفاصيل مدرسة")
def get_school(school_id: str):
    school = next((s for s in DB["schools"] if s["id"] == school_id), None)
    if not school:
        raise HTTPException(status_code=404, detail="المدرسة غير موجودة")
    return school


@app.get("/api/schools/{school_id}/analysis", summary="تحليل شامل للمدرسة")
def analyze_school(school_id: str):
    school = next((s for s in DB["schools"] if s["id"] == school_id), None)
    if not school:
        raise HTTPException(status_code=404, detail="المدرسة غير موجودة")

    dropout_pred = get_dropout_predictor().predict(school)
    perf_pred = get_performance_predictor().predict(school)

    # مقارنة مع المتوسط البدوي
    bedouin_avg = {
        "avg_bagrut": 41.2,
        "avg_dropout": 17.8,
        "avg_funding": 8600,
        "avg_score": 55
    }

    return {
        "school": school,
        "ai_predictions": {
            "dropout": dropout_pred,
            "performance": perf_pred
        },
        "comparison": {
            "score_vs_bedouin_avg": school["overall_score"] - bedouin_avg["avg_score"],
            "dropout_vs_bedouin_avg": school["dropout_rate"] - bedouin_avg["avg_dropout"],
            "bagrut_vs_bedouin_avg": school["bagrut_rate"] - bedouin_avg["avg_bagrut"],
            "funding_gap_vs_jewish": 14900 - school["funding_per_student"]
        }
    }


# ====================================================
# API Endpoints — Analytics
# ====================================================

@app.get("/api/analytics/overview", summary="نظرة عامة على القطاع التعليمي")
def get_overview():
    schools = DB["schools"]
    bedouin = [s for s in schools if s["sector"] == "بدوي"]
    jewish = [s for s in schools if s["sector"] == "يهودي"]

    def avg(lst, key):
        vals = [x[key] for x in lst if x[key] > 0]
        return round(sum(vals) / len(vals), 1) if vals else 0

    return {
        "summary": {
            "total_schools": len(schools),
            "total_bedouin_students": sum(s["students_count"] for s in bedouin),
            "bedouin_schools": len(bedouin),
            "jewish_schools": len(jewish)
        },
        "gaps": {
            "funding_gap": avg(jewish, "funding_per_student") - avg(bedouin, "funding_per_student"),
            "bagrut_gap": avg(jewish, "bagrut_rate") - avg(bedouin, "bagrut_rate"),
            "dropout_gap": avg(bedouin, "dropout_rate") - avg(jewish, "dropout_rate"),
            "score_gap": avg(jewish, "overall_score") - avg(bedouin, "overall_score")
        },
        "bedouin_stats": {
            "avg_bagrut": avg(bedouin, "bagrut_rate"),
            "avg_dropout": avg(bedouin, "dropout_rate"),
            "avg_funding": avg(bedouin, "funding_per_student"),
            "avg_score": avg(bedouin, "overall_score")
        },
        "jewish_stats": {
            "avg_bagrut": avg(jewish, "bagrut_rate"),
            "avg_dropout": avg(jewish, "dropout_rate"),
            "avg_funding": avg(jewish, "funding_per_student"),
            "avg_score": avg(jewish, "overall_score")
        },
        "historical": DB["historical_data"],
        "regional_stats": DB["regional_stats"]
    }


@app.get("/api/analytics/gap-analysis", summary="تحليل الفجوة التعليمية")
def gap_analysis():
    schools = DB["schools"]
    bedouin = [s for s in schools if s["sector"] == "بدوي"]
    jewish = [s for s in schools if s["sector"] == "يهودي"]

    def avg(lst, key):
        vals = [x[key] for x in lst if x[key] > 0]
        return round(sum(vals) / len(vals), 1) if vals else 0

    gaps = [
        {
            "metric": "التمويل لكل طالب (شيكل)",
            "bedouin": avg(bedouin, "funding_per_student"),
            "jewish": avg(jewish, "funding_per_student"),
            "gap": avg(jewish, "funding_per_student") - avg(bedouin, "funding_per_student"),
            "gap_percent": round((avg(jewish, "funding_per_student") - avg(bedouin, "funding_per_student")) / avg(jewish, "funding_per_student") * 100, 1)
        },
        {
            "metric": "معدل النجاح في البجروت (%)",
            "bedouin": avg(bedouin, "bagrut_rate"),
            "jewish": avg(jewish, "bagrut_rate"),
            "gap": avg(jewish, "bagrut_rate") - avg(bedouin, "bagrut_rate"),
            "gap_percent": round((avg(jewish, "bagrut_rate") - avg(bedouin, "bagrut_rate")) / avg(jewish, "bagrut_rate") * 100, 1)
        },
        {
            "metric": "معدل التسرب (%)",
            "bedouin": avg(bedouin, "dropout_rate"),
            "jewish": avg(jewish, "dropout_rate"),
            "gap": avg(bedouin, "dropout_rate") - avg(jewish, "dropout_rate"),
            "gap_percent": round((avg(bedouin, "dropout_rate") - avg(jewish, "dropout_rate")) / avg(bedouin, "dropout_rate") * 100, 1)
        },
        {
            "metric": "نقاط جودة البنية التحتية",
            "bedouin": avg(bedouin, "infrastructure_score"),
            "jewish": avg(jewish, "infrastructure_score"),
            "gap": avg(jewish, "infrastructure_score") - avg(bedouin, "infrastructure_score"),
            "gap_percent": round((avg(jewish, "infrastructure_score") - avg(bedouin, "infrastructure_score")) / avg(jewish, "infrastructure_score") * 100, 1)
        },
        {
            "metric": "نقاط الموارد الرقمية",
            "bedouin": avg(bedouin, "digital_resources_score"),
            "jewish": avg(jewish, "digital_resources_score"),
            "gap": avg(jewish, "digital_resources_score") - avg(bedouin, "digital_resources_score"),
            "gap_percent": round((avg(jewish, "digital_resources_score") - avg(bedouin, "digital_resources_score")) / avg(jewish, "digital_resources_score") * 100, 1)
        }
    ]

    # Schools at highest risk
    at_risk = sorted(
        [s for s in bedouin],
        key=lambda x: x["dropout_rate"],
        reverse=True
    )[:3]

    return {
        "gap_metrics": gaps,
        "high_risk_schools": at_risk,
        "summary_insight": (
            "تعاني مدارس القطاع البدوي في النقب من فجوة تعليمية حادة مقارنة بالقطاع اليهودي. "
            "الفجوة في التمويل تتجاوز 6,300 شيكل لكل طالب سنوياً، "
            "مما يؤدي لمعدلات تسرب أعلى بـ 3 أضعاف ومعدلات بجروت أقل بـ 35 نقطة مئوية."
        )
    }


@app.get("/api/analytics/ranking", summary="تصنيف المدارس")
def school_ranking(sector: Optional[str] = None):
    schools = DB["schools"]
    if sector:
        schools = [s for s in schools if s["sector"] == sector]
    ranked = sorted(schools, key=lambda x: x["overall_score"], reverse=True)
    for i, s in enumerate(ranked):
        s["rank"] = i + 1
    return {"ranking": ranked}


# ====================================================
# API Endpoints — AI Predictions
# ====================================================

@app.post("/api/predict/dropout", summary="توقع معدل التسرب")
def predict_dropout(features: SchoolFeatures):
    predictor = get_dropout_predictor()
    result = predictor.predict(features.model_dump())
    return result


@app.post("/api/predict/performance", summary="توقع أداء البجروت")
def predict_performance(features: SchoolFeatures):
    predictor = get_performance_predictor()
    result = predictor.predict(features.model_dump())
    return result


@app.post("/api/predict/full", summary="تحليل AI شامل")
def full_prediction(features: SchoolFeatures):
    dropout_pred = get_dropout_predictor().predict(features.model_dump())
    perf_pred = get_performance_predictor().predict(features.model_dump())

    # حساب نقاط الجودة المتوقعة
    quality_score = (
        (features.infrastructure_score * 0.2) +
        (features.digital_resources_score * 0.2) +
        (features.teacher_quality_score * 0.3) +
        (min(features.funding_per_student / 200, 50) * 0.3)
    )

    return {
        "dropout_analysis": dropout_pred,
        "performance_analysis": perf_pred,
        "quality_score": round(quality_score, 1),
        "priority_actions": dropout_pred["recommendations"][:3],
        "ai_summary": _generate_summary(features, dropout_pred, perf_pred)
    }


def _generate_summary(features, dropout, performance) -> str:
    sector = features.sector
    d_rate = dropout["predicted_dropout_rate"]
    b_rate = performance["predicted_bagrut_rate"]
    risk = dropout["risk_level"]

    summary = f"المدرسة في القطاع {sector} مع مستوى خطر {risk}. "
    summary += f"معدل التسرب المتوقع: {d_rate}%"
    if sector == "بدوي":
        summary += f" (أعلى من المتوسط الوطني بـ {max(0, d_rate - 10.5):.1f} نقطة)"
    summary += f". معدل البجروت المتوقع: {b_rate}%"
    if b_rate < 50:
        summary += " — يستوجب تدخلاً عاجلاً."
    return summary


# ====================================================
# API Endpoints — School Recommender
# ====================================================

@app.post("/api/recommend-schools", summary="اقتراح أفضل مدرسة")
def recommend_schools(req: SchoolRecommendation):
    schools = DB["schools"]

    # فلترة حسب نوع التعليم
    if req.education_type == "حكومية":
        schools = [s for s in schools if s["type"] == "حكومية"]
    elif req.education_type == "خاصة":
        schools = [s for s in schools if s["type"] == "خاصة"]

    # فلترة حسب المرحلة
    age_map = {"6-12": "ابتدائي", "12-15": "متوسط", "15-18": "ثانوي"}
    level = age_map.get(req.children_age)
    if level:
        schools = [s for s in schools if s["level"] == level]

    # تصنيف حسب النقاط
    ranked = sorted(schools, key=lambda x: x["overall_score"], reverse=True)[:5]

    return {
        "recommended_schools": ranked,
        "filters_applied": {
            "education_type": req.education_type,
            "level": level,
            "location": req.location
        }
    }


# ====================================================
# Health & Root
# ====================================================

@app.get("/api/health")
def health():
    return {"status": "online", "platform": "AI Education Analytics - Bedouin Negev"}


@app.get("/")
def root():
    frontend_path = Path(__file__).parent.parent / "frontend" / "index.html"
    if frontend_path.exists():
        return FileResponse(str(frontend_path))
    return {"message": "منصة تحليلات التعليم - API جاهزة", "docs": "/api/docs"}


# Mount static files
frontend_dir = Path(__file__).parent.parent / "frontend"
if frontend_dir.exists():
    app.mount("/static", StaticFiles(directory=str(frontend_dir)), name="static")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
