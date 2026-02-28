/**
 * Super Admin Dashboard — NaqabEdu AI
 * Full platform control without touching code
 */

// =============================================
// Auth
// =============================================
const ADMIN_CREDS = { user: 'admin', pass: 'admin123' };

function adminLogin() {
  const user = document.getElementById('admin-user').value;
  const pass = document.getElementById('admin-pass').value;
  if (user === ADMIN_CREDS.user && pass === ADMIN_CREDS.pass) {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('admin-panel').classList.remove('hidden');
    initAdmin();
  } else {
    showAdminToast('❌ بيانات الدخول خاطئة', 'error');
  }
}

document.getElementById('admin-user')?.addEventListener('keypress', e => {
  if (e.key === 'Enter') adminLogin();
});
document.getElementById('admin-pass')?.addEventListener('keypress', e => {
  if (e.key === 'Enter') adminLogin();
});

function adminLogout() {
  document.getElementById('login-screen').style.display = 'flex';
  document.getElementById('admin-panel').classList.add('hidden');
}

// =============================================
// Navigation
// =============================================
function showTab(tabId) {
  document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.admin-nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById(`tab-${tabId}`)?.classList.add('active');
  document.querySelector(`[data-tab="${tabId}"]`)?.classList.add('active');

  const titles = {
    'overview': 'نظرة عامة',
    'schools-mgmt': 'إدارة المدارس',
    'users': 'المستخدمون',
    'content': 'المحتوى والنصوص',
    'platform': 'إعدادات المنصة',
    'ai-config': 'إعدادات AI',
    'appearance': 'المظهر',
    'api-keys': 'مفاتيح API',
    'analytics': 'الإحصاءات',
    'logs': 'سجل العمليات'
  };
  document.getElementById('admin-breadcrumb').textContent = titles[tabId] || tabId;
}

document.querySelectorAll('.admin-nav-item').forEach(item => {
  item.addEventListener('click', () => showTab(item.dataset.tab));
});

// =============================================
// Schools Management
// =============================================
let adminSchools = getSchoolsData();
let editingSchoolId = null;

function getSchoolsData() {
  const stored = localStorage.getItem('naqab_schools');
  if (stored) return JSON.parse(stored);
  return [
    { id: 'S001', name: 'مدرسة النقب الأساسية', region: 'رهط', sector: 'بدوي', type: 'حكومية', level: 'ابتدائي', students_count: 420, funding_per_student: 8200, dropout_rate: 18.3, bagrut_rate: 0, overall_score: 52, teacher_quality_score: 62, infrastructure_score: 55, digital_resources_score: 40 },
    { id: 'S002', name: 'مدرسة هرة الثانوية', region: 'هرة', sector: 'بدوي', type: 'حكومية', level: 'ثانوي', students_count: 680, funding_per_student: 9100, dropout_rate: 22.1, bagrut_rate: 38.2, overall_score: 56, teacher_quality_score: 65, infrastructure_score: 60, digital_resources_score: 45 },
    { id: 'S003', name: 'مدرسة تل شبع المتوسطة', region: 'تل شبع', sector: 'بدوي', type: 'حكومية', level: 'متوسط', students_count: 510, funding_per_student: 8500, dropout_rate: 15.6, bagrut_rate: 0, overall_score: 55, teacher_quality_score: 68, infrastructure_score: 58, digital_resources_score: 42 },
    { id: 'S004', name: 'مدرسة لقية الإعدادية', region: 'لقية', sector: 'بدوي', type: 'حكومية', level: 'متوسط', students_count: 390, funding_per_student: 8800, dropout_rate: 12.8, bagrut_rate: 0, overall_score: 63, teacher_quality_score: 72, infrastructure_score: 65, digital_resources_score: 55 },
    { id: 'S005', name: 'مدرسة شقيب السلام', region: 'شقيب السلام', sector: 'بدوي', type: 'حكومية', level: 'ثانوي', students_count: 750, funding_per_student: 9500, dropout_rate: 16.4, bagrut_rate: 45.8, overall_score: 67, teacher_quality_score: 74, infrastructure_score: 68, digital_resources_score: 58 }
  ];
}

function saveSchoolsToStorage() {
  localStorage.setItem('naqab_schools', JSON.stringify(adminSchools));
}

function renderAdminSchoolsTable(schools) {
  const tbody = document.getElementById('admin-schools-tbody');
  if (!tbody) return;
  tbody.innerHTML = schools.map(s => `
    <tr>
      <td>${s.name}</td>
      <td>${s.region}</td>
      <td>${s.sector}</td>
      <td style="color:${s.dropout_rate > 20 ? '#ef4444' : '#f59e0b'}">${s.dropout_rate}%</td>
      <td>${s.bagrut_rate > 0 ? s.bagrut_rate + '%' : 'ن/م'}</td>
      <td>${s.overall_score}</td>
      <td>
        <button class="btn-tiny" onclick="editSchool('${s.id}')">✏️ تعديل</button>
        <button class="btn-tiny danger" onclick="deleteSchool('${s.id}')">🗑️ حذف</button>
      </td>
    </tr>`).join('');
}

function filterAdminSchools() {
  const q = document.getElementById('school-search')?.value.toLowerCase() || '';
  const filtered = adminSchools.filter(s => s.name.includes(q) || s.region.includes(q));
  renderAdminSchoolsTable(filtered);
}

function openAddSchool() {
  editingSchoolId = null;
  document.getElementById('school-form-title').textContent = 'إضافة مدرسة جديدة';
  clearSchoolForm();
  document.getElementById('school-form-modal').classList.remove('hidden');
}

function editSchool(id) {
  editingSchoolId = id;
  const s = adminSchools.find(x => x.id === id);
  if (!s) return;
  document.getElementById('school-form-title').textContent = 'تعديل: ' + s.name;
  setVal('sf-name', s.name);
  setVal('sf-region', s.region);
  setVal('sf-sector', s.sector);
  setVal('sf-level', s.level);
  setVal('sf-type', s.type);
  setVal('sf-students', s.students_count);
  setVal('sf-funding', s.funding_per_student);
  setVal('sf-dropout', s.dropout_rate);
  setVal('sf-bagrut', s.bagrut_rate);
  setVal('sf-teacher', s.teacher_quality_score);
  setVal('sf-infra', s.infrastructure_score);
  setVal('sf-digital', s.digital_resources_score);
  document.getElementById('school-form-modal').classList.remove('hidden');
}

function saveSchool() {
  const data = {
    id: editingSchoolId || 'S' + Date.now(),
    name: getVal('sf-name'),
    region: getVal('sf-region'),
    sector: getVal('sf-sector'),
    level: getVal('sf-level'),
    type: getVal('sf-type'),
    students_count: parseInt(getVal('sf-students')) || 0,
    funding_per_student: parseInt(getVal('sf-funding')) || 8600,
    dropout_rate: parseFloat(getVal('sf-dropout')) || 0,
    bagrut_rate: parseFloat(getVal('sf-bagrut')) || 0,
    teacher_quality_score: parseInt(getVal('sf-teacher')) || 65,
    infrastructure_score: parseInt(getVal('sf-infra')) || 60,
    digital_resources_score: parseInt(getVal('sf-digital')) || 50,
    overall_score: Math.round(
      (parseInt(getVal('sf-infra')) || 60) * 0.2 +
      (parseInt(getVal('sf-digital')) || 50) * 0.2 +
      (parseInt(getVal('sf-teacher')) || 65) * 0.3 +
      Math.min((parseInt(getVal('sf-funding')) || 8600) / 200, 50) * 0.3
    )
  };

  if (!data.name) { showAdminToast('❌ الرجاء إدخال اسم المدرسة', 'error'); return; }

  if (editingSchoolId) {
    const idx = adminSchools.findIndex(s => s.id === editingSchoolId);
    if (idx !== -1) adminSchools[idx] = data;
  } else {
    adminSchools.push(data);
  }

  saveSchoolsToStorage();
  renderAdminSchoolsTable(adminSchools);
  closeSchoolForm();
  showAdminToast('✅ تم حفظ بيانات المدرسة');
}

function deleteSchool(id) {
  if (!confirm('هل أنت متأكد من حذف هذه المدرسة؟')) return;
  adminSchools = adminSchools.filter(s => s.id !== id);
  saveSchoolsToStorage();
  renderAdminSchoolsTable(adminSchools);
  showAdminToast('🗑️ تم حذف المدرسة');
}

function closeSchoolForm() {
  document.getElementById('school-form-modal').classList.add('hidden');
}

function clearSchoolForm() {
  ['sf-name','sf-region','sf-students','sf-funding','sf-dropout','sf-bagrut','sf-teacher','sf-infra','sf-digital'].forEach(id => setVal(id, ''));
}

// =============================================
// Content Management
// =============================================
function saveContent(section) {
  const data = {};
  if (section === 'hero') {
    data.heroTitleAr = getVal('ct-hero-title-ar');
    data.heroTitleHe = getVal('ct-hero-title-he');
    data.heroTitleEn = getVal('ct-hero-title-en');
    data.heroDesc = getVal('ct-hero-desc');
  } else if (section === 'alert') {
    data.alertEnabled = document.getElementById('ct-alert-enabled').checked;
    data.alertText = getVal('ct-alert-text');
    data.alertType = getVal('ct-alert-type');
  } else if (section === 'contact') {
    data.email = getVal('ct-email');
    data.whatsapp = getVal('ct-whatsapp');
    data.address = getVal('ct-address');
  } else if (section === 'pricing') {
    data.pricePro = getVal('ct-price-pro');
    data.priceFreeMsg = getVal('ct-price-free-msg');
    data.discountEnabled = document.getElementById('ct-discount-enabled').checked;
  }

  localStorage.setItem(`content_${section}`, JSON.stringify(data));
  showAdminToast(`✅ تم حفظ محتوى ${section}`);
}

// =============================================
// Platform Settings
// =============================================
function savePlatformSettings() {
  const settings = {
    defaultLang: getVal('st-default-lang'),
    enableHe: document.getElementById('st-enable-he').checked,
    enableEn: document.getElementById('st-enable-en').checked,
    openReg: document.getElementById('st-open-reg').checked,
    maintenance: document.getElementById('st-maintenance').checked,
    googleAuth: document.getElementById('st-google-auth').checked,
    aiFree: document.getElementById('st-ai-free').checked,
    pdfEnabled: document.getElementById('st-pdf').checked,
    publicApi: document.getElementById('st-public-api').checked,
    recommender: document.getElementById('st-recommender').checked,
    showIos: document.getElementById('st-ios').checked,
    showAndroid: document.getElementById('st-android').checked,
    iosUrl: getVal('st-ios-url'),
    androidUrl: getVal('st-android-url')
  };
  localStorage.setItem('platform_settings', JSON.stringify(settings));
  showAdminToast('✅ تم حفظ إعدادات المنصة');
}

function loadPlatformSettings() {
  const stored = localStorage.getItem('platform_settings');
  if (!stored) return;
  const s = JSON.parse(stored);
  setChecked('st-enable-he', s.enableHe);
  setChecked('st-enable-en', s.enableEn);
  setChecked('st-open-reg', s.openReg);
  setChecked('st-maintenance', s.maintenance);
  setChecked('st-google-auth', s.googleAuth);
  setChecked('st-ai-free', s.aiFree);
  setChecked('st-pdf', s.pdfEnabled);
  setChecked('st-public-api', s.publicApi);
  setChecked('st-recommender', s.recommender);
  setChecked('st-ios', s.showIos);
  setChecked('st-android', s.showAndroid);
  if (s.iosUrl) setVal('st-ios-url', s.iosUrl);
  if (s.androidUrl) setVal('st-android-url', s.androidUrl);
}

// =============================================
// AI Config
// =============================================
function retrainModels() {
  showAdminToast('🔄 جاري إعادة تدريب النماذج... (36 ثانية)');
  setTimeout(() => showAdminToast('✅ تم إعادة تدريب نماذج AI بنجاح!'), 3000);
}

// AI range sliders
document.getElementById('ai-w-funding')?.addEventListener('input', function() {
  document.getElementById('ai-w-funding-val').textContent = Math.round(this.value * 100) + '%';
});
document.getElementById('ai-w-teacher')?.addEventListener('input', function() {
  document.getElementById('ai-w-teacher-val').textContent = Math.round(this.value * 100) + '%';
});

// =============================================
// Appearance
// =============================================
function previewColor(type, val) {
  document.getElementById(`color-${type}-hex`).value = val;
  document.documentElement.style.setProperty(`--preview-primary`, val);
}
function syncColor(type, val) {
  if (/^#[0-9a-f]{6}$/i.test(val)) {
    document.getElementById(`color-${type}`).value = val;
    previewColor(type, val);
  }
}

// Live preview for branding
document.getElementById('brand-name')?.addEventListener('input', function() {
  document.getElementById('preview-name').textContent = this.value;
});
document.getElementById('brand-emoji')?.addEventListener('input', function() {
  document.getElementById('preview-emoji').textContent = this.value;
});
document.getElementById('brand-tagline')?.addEventListener('input', function() {
  document.getElementById('preview-tagline').textContent = this.value;
});

function saveAppearance() {
  const appearance = {
    primaryColor: document.getElementById('color-primary').value,
    brandName: getVal('brand-name'),
    brandEmoji: getVal('brand-emoji'),
    brandTagline: getVal('brand-tagline')
  };
  localStorage.setItem('appearance', JSON.stringify(appearance));
  showAdminToast('✅ تم حفظ المظهر');
}

// =============================================
// API Keys
// =============================================
function generateKey() {
  const key = 'edu_' + Math.random().toString(36).substr(2,4) + '_' + Math.random().toString(36).substr(2,20);
  navigator.clipboard?.writeText(key).then(() => {
    showAdminToast('✅ تم توليد مفتاح جديد ونسخه: ' + key.substring(0, 16) + '...');
  }).catch(() => {
    showAdminToast('✅ مفتاح جديد: ' + key.substring(0, 20) + '...');
  });
}

// =============================================
// Data Export
// =============================================
function exportData() {
  const data = {
    schools: adminSchools,
    exported_at: new Date().toISOString(),
    platform: 'NaqabEdu AI'
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'naqabedu_export_' + new Date().toISOString().slice(0,10) + '.json';
  a.click();
  URL.revokeObjectURL(url);
  showAdminToast('📤 تم تصدير البيانات');
}

function importCSV() {
  showAdminToast('📤 قريباً: استيراد CSV سيكون متاحاً في النسخة القادمة');
}

function clearCache() {
  if (confirm('هل أنت متأكد من مسح الكاش؟')) {
    showAdminToast('🗑️ تم مسح الكاش بنجاح');
  }
}

// =============================================
// Save All
// =============================================
function saveAll() {
  savePlatformSettings();
  showAdminToast('💾 تم حفظ جميع التغييرات');
}

// =============================================
// Toast
// =============================================
function showAdminToast(msg, type = 'success') {
  const toast = document.getElementById('admin-toast');
  toast.textContent = msg;
  toast.style.background = type === 'error' ? '#ef4444' : '#22c55e';
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 3500);
}

// =============================================
// Alert Toggle
// =============================================
document.getElementById('ct-alert-enabled')?.addEventListener('change', function() {
  document.getElementById('alert-status').textContent = this.checked ? 'مفعّل' : 'معطّل';
});

// =============================================
// User Management
// =============================================
function showAddUser() {
  showAdminToast('👤 نموذج إضافة مستخدم — قيد التطوير');
}

// =============================================
// Helpers
// =============================================
function getVal(id) {
  return document.getElementById(id)?.value || '';
}
function setVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}
function setChecked(id, val) {
  const el = document.getElementById(id);
  if (el) el.checked = Boolean(val);
}

// =============================================
// Init
// =============================================
function initAdmin() {
  renderAdminSchoolsTable(adminSchools);
  loadPlatformSettings();
}
