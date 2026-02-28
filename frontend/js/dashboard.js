/**
 * منصة تحليلات التعليم البدوي — Dashboard Controller
 * AI Education Analytics Platform
 */

// =============================================
// Config
// =============================================
const API_BASE = 'http://localhost:8000/api';
let allSchools = [];
let charts = {};

// =============================================
// Navigation
// =============================================
function navigate(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById(`page-${page}`)?.classList.add('active');
  document.querySelector(`[data-page="${page}"]`)?.classList.add('active');
  const titles = {
    dashboard: 'لوحة التحكم الرئيسية',
    schools: 'قاعدة بيانات المدارس',
    gap: 'تحليل الفجوة التعليمية',
    predict: 'توقعات الذكاء الاصطناعي',
    recommender: 'نظام اختيار المدرسة',
    reports: 'التقارير والإحصاءات'
  };
  document.getElementById('page-title').textContent = titles[page] || page;
  loadPageData(page);
}

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    navigate(item.dataset.page);
  });
});

function loadCurrentPage() {
  const active = document.querySelector('.nav-item.active');
  if (active) navigate(active.dataset.page);
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// =============================================
// Page Data Loaders
// =============================================
function loadPageData(page) {
  if (page === 'dashboard') loadDashboard();
  else if (page === 'schools') loadSchools();
  else if (page === 'gap') loadGapAnalysis();
}

// =============================================
// DASHBOARD
// =============================================
async function loadDashboard() {
  try {
    const data = await fetchOrMock('/analytics/overview', mockOverview());
    renderKPIs(data);
    renderDashboardCharts(data);
  } catch (err) {
    console.warn('Using mock data:', err);
    const data = mockOverview();
    renderKPIs(data);
    renderDashboardCharts(data);
  }
}

function renderKPIs(data) {
  const b = data.bedouin_stats;
  const j = data.jewish_stats;
  const g = data.gaps;
  const s = data.summary;

  setText('kpi-dropout', b.avg_dropout + '%');
  setText('kpi-dropout-gap', `أعلى بـ ${Math.abs(g.dropout_gap).toFixed(1)} نقطة من القطاع اليهودي`);

  setText('kpi-bagrut', b.avg_bagrut + '%');
  setText('kpi-bagrut-gap', `فجوة ${Math.abs(g.bagrut_gap).toFixed(1)} نقطة مع القطاع اليهودي`);

  setText('kpi-funding', '₪' + b.avg_funding.toLocaleString());
  setText('kpi-funding-gap', `فجوة ₪${Math.abs(g.funding_gap).toLocaleString()} عن القطاع اليهودي`);

  setText('kpi-students', s.total_bedouin_students.toLocaleString());
}

function renderDashboardCharts(data) {
  const hist = data.historical;
  const years = hist.bedouin_bagrut.map(d => d.year);

  // Chart 1: Bagrut trend
  destroyChart('chart-bagrut-trend');
  charts['bagrut-trend'] = new Chart(document.getElementById('chart-bagrut-trend'), {
    type: 'line',
    data: {
      labels: years,
      datasets: [
        {
          label: 'القطاع البدوي',
          data: hist.bedouin_bagrut.map(d => d.rate),
          borderColor: '#f59e0b',
          backgroundColor: 'rgba(245,158,11,0.1)',
          tension: 0.4, fill: true, pointRadius: 5
        }
      ]
    },
    options: chartOptions('معدل البجروت (%)')
  });

  // Chart 2: Dropout trend
  destroyChart('chart-dropout-trend');
  charts['dropout-trend'] = new Chart(document.getElementById('chart-dropout-trend'), {
    type: 'line',
    data: {
      labels: years,
      datasets: [
        {
          label: 'القطاع البدوي',
          data: hist.bedouin_dropout.map(d => d.rate),
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239,68,68,0.1)',
          tension: 0.4, fill: true, pointRadius: 5
        }
      ]
    },
    options: chartOptions('معدل التسرب (%)')
  });

  // Chart 3: Funding gap
  destroyChart('chart-funding-gap');
  charts['funding-gap'] = new Chart(document.getElementById('chart-funding-gap'), {
    type: 'bar',
    data: {
      labels: hist.funding_gap.map(d => d.year),
      datasets: [
        {
          label: 'القطاع البدوي',
          data: hist.funding_gap.map(d => d.bedouin),
          backgroundColor: 'rgba(245,158,11,0.7)',
          borderRadius: 6
        },
        {
          label: 'القطاع اليهودي',
          data: hist.funding_gap.map(d => d.jewish),
          backgroundColor: 'rgba(99,102,241,0.7)',
          borderRadius: 6
        }
      ]
    },
    options: chartOptions('التمويل (شيكل/طالب/سنة)')
  });

  // Chart 4: Radar
  destroyChart('chart-quality-radar');
  charts['quality-radar'] = new Chart(document.getElementById('chart-quality-radar'), {
    type: 'radar',
    data: {
      labels: ['التمويل', 'البجروت', 'البنية', 'الرقمي', 'المعلمون'],
      datasets: [
        {
          label: 'بدوي',
          data: [35, 41, 58, 42, 62],
          borderColor: '#f59e0b',
          backgroundColor: 'rgba(245,158,11,0.15)',
          pointBackgroundColor: '#f59e0b'
        },
        {
          label: 'يهودي',
          data: [88, 79, 92, 88, 90],
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99,102,241,0.15)',
          pointBackgroundColor: '#6366f1'
        }
      ]
    },
    options: {
      plugins: { legend: { labels: { color: '#94a3b8', font: { size: 11 } } } },
      scales: {
        r: {
          grid: { color: '#2a2d3e' },
          ticks: { color: '#94a3b8', backdropColor: 'transparent', font: { size: 10 } },
          pointLabels: { color: '#e2e8f0', font: { size: 11 } },
          beginAtZero: true, max: 100
        }
      }
    }
  });
}

// =============================================
// SCHOOLS
// =============================================
async function loadSchools() {
  const grid = document.getElementById('schools-grid');
  grid.innerHTML = '<div class="loading"><div class="spinner"></div> جاري التحميل...</div>';
  try {
    const data = await fetchOrMock('/schools', { schools: mockSchoolsData() });
    allSchools = data.schools;
    renderSchoolsGrid(allSchools);
  } catch {
    allSchools = mockSchoolsData();
    renderSchoolsGrid(allSchools);
  }
}

function filterSchools() {
  const sector = document.getElementById('filter-sector').value;
  const level = document.getElementById('filter-level').value;
  const search = document.getElementById('filter-search').value.toLowerCase();

  const filtered = allSchools.filter(s => {
    const matchSector = !sector || s.sector === sector;
    const matchLevel = !level || s.level === level;
    const matchSearch = !search || s.name.includes(search) || s.region.includes(search);
    return matchSector && matchLevel && matchSearch;
  });
  renderSchoolsGrid(filtered);
}

function renderSchoolsGrid(schools) {
  const grid = document.getElementById('schools-grid');
  if (!schools.length) {
    grid.innerHTML = '<div class="loading">لا توجد نتائج مطابقة</div>';
    return;
  }
  grid.innerHTML = schools.map(s => schoolCard(s)).join('');
}

function schoolCard(s) {
  const scoreClass = s.overall_score >= 70 ? 'score-high' : s.overall_score >= 50 ? 'score-mid' : 'score-low';
  return `
    <div class="school-card" onclick="openSchoolModal('${s.id}')">
      <div class="school-card-header">
        <div>
          <div class="school-name">${s.name}</div>
          <div class="school-region">📍 ${s.region}</div>
        </div>
        <div class="score-badge ${scoreClass}">${s.overall_score}</div>
      </div>
      <div class="school-meta">
        <span class="school-tag">${s.sector}</span>
        <span class="school-tag">${s.level}</span>
        <span class="school-tag">${s.type}</span>
      </div>
      <div class="school-stats">
        <div class="stat-item">
          <div class="stat-val dropout-val">${s.dropout_rate}%</div>
          <div class="stat-label">التسرب</div>
        </div>
        <div class="stat-item">
          <div class="stat-val bagrut-val">${s.bagrut_rate > 0 ? s.bagrut_rate + '%' : 'ن/م'}</div>
          <div class="stat-label">البجروت</div>
        </div>
        <div class="stat-item">
          <div class="stat-val">₪${(s.funding_per_student / 1000).toFixed(1)}k</div>
          <div class="stat-label">التمويل</div>
        </div>
        <div class="stat-item">
          <div class="stat-val">${s.students_count}</div>
          <div class="stat-label">طالب</div>
        </div>
      </div>
    </div>`;
}

// =============================================
// GAP ANALYSIS
// =============================================
async function loadGapAnalysis() {
  try {
    const data = await fetchOrMock('/analytics/gap-analysis', mockGapData());
    renderGapAnalysis(data);
  } catch {
    renderGapAnalysis(mockGapData());
  }
}

function renderGapAnalysis(data) {
  document.getElementById('gap-insight').innerHTML = `
    <div class="insight-icon">💡</div>
    <div class="insight-text">${data.summary_insight}</div>`;

  document.getElementById('gap-metrics-grid').innerHTML = data.gap_metrics.map(m => `
    <div class="gap-card">
      <div class="gap-card-title">${m.metric}</div>
      <div class="gap-compare">
        <div class="gap-side">
          <div class="gap-side-val bedouin-val">${m.bedouin}</div>
          <div class="gap-side-label">بدوي</div>
        </div>
        <div style="display:flex;align-items:center;color:#ef4444;font-size:1.2rem;">←</div>
        <div class="gap-side">
          <div class="gap-side-val jewish-val">${m.jewish}</div>
          <div class="gap-side-label">يهودي</div>
        </div>
      </div>
      <div class="gap-bar-wrap">
        <div class="gap-bar-fill" style="width:${m.gap_percent}%"></div>
      </div>
      <div class="gap-percent">فجوة ${m.gap_percent}%</div>
    </div>`).join('');

  document.getElementById('high-risk-schools').innerHTML = data.high_risk_schools.map(s => schoolCard(s)).join('');

  // Gap bar chart
  destroyChart('chart-gap-bar');
  charts['gap-bar'] = new Chart(document.getElementById('chart-gap-bar'), {
    type: 'bar',
    data: {
      labels: data.gap_metrics.map(m => m.metric.split('(')[0].trim()),
      datasets: [
        {
          label: 'بدوي',
          data: data.gap_metrics.map(m => m.bedouin),
          backgroundColor: 'rgba(245,158,11,0.75)',
          borderRadius: 6
        },
        {
          label: 'يهودي',
          data: data.gap_metrics.map(m => m.jewish),
          backgroundColor: 'rgba(99,102,241,0.75)',
          borderRadius: 6
        }
      ]
    },
    options: { ...chartOptions('القيمة'), plugins: { ...chartOptions().plugins } }
  });
}

// =============================================
// AI PREDICTION
// =============================================
async function runPrediction() {
  const results = document.getElementById('predict-results');
  results.innerHTML = '<div class="loading"><div class="spinner"></div> الذكاء الاصطناعي يحلل البيانات...</div>';

  const payload = {
    sector: document.getElementById('p-sector').value,
    funding_per_student: parseFloat(document.getElementById('p-funding').value),
    avg_class_size: parseFloat(document.getElementById('p-class-size').value),
    teacher_quality_score: parseFloat(document.getElementById('p-teacher').value),
    digital_resources_score: parseFloat(document.getElementById('p-digital').value),
    infrastructure_score: parseFloat(document.getElementById('p-infra').value),
    poverty_index: parseFloat(document.getElementById('p-poverty').value),
    distance_from_city_km: parseFloat(document.getElementById('p-distance').value),
    bagrut_rate: parseFloat(document.getElementById('p-bagrut').value)
  };

  try {
    const data = await postData('/predict/full', payload);
    renderPredictionResults(data, payload);
  } catch {
    renderPredictionResults(mockPrediction(payload), payload);
  }
}

function renderPredictionResults(data, input) {
  const d = data.dropout_analysis;
  const p = data.performance_analysis;
  const riskClass = { 'عالي': 'risk-high', 'متوسط': 'risk-mid', 'منخفض': 'risk-low' }[d.risk_level] || 'risk-mid';

  const html = `
    <div class="result-grid">
      <div class="result-card">
        <div class="result-card-title">⚠️ معدل التسرب المتوقع</div>
        <div class="result-big" style="color:${d.risk_color}">${d.predicted_dropout_rate}%</div>
        <div class="result-sub">مستوى الخطر: <span class="risk-badge ${riskClass}">${d.risk_level}</span></div>
      </div>
      <div class="result-card">
        <div class="result-card-title">🎓 معدل البجروت المتوقع</div>
        <div class="result-big" style="color:#22c55e">${p.predicted_bagrut_rate}%</div>
        <div class="result-sub">تقدير: ${p.performance_grade}</div>
      </div>
      <div class="result-card">
        <div class="result-card-title">📊 نقاط الجودة</div>
        <div class="result-big" style="color:#818cf8">${data.quality_score}</div>
        <div class="result-sub">من 100 نقطة</div>
      </div>
      <div class="result-card">
        <div class="result-card-title">📈 إمكانية التحسين</div>
        <div class="result-big" style="color:#38bdf8">+${p.improvement_potential}%</div>
        <div class="result-sub">نقاط بجروت إضافية ممكنة</div>
      </div>
    </div>

    <div class="recommendations-card">
      <div class="rec-title">🤖 ملخص الذكاء الاصطناعي</div>
      <p style="font-size:0.84rem;color:#94a3b8;line-height:1.7">${d.risk_level === 'عالي' ?
        `⚠️ هذه المدرسة في خطر عالٍ. معدل التسرب المتوقع ${d.predicted_dropout_rate}% يتطلب تدخلاً فورياً.` :
        `✅ وضع المدرسة ${d.risk_level}. يمكن تحسين الأداء بالإجراءات الموصى بها.`
      }</p>
    </div>

    <div class="recommendations-card">
      <div class="rec-title">📋 التوصيات ذات الأولوية</div>
      ${(d.recommendations || data.priority_actions || []).map(r => `
        <div class="rec-item">
          <div class="rec-icon">${r.icon || '✅'}</div>
          <div class="rec-body">
            <div class="rec-action">${r.action}</div>
            <div class="rec-impact">${r.impact}</div>
            <span class="rec-priority priority-${r.priority}">${r.priority}</span>
          </div>
        </div>`).join('')}
    </div>

    <div class="recommendations-card">
      <div class="rec-title">📊 مقارنة مع المتوسطات</div>
      <table class="comp-table">
        <thead>
          <tr>
            <th>المؤشر</th>
            <th>هذه المدرسة</th>
            <th>متوسط بدوي</th>
            <th>متوسط يهودي</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>البجروت</td>
            <td style="color:#22c55e">${p.predicted_bagrut_rate}%</td>
            <td>41.2%</td>
            <td>76.8%</td>
          </tr>
          <tr>
            <td>التسرب</td>
            <td style="color:${d.predicted_dropout_rate > 17 ? '#ef4444' : '#22c55e'}">${d.predicted_dropout_rate}%</td>
            <td>17.8%</td>
            <td>6.2%</td>
          </tr>
          <tr>
            <td>التمويل</td>
            <td>₪${input.funding_per_student.toLocaleString()}</td>
            <td>₪8,600</td>
            <td>₪14,900</td>
          </tr>
        </tbody>
      </table>
    </div>`;

  document.getElementById('predict-results').innerHTML = html;
}

// =============================================
// RECOMMENDER
// =============================================
async function runRecommender() {
  const results = document.getElementById('recommender-results');
  results.innerHTML = '<div class="loading"><div class="spinner"></div> نبحث عن أفضل مدرسة...</div>';

  const payload = {
    location: document.getElementById('r-location').value,
    family_income: document.getElementById('r-income').value,
    education_type: document.getElementById('r-edu-type').value,
    children_age: document.getElementById('r-age').value
  };

  try {
    const data = await postData('/recommend-schools', payload);
    renderRecommendations(data);
  } catch {
    renderRecommendations(mockRecommendations());
  }
}

function renderRecommendations(data) {
  const schools = data.recommended_schools || [];
  if (!schools.length) {
    document.getElementById('recommender-results').innerHTML =
      '<div class="loading">لم يتم العثور على مدارس مطابقة</div>';
    return;
  }

  const html = `
    <div class="card" style="margin-bottom:16px">
      <h3 style="margin-bottom:4px">🎯 أفضل المدارس الموصى بها</h3>
      <p style="font-size:0.8rem;color:#94a3b8">بناءً على معاييرك الشخصية</p>
    </div>
    ${schools.map((s, i) => `
      <div class="rec-school-card">
        <div class="rec-rank">${i + 1}</div>
        <div class="rec-school-info">
          <div class="rec-school-name">${s.name}</div>
          <div class="rec-school-meta">📍 ${s.region} | ${s.type} | ${s.level} | ${s.students_count} طالب</div>
          <div style="display:flex;gap:6px;margin-top:6px">
            <span class="school-tag">تسرب: ${s.dropout_rate}%</span>
            <span class="school-tag">₪${(s.funding_per_student/1000).toFixed(1)}k</span>
          </div>
        </div>
        <div class="rec-school-score">
          <div class="rec-score-val">${s.overall_score}</div>
          <div class="rec-score-label">نقاط</div>
        </div>
      </div>`).join('')}`;

  document.getElementById('recommender-results').innerHTML = html;
}

// =============================================
// SCHOOL MODAL
// =============================================
async function openSchoolModal(id) {
  const modal = document.getElementById('school-modal');
  const content = document.getElementById('modal-content');
  modal.classList.add('open');
  content.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

  const school = allSchools.find(s => s.id === id) || mockSchoolsData().find(s => s.id === id);
  if (!school) { content.innerHTML = '<p>المدرسة غير موجودة</p>'; return; }

  const scoreClass = school.overall_score >= 70 ? '#22c55e' : school.overall_score >= 50 ? '#f59e0b' : '#ef4444';
  content.innerHTML = `
    <h2 style="margin-bottom:6px">${school.name}</h2>
    <p style="color:#94a3b8;margin-bottom:20px">📍 ${school.region} | ${school.sector} | ${school.level}</p>

    <div class="result-grid" style="margin-bottom:20px">
      <div class="result-card">
        <div class="result-card-title">نقاط الجودة</div>
        <div class="result-big" style="color:${scoreClass}">${school.overall_score}</div>
      </div>
      <div class="result-card">
        <div class="result-card-title">معدل التسرب</div>
        <div class="result-big" style="color:#ef4444">${school.dropout_rate}%</div>
      </div>
      <div class="result-card">
        <div class="result-card-title">معدل البجروت</div>
        <div class="result-big" style="color:#22c55e">${school.bagrut_rate > 0 ? school.bagrut_rate + '%' : 'لا ينطبق'}</div>
      </div>
      <div class="result-card">
        <div class="result-card-title">التمويل / طالب</div>
        <div class="result-big" style="color:#818cf8">₪${school.funding_per_student.toLocaleString()}</div>
      </div>
    </div>

    <h3 style="margin-bottom:12px">تفاصيل المؤشرات</h3>
    ${[
      ['البنية التحتية', school.infrastructure_score],
      ['الموارد الرقمية', school.digital_resources_score],
      ['جودة المعلمين', school.teacher_quality_score]
    ].map(([label, val]) => `
      <div style="margin-bottom:10px">
        <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:4px">
          <span>${label}</span><span style="color:#818cf8">${val}/100</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${val}%;background:${val>=70?'#22c55e':val>=50?'#f59e0b':'#ef4444'}"></div></div>
      </div>`).join('')}

    <div style="margin-top:16px;padding:12px;background:#1e2130;border-radius:8px;font-size:0.82rem;color:#94a3b8">
      👥 عدد الطلاب: ${school.students_count} |
      👨‍🏫 المعلمون: ${school.teachers_count} |
      🏫 الصفوف: ${school.classes_count} |
      📐 حجم الصف: ${school.avg_class_size}
    </div>`;
}

function closeModal() {
  document.getElementById('school-modal').classList.remove('open');
}

// =============================================
// REPORTS
// =============================================
function generateReport(type) {
  const out = document.getElementById('report-output');
  out.classList.remove('hidden');
  const reports = {
    gap: `📊 تقرير الفجوة التعليمية — القطاع البدوي في النقب 2023
══════════════════════════════════════════════════

🔴 الفجوة في التمويل:
  • القطاع البدوي: ₪8,600 / طالب / سنة
  • القطاع اليهودي: ₪14,900 / طالب / سنة
  • الفجوة: ₪6,300 (42% أقل تمويلاً)

🔴 فجوة البجروت:
  • القطاع البدوي: 41.2%
  • القطاع اليهودي: 76.8%
  • الفجوة: 35.6 نقطة مئوية

🔴 فجوة التسرب:
  • القطاع البدوي: 17.8%
  • القطاع اليهودي: 6.2%
  • الفجوة: 11.6 نقطة مئوية (3x أعلى)

📌 التوصيات:
  1. رفع التمويل للمدارس البدوية بـ 50% خلال 5 سنوات
  2. برامج إلزامية لتطوير المعلمين في المناطق البدوية
  3. توفير بنية تحتية رقمية لكل مدرسة بدوية
  4. برامج دعم الأسر لمنع التسرب المبكر`,

    dropout: `⚠️ تقرير التسرب المدرسي — تحليل AI 2023
══════════════════════════════════════════════════

📊 الإحصاءات الرئيسية:
  • متوسط التسرب البدوي: 17.8%
  • أعلى معدل تسرب: أبو طلول 21.5%
  • أقل معدل تسرب (بدوي): لقية 12.8%

🤖 أسباب التسرب (تحليل AI):
  1. ضعف التمويل (أثر: 28%)
  2. الفقر الأسري (أثر: 23%)
  3. المسافة عن المدارس (أثر: 18%)
  4. حجم الصفوف الكبيرة (أثر: 15%)
  5. نقص الموارد الرقمية (أثر: 16%)

📌 التدخلات المقترحة:
  1. منح مالية للأسر الفقيرة (تأثير: -8% تسرب)
  2. حافلات مدرسية للمناطق البعيدة
  3. دعم نفسي اجتماعي للطلاب في خطر
  4. برامج التعلم الرقمي عن بُعد`,

    funding: `💰 تقرير التمويل والإنفاق التعليمي 2023
══════════════════════════════════════════════════

📊 توزيع الميزانية:
  • إجمالي الإنفاق البدوي: ~387 مليون ₪ / سنة
  • الفجوة السنوية المقدرة: ~283 مليون ₪

📈 تطور التمويل (2018-2023):
  2018: ₪7,200  →  2023: ₪8,600 (+19%)
  الزيادة لم تواكب الفجوة مع القطاع اليهودي

📌 توصيات التمويل:
  1. زيادة فورية بـ ₪2,000 / طالب في المناطق الأكثر حرماناً
  2. صندوق طوارئ تعليمي بـ 50 مليون ₪ سنوياً
  3. مشاركة القطاع الخاص في تمويل البنية التحتية`,

    quality: `🏆 تصنيف جودة المدارس 2023
══════════════════════════════════════════════════

🥇 الأعلى جودة:
  1. مدرسة عومر المتميزة (95 نقطة) — يهودي
  2. مدرسة بئر السبع الشاملة (91 نقطة) — يهودي
  3. مدرسة عراد الوطنية (84 نقطة) — مختلط

🔴 تحتاج تحسين عاجل (بدوي):
  1. مدرسة أبو طلول (42 نقطة)
  2. مدرسة كسيفة الجديدة (50 نقطة)
  3. مدرسة النقب الأساسية (52 نقطة)

📌 معايير التقييم: تمويل (20%) + بنية تحتية (20%) + رقميات (20%) + معلمون (40%)`,

    municipal: `🏛️ التقرير الاستشاري للبلديات 2023
══════════════════════════════════════════════════

🎯 توصيات لكل بلدية:

رهط:
  • فجوة التمويل: ₪6,100/طالب
  • أولوية: تحسين البنية التحتية الرقمية
  • توقع التحسن بعد التدخل: +15% بجروت

هرة:
  • أعلى معدل تسرب: 22.1%
  • أولوية: برامج احتجاز الطلاب
  • مبادرة مقترحة: منح الحضور المنتظم

شقيب السلام:
  • الأداء الأعلى في القطاع البدوي
  • نموذج يمكن تطبيقه في بقية البلديات
  • توصية: مشاركة أفضل الممارسات`,

    research: `🔬 حزمة البيانات للباحثين
══════════════════════════════════════════════════

📡 نقاط API المتاحة:
  GET  /api/schools          — جميع المدارس
  GET  /api/schools/{id}     — مدرسة محددة
  GET  /api/analytics/overview — نظرة عامة
  GET  /api/analytics/gap-analysis — تحليل الفجوة
  POST /api/predict/dropout  — توقع التسرب
  POST /api/predict/full     — تحليل AI شامل

📊 الحقول المتاحة لكل مدرسة:
  id, name, region, sector, level, type,
  students_count, teachers_count, avg_class_size,
  bagrut_rate, dropout_rate, funding_per_student,
  infrastructure_score, digital_resources_score,
  teacher_quality_score, overall_score

📋 ترخيص البيانات: بحث أكاديمي مفتوح
📧 تواصل: api@negev-edu-analytics.il`
  };

  out.textContent = reports[type] || 'جاري تحضير التقرير...';
  out.scrollIntoView({ behavior: 'smooth' });
}

// =============================================
// HELPERS
// =============================================
function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function destroyChart(id) {
  const existing = Chart.getChart(id);
  if (existing) existing.destroy();
}

function chartOptions(yLabel = '') {
  return {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { labels: { color: '#94a3b8', font: { size: 11 } } }
    },
    scales: {
      x: { grid: { color: '#2a2d3e' }, ticks: { color: '#94a3b8', font: { size: 10 } } },
      y: {
        grid: { color: '#2a2d3e' },
        ticks: { color: '#94a3b8', font: { size: 10 } },
        title: yLabel ? { display: false } : undefined
      }
    }
  };
}

async function fetchOrMock(path, mockData) {
  try {
    const res = await fetch(API_BASE + path, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error('API error');
    return await res.json();
  } catch {
    return mockData;
  }
}

async function postData(path, body) {
  try {
    const res = await fetch(API_BASE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000)
    });
    if (!res.ok) throw new Error('API error');
    return await res.json();
  } catch {
    throw new Error('API unavailable');
  }
}

// =============================================
// MOCK DATA (for offline / demo mode)
// =============================================
function mockOverview() {
  return {
    summary: { total_schools: 10, total_bedouin_students: 45000, bedouin_schools: 8, jewish_schools: 2 },
    gaps: { funding_gap: 6300, bagrut_gap: 35.6, dropout_gap: 11.6, score_gap: 30 },
    bedouin_stats: { avg_bagrut: 41.2, avg_dropout: 17.8, avg_funding: 8600, avg_score: 55 },
    jewish_stats: { avg_bagrut: 76.8, avg_dropout: 6.2, avg_funding: 14900, avg_score: 85 },
    historical: {
      bedouin_dropout: [24.5,22.8,25.1,21.3,19.6,17.8].map((r,i)=>({year:2018+i,rate:r})),
      bedouin_bagrut: [33.2,35.8,32.1,37.4,39.8,41.2].map((r,i)=>({year:2018+i,rate:r})),
      funding_gap: [2018,2019,2020,2021,2022,2023].map((y,i)=>({year:y,bedouin:7200+i*280,jewish:13800+i*220}))
    },
    regional_stats: []
  };
}

function mockGapData() {
  return {
    gap_metrics: [
      { metric: 'التمويل (شيكل/طالب)', bedouin: 8600, jewish: 14900, gap: 6300, gap_percent: 42.3 },
      { metric: 'معدل البجروت (%)', bedouin: 41.2, jewish: 76.8, gap: 35.6, gap_percent: 46.4 },
      { metric: 'معدل التسرب (%)', bedouin: 17.8, jewish: 6.2, gap: 11.6, gap_percent: 65.2 },
      { metric: 'البنية التحتية', bedouin: 58, jewish: 92, gap: 34, gap_percent: 37 },
      { metric: 'الموارد الرقمية', bedouin: 42, jewish: 88, gap: 46, gap_percent: 52.3 }
    ],
    high_risk_schools: mockSchoolsData().filter(s => s.sector === 'بدوي').sort((a,b) => b.dropout_rate - a.dropout_rate).slice(0,3),
    summary_insight: 'تعاني مدارس القطاع البدوي في النقب من فجوة تعليمية حادة. الفجوة في التمويل تتجاوز ₪6,300 لكل طالب سنوياً، مما يؤدي لمعدلات تسرب أعلى بـ 3 أضعاف ومعدلات بجروت أقل بـ 35 نقطة مئوية.'
  };
}

function mockPrediction(input) {
  const isBedouin = input.sector === 'بدوي';
  const dropout = Math.max(5, 25 - input.funding_per_student * 0.0008 + input.avg_class_size * 0.3 - input.teacher_quality_score * 0.15 + (isBedouin ? 8 : 0) + input.poverty_index * 15);
  const bagrut = Math.min(90, Math.max(20, 20 + input.funding_per_student * 0.002 - input.avg_class_size * 0.8 + input.teacher_quality_score * 0.4 - (isBedouin ? 18 : 0)));
  const risk = dropout > 20 ? 'عالي' : dropout > 10 ? 'متوسط' : 'منخفض';
  const colors = { 'عالي': '#ef4444', 'متوسط': '#f59e0b', 'منخفض': '#22c55e' };
  return {
    dropout_analysis: {
      predicted_dropout_rate: Math.round(dropout * 10) / 10,
      risk_level: risk, risk_color: colors[risk],
      recommendations: [
        { icon: '💰', action: 'زيادة التمويل بـ ₪2,000 / طالب', impact: 'تخفيض التسرب 4%', priority: 'عالية' },
        { icon: '👥', action: 'تخفيض حجم الصف إلى 25 طالباً', impact: 'تحسين الأداء 12%', priority: 'متوسطة' },
        { icon: '📚', action: 'برنامج تطوير مهني للمعلمين', impact: 'رفع الجودة 15%', priority: 'متوسطة' }
      ]
    },
    performance_analysis: {
      predicted_bagrut_rate: Math.round(bagrut * 10) / 10,
      current_bagrut_rate: input.bagrut_rate,
      improvement_potential: Math.round(Math.max(0, bagrut - input.bagrut_rate) * 10) / 10,
      performance_grade: bagrut >= 80 ? 'ممتاز' : bagrut >= 65 ? 'جيد جداً' : bagrut >= 50 ? 'جيد' : 'يحتاج تحسين'
    },
    quality_score: Math.round((input.infrastructure_score * 0.2 + input.digital_resources_score * 0.2 + input.teacher_quality_score * 0.3 + Math.min(input.funding_per_student / 200, 50) * 0.3) * 10) / 10,
    priority_actions: []
  };
}

function mockSchoolsData() {
  return [
    { id: 'S001', name: 'مدرسة النقب الأساسية', region: 'رهط', sector: 'بدوي', type: 'حكومية', level: 'ابتدائي', students_count: 420, teachers_count: 18, classes_count: 14, avg_class_size: 30, bagrut_rate: 0, dropout_rate: 18.3, funding_per_student: 8200, infrastructure_score: 55, digital_resources_score: 40, teacher_quality_score: 62, overall_score: 52 },
    { id: 'S002', name: 'مدرسة هرة الثانوية', region: 'هرة', sector: 'بدوي', type: 'حكومية', level: 'ثانوي', students_count: 680, teachers_count: 35, classes_count: 22, avg_class_size: 31, bagrut_rate: 38.2, dropout_rate: 22.1, funding_per_student: 9100, infrastructure_score: 60, digital_resources_score: 45, teacher_quality_score: 65, overall_score: 56 },
    { id: 'S003', name: 'مدرسة تل شبع المتوسطة', region: 'تل شبع', sector: 'بدوي', type: 'حكومية', level: 'متوسط', students_count: 510, teachers_count: 24, classes_count: 18, avg_class_size: 28, bagrut_rate: 0, dropout_rate: 15.6, funding_per_student: 8500, infrastructure_score: 58, digital_resources_score: 42, teacher_quality_score: 68, overall_score: 55 },
    { id: 'S004', name: 'مدرسة لقية الإعدادية', region: 'لقية', sector: 'بدوي', type: 'حكومية', level: 'متوسط', students_count: 390, teachers_count: 20, classes_count: 14, avg_class_size: 28, bagrut_rate: 0, dropout_rate: 12.8, funding_per_student: 8800, infrastructure_score: 65, digital_resources_score: 55, teacher_quality_score: 72, overall_score: 63 },
    { id: 'S005', name: 'مدرسة شقيب السلام', region: 'شقيب السلام', sector: 'بدوي', type: 'حكومية', level: 'ثانوي', students_count: 750, teachers_count: 40, classes_count: 25, avg_class_size: 30, bagrut_rate: 45.8, dropout_rate: 16.4, funding_per_student: 9500, infrastructure_score: 68, digital_resources_score: 58, teacher_quality_score: 74, overall_score: 67 },
    { id: 'S006', name: 'مدرسة عراد الوطنية', region: 'عراد', sector: 'مختلط', type: 'حكومية', level: 'ثانوي', students_count: 920, teachers_count: 52, classes_count: 30, avg_class_size: 31, bagrut_rate: 72.3, dropout_rate: 8.2, funding_per_student: 13200, infrastructure_score: 85, digital_resources_score: 80, teacher_quality_score: 88, overall_score: 84 },
    { id: 'S007', name: 'مدرسة بئر السبع الشاملة', region: 'بئر السبع', sector: 'يهودي', type: 'حكومية', level: 'ثانوي', students_count: 1100, teachers_count: 65, classes_count: 36, avg_class_size: 31, bagrut_rate: 79.5, dropout_rate: 5.8, funding_per_student: 15800, infrastructure_score: 92, digital_resources_score: 88, teacher_quality_score: 90, overall_score: 91 },
    { id: 'S008', name: 'مدرسة كسيفة الجديدة', region: 'كسيفة', sector: 'بدوي', type: 'حكومية', level: 'ابتدائي', students_count: 480, teachers_count: 22, classes_count: 16, avg_class_size: 30, bagrut_rate: 0, dropout_rate: 14.2, funding_per_student: 8100, infrastructure_score: 52, digital_resources_score: 38, teacher_quality_score: 60, overall_score: 50 },
    { id: 'S009', name: 'مدرسة عومر المتميزة', region: 'عومر', sector: 'يهودي', type: 'خاصة', level: 'ثانوي', students_count: 850, teachers_count: 55, classes_count: 28, avg_class_size: 30, bagrut_rate: 88.2, dropout_rate: 2.1, funding_per_student: 18500, infrastructure_score: 96, digital_resources_score: 94, teacher_quality_score: 95, overall_score: 95 },
    { id: 'S010', name: 'مدرسة أبو طلول', region: 'أبو طلول', sector: 'بدوي', type: 'حكومية', level: 'ابتدائي', students_count: 290, teachers_count: 12, classes_count: 10, avg_class_size: 29, bagrut_rate: 0, dropout_rate: 21.5, funding_per_student: 7800, infrastructure_score: 44, digital_resources_score: 28, teacher_quality_score: 55, overall_score: 42 }
  ];
}

function mockRecommendations() {
  const schools = mockSchoolsData();
  return { recommended_schools: schools.sort((a,b) => b.overall_score - a.overall_score).slice(0,5) };
}

// =============================================
// INIT
// =============================================
loadDashboard();
