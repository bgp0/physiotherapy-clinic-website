/* ============================================================
   MoveWell Physiotherapy — application logic
   Vanilla JavaScript, zero dependencies.
   State: in-memory catalogue + bookings in localStorage.
   ============================================================ */
'use strict';

/* ---------------- Data (fictional demo content) ---------------- */

const CATEGORIES = [
  { id: 'all',        label: 'All treatments' },
  { id: 'assessment', label: 'Assessment' },
  { id: 'manual',     label: 'Manual therapy' },
  { id: 'sports',     label: 'Sports rehab' },
  { id: 'neuro',      label: 'Neuro rehab' },
  { id: 'pain',       label: 'Pain relief' },
  { id: 'specialist', label: 'Specialist care' }
];

const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map(c => [c.id, c.label]));

/* icon: key into ICONS below */
const TREATMENTS = [
  { id: 'initial-assessment', name: 'Initial Assessment & Treatment Plan', category: 'assessment', duration: 60, price: 650, icon: 'clipboard',
    description: 'Full movement and strength assessment, clear explanation of findings, and a personalised treatment plan with your first home exercises.' },
  { id: 'follow-up', name: 'Follow-up Physiotherapy Session', category: 'assessment', duration: 45, price: 500, icon: 'refresh',
    description: 'Progress review, hands-on treatment and exercise progression for patients already on a MoveWell treatment plan.' },
  { id: 'manual-therapy', name: 'Manual Therapy & Joint Mobilisation', category: 'manual', duration: 45, price: 550, icon: 'hands',
    description: 'Skilled hands-on techniques to restore joint movement, ease stiffness and reduce pain in the spine, shoulders, hips and knees.' },
  { id: 'dry-needling', name: 'Dry Needling', category: 'pain', duration: 40, price: 600, icon: 'needle',
    description: 'Fine sterile needles release stubborn muscle trigger points that cause neck, shoulder, back and tension-headache pain.' },
  { id: 'sports-rehab', name: 'Sports Injury Rehabilitation', category: 'sports', duration: 60, price: 700, icon: 'bolt',
    description: 'Structured return-to-sport programmes for muscle strains, ligament sprains and overuse injuries, with strength testing at each stage.' },
  { id: 'acl-rehab', name: 'ACL & Knee Reconstruction Rehab', category: 'sports', duration: 60, price: 750, icon: 'knee',
    description: 'Criterion-based rehabilitation after ACL or meniscus surgery, from early swelling control to safe return to running and pivoting.' },
  { id: 'post-surgery', name: 'Post-Surgery Rehabilitation', category: 'specialist', duration: 60, price: 700, icon: 'shield',
    description: 'Guided recovery after joint replacement, spinal or fracture surgery, coordinated with your surgeon’s protocol and milestones.' },
  { id: 'stroke-rehab', name: 'Stroke & Neurological Rehabilitation', category: 'neuro', duration: 60, price: 800, icon: 'brain',
    description: 'Task-based therapy to rebuild walking, balance, arm function and confidence after stroke, Parkinson’s or multiple sclerosis.' },
  { id: 'balance-falls', name: 'Balance & Falls Prevention', category: 'neuro', duration: 45, price: 550, icon: 'balance',
    description: 'Balance testing and progressive strength and coordination training that measurably reduces fall risk for older adults.' },
  { id: 'shockwave', name: 'Shockwave Therapy', category: 'pain', duration: 30, price: 850, icon: 'wave',
    description: 'Acoustic wave treatment for persistent tendon pain — plantar fasciitis, tennis elbow, Achilles and shoulder tendinopathy.' },
  { id: 'electrotherapy', name: 'Electrotherapy & Ultrasound', category: 'pain', duration: 30, price: 400, icon: 'pulse',
    description: 'TENS, interferential and therapeutic ultrasound to settle acute pain and swelling in the early stage of an injury.' },
  { id: 'pilates-rehab', name: 'Clinical Pilates (1-to-1)', category: 'manual', duration: 50, price: 600, icon: 'core',
    description: 'Reformer and mat-based core and postural training supervised by a physiotherapist — ideal for recurring back pain.' },
  { id: 'paediatric', name: 'Paediatric Physiotherapy', category: 'specialist', duration: 45, price: 600, icon: 'child',
    description: 'Play-based therapy for developmental delay, torticollis, flat feet and childhood sports injuries, with parents involved throughout.' },
  { id: 'womens-health', name: 'Women’s Health Physiotherapy', category: 'specialist', duration: 50, price: 750, icon: 'flower',
    description: 'Confidential care for pelvic floor dysfunction, pregnancy-related back and pelvic pain, and postnatal recovery.' }
];

const SPECIALTIES = [
  { id: 'all', label: 'All specialties' },
  { id: 'orthopaedic', label: 'Orthopaedic & Spine' },
  { id: 'sports', label: 'Sports' },
  { id: 'neuro', label: 'Neurological' },
  { id: 'paediatric', label: 'Paediatric' },
  { id: 'womens', label: 'Women’s Health' }
];
const SPECIALTY_LABEL = Object.fromEntries(SPECIALTIES.map(s => [s.id, s.label]));

/* categories = treatment categories this therapist is qualified to deliver */
const THERAPISTS = [
  { id: 'salma-haddad',   name: 'Dr. Salma Haddad',   specialty: 'orthopaedic', title: 'Senior Physiotherapist — Spine', experience: 14, languages: 'Arabic · English', rating: 4.9, reviews: 412, categories: ['assessment', 'manual', 'pain'], color: '#0e7c6b' },
  { id: 'omar-farouk',    name: 'Omar Farouk',        specialty: 'sports',      title: 'Sports Rehabilitation Specialist', experience: 10, languages: 'Arabic · English', rating: 5.0, reviews: 358, categories: ['assessment', 'sports', 'pain', 'manual'], color: '#0a4f5c' },
  { id: 'nour-el-din',    name: 'Dr. Nour El-Din',    specialty: 'neuro',       title: 'Neurological Physiotherapist', experience: 12, languages: 'Arabic · English · French', rating: 4.9, reviews: 267, categories: ['assessment', 'neuro', 'specialist'], color: '#5b5bd6' },
  { id: 'karim-adel',     name: 'Karim Adel',         specialty: 'orthopaedic', title: 'Musculoskeletal Physiotherapist', experience: 8, languages: 'Arabic · English', rating: 4.8, reviews: 301, categories: ['assessment', 'manual', 'pain', 'sports'], color: '#c26d2d' },
  { id: 'mariem-samy',    name: 'Dr. Mariem Samy',    specialty: 'womens',      title: 'Women’s Health Physiotherapist', experience: 11, languages: 'Arabic · English', rating: 5.0, reviews: 289, categories: ['assessment', 'specialist', 'manual'], color: '#b84a7d' },
  { id: 'youssef-nagy',   name: 'Youssef Nagy',       specialty: 'sports',      title: 'Strength & Conditioning Physio', experience: 7, languages: 'Arabic · English', rating: 4.8, reviews: 196, categories: ['sports', 'manual', 'assessment'], color: '#2d7dc2' },
  { id: 'hana-mostafa',   name: 'Hana Mostafa',       specialty: 'paediatric',  title: 'Paediatric Physiotherapist', experience: 9, languages: 'Arabic · English', rating: 4.9, reviews: 174, categories: ['specialist', 'neuro', 'assessment'], color: '#7a9e2d' },
  { id: 'tarek-ibrahim',  name: 'Dr. Tarek Ibrahim',  specialty: 'neuro',       title: 'Geriatric & Balance Specialist', experience: 16, languages: 'Arabic · English · German', rating: 4.9, reviews: 233, categories: ['neuro', 'assessment', 'specialist', 'pain'], color: '#6b4fa1' }
];

const CONDITIONS = [
  { name: 'Back Pain', icon: 'spine', text: 'Disc problems, sciatica and recurring lower-back stiffness.', category: 'manual' },
  { name: 'Neck & Shoulder Pain', icon: 'neck', text: 'Desk-posture strain, frozen shoulder and tension headaches.', category: 'pain' },
  { name: 'Sports Injuries', icon: 'bolt', text: 'Sprains, strains and tendon pain — back to play, safely.', category: 'sports' },
  { name: 'Post-Surgery Rehab', icon: 'shield', text: 'Joint replacement, ACL and fracture recovery programmes.', category: 'specialist' },
  { name: 'Knee Pain', icon: 'knee', text: 'Arthritis, meniscus and patellofemoral pain management.', category: 'sports' },
  { name: 'Stroke Rehabilitation', icon: 'brain', text: 'Rebuilding walking, balance and arm function step by step.', category: 'neuro' },
  { name: 'Balance & Dizziness', icon: 'balance', text: 'Falls prevention and vestibular rehabilitation.', category: 'neuro' },
  { name: 'Pregnancy & Postnatal', icon: 'flower', text: 'Pelvic pain, core recovery and pelvic-floor training.', category: 'specialist' }
];

const FAQS = [
  { q: 'Do I need a doctor’s referral to book?',
    a: 'No referral is needed for most conditions — you can book an initial assessment directly. If you have recent scans, surgical notes or a referral letter, bring them along; they help us plan your treatment. If we find anything that needs medical investigation first, we will tell you and refer you appropriately.' },
  { q: 'What happens at my first session?',
    a: 'Your therapist will ask about your history, examine how you move, and test strength and joint mobility. You will leave with a clear explanation of what is going on, an honest estimate of how many sessions you may need, hands-on treatment where appropriate, and a short home exercise programme.' },
  { q: 'How many sessions will I need?',
    a: 'It depends on the condition. Simple muscle strains often settle in 3–5 sessions, while post-surgery and neurological rehabilitation run longer. Your therapist reviews progress every session, and package sessions never expire if you recover faster than expected.' },
  { q: 'What should I wear or bring?',
    a: 'Comfortable clothing that lets the therapist see and move the affected area — shorts for knee and hip problems, a vest top for shoulder treatment. Bring any imaging reports, your medication list, and comfortable trainers if gait or running will be assessed.' },
  { q: 'Can I cancel or reschedule?',
    a: 'Yes — cancellation is free up to 4 hours before your session, either from the “My bookings” list on this page or by phone. Late cancellations may be charged at 50% of the session fee, as that time is reserved exclusively for you.' },
  { q: 'Do you accept medical insurance?',
    a: 'We provide detailed invoices and medical reports that most Egyptian and international insurers accept for reimbursement. Direct billing is available with selected providers — call us before your visit and we will confirm your cover.' }
];

/* Simple inline SVG icon set (stroke style, currentColor) */
const ICONS = {
  clipboard: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4a3 3 0 0 1 6 0"/><path d="M9.5 12l2 2 3.5-4"/>',
  refresh:   '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 3v5h-5"/>',
  hands:     '<path d="M7 21v-7l-2.5-4.5c-.6-1.1.8-2.3 1.9-1.6L9 9.5V5a1.6 1.6 0 0 1 3.2 0v4"/><path d="M12.2 9V4.2a1.6 1.6 0 0 1 3.2 0V10"/><path d="M15.4 10V6a1.6 1.6 0 0 1 3.2 0v7c0 4.5-2.6 8-6.6 8"/>',
  needle:    '<path d="M18 3L8.5 12.5"/><circle cx="19" cy="5" r="2.4"/><path d="M8.5 12.5L4 21"/><path d="M13 16c2 0 3.5 1 4.5 3"/>',
  bolt:      '<path d="M13 2L4.5 13.5H11L9.5 22 19 10h-6.5L13 2z"/>',
  knee:      '<path d="M9 3v6a5 5 0 0 0 5 5h1a5 5 0 0 1 5 5v2"/><circle cx="9" cy="14" r="3.2"/><path d="M9 17.2V21"/>',
  shield:    '<path d="M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6l7-3z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  brain:     '<path d="M9 4a3.5 3.5 0 0 0-3.4 4.4A4 4 0 0 0 5 16a3.5 3.5 0 0 0 4 3.4V5.2A3.5 3.5 0 0 0 9 4z"/><path d="M15 4a3.5 3.5 0 0 1 3.4 4.4A4 4 0 0 1 19 16a3.5 3.5 0 0 1-4 3.4V5.2A3.5 3.5 0 0 1 15 4z"/>',
  balance:   '<circle cx="12" cy="5" r="2.2"/><path d="M12 8v5"/><path d="M4 10.5c2.7 1.6 5.3 2.4 8 2.4s5.3-.8 8-2.4"/><path d="M12 13l-3.5 8"/><path d="M12 13l3.5 8"/>',
  wave:      '<path d="M3 12c2.5-6 5-6 7.5 0s5 6 7.5 0 2-3.6 3-4.5"/>',
  pulse:     '<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>',
  core:      '<circle cx="12" cy="12" r="3.4"/><circle cx="12" cy="12" r="7.5" stroke-dasharray="3 4"/>',
  child:     '<circle cx="12" cy="6" r="3"/><path d="M12 9v5"/><path d="M6 11l6 1.5L18 11"/><path d="M12 14l-3.5 7"/><path d="M12 14l3.5 7"/>',
  flower:    '<circle cx="12" cy="12" r="2.6"/><path d="M12 3.5c1.8 2 1.8 4.4 0 6-1.8-1.6-1.8-4 0-6z"/><path d="M12 20.5c-1.8-2-1.8-4.4 0-6 1.8 1.6 1.8 4 0 6z"/><path d="M3.5 12c2-1.8 4.4-1.8 6 0-1.6 1.8-4 1.8-6 0z"/><path d="M20.5 12c-2 1.8-4.4 1.8-6 0 1.6-1.8 4-1.8 6 0z"/>',
  spine:     '<path d="M12 3v18"/><path d="M8.5 6h7M8 10h8M8.5 14h7M9 18h6"/>',
  neck:      '<circle cx="13" cy="5.5" r="3"/><path d="M12.5 8.5C11 12 9.5 14 6 15.5"/><path d="M12.5 10c2.8 1 4.8 3 5.5 6"/><path d="M6 15.5V21M18 16.5V21"/>'
};
function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="#0e7c6b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.pulse}</svg>`;
}

/* ---------------- Helpers ---------------- */
const $  = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
const egp = n => 'EGP ' + n.toLocaleString('en-EG');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const initials = name => name.replace(/^Dr\.\s*/, '').split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const treatmentById = id => TREATMENTS.find(t => t.id === id);
const therapistById = id => THERAPISTS.find(t => t.id === id);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(message, type = 'info') {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = message;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), 4200);
}

/* ---------------- Mobile nav ---------------- */
const navToggle = $('#navToggle'), mainNav = $('#mainNav');
navToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
});
mainNav.addEventListener('click', e => {
  if (e.target.tagName === 'A') { mainNav.classList.remove('open'); navToggle.setAttribute('aria-expanded', 'false'); }
});

/* ---------------- Animated stats ---------------- */
function animateStats() {
  /* Stats render at their final values immediately (also correct with JS
     disabled and in screenshots); no count-up that could show wrong numbers. */
  $$('.stat-num').forEach(el => {
    el.textContent = Number(el.dataset.count).toLocaleString('en-EG');
  });
}

/* ---------------- Conditions ---------------- */
function renderConditions() {
  $('#conditionsGrid').innerHTML = CONDITIONS.map(c => `
    <button type="button" class="condition-card" role="listitem" data-condition-category="${c.category}"
      aria-label="${esc(c.name)} — view related treatments">
      <span class="condition-icon">${icon(c.icon)}</span>
      <h3>${esc(c.name)}</h3>
      <p>${esc(c.text)}</p>
      <span class="condition-link">See treatments →</span>
    </button>`).join('');
  $$('#conditionsGrid .condition-card').forEach(card =>
    card.addEventListener('click', () => {
      setTreatmentCategory(card.dataset.conditionCategory);
      document.getElementById('treatments').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }));
}

/* ---------------- Treatments catalogue ---------------- */
let activeCategory = 'all';

function renderTreatmentChips() {
  $('#treatmentChips').innerHTML = CATEGORIES.map(c =>
    `<button type="button" class="chip" data-category="${c.id}" aria-pressed="${c.id === activeCategory}">${c.label}</button>`).join('');
  $$('#treatmentChips .chip').forEach(chip =>
    chip.addEventListener('click', () => setTreatmentCategory(chip.dataset.category)));
}
function setTreatmentCategory(id) {
  activeCategory = id;
  $$('#treatmentChips .chip').forEach(chip =>
    chip.setAttribute('aria-pressed', String(chip.dataset.category === id)));
  renderTreatments();
}
function renderTreatments() {
  const query = $('#treatmentSearch').value.trim().toLowerCase();
  const sort = $('#treatmentSort').value;
  let list = TREATMENTS.filter(t =>
    (activeCategory === 'all' || t.category === activeCategory) &&
    (!query || (t.name + ' ' + t.description + ' ' + CATEGORY_LABEL[t.category]).toLowerCase().includes(query)));
  const sorters = {
    'price-asc':  (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    'duration':   (a, b) => a.duration - b.duration,
    'name':       (a, b) => a.name.localeCompare(b.name)
  };
  if (sorters[sort]) list = [...list].sort(sorters[sort]);

  $('#treatmentsGrid').innerHTML = list.map(t => `
    <article class="treatment-card">
      <div class="treatment-top">
        <span class="treatment-icon">${icon(t.icon)}</span>
        <span class="badge">${CATEGORY_LABEL[t.category]}</span>
      </div>
      <h3>${esc(t.name)}</h3>
      <p>${esc(t.description)}</p>
      <div class="treatment-meta">
        <span class="duration">◷ ${t.duration} min</span>
        <span class="price">${egp(t.price)} <small>/ session</small></span>
      </div>
      <button type="button" class="btn btn-primary btn-small" data-book-treatment="${t.id}">Book this treatment</button>
    </article>`).join('');
  $('#treatmentsEmpty').hidden = list.length > 0;
  $('#treatmentCount').textContent =
    `Showing ${list.length} of ${TREATMENTS.length} treatments` +
    (activeCategory !== 'all' ? ` in ${CATEGORY_LABEL[activeCategory]}` : '') +
    (query ? ` matching “${query}”` : '') + '.';
}

/* ---------------- Therapist directory ---------------- */
let activeSpecialty = 'all';
function renderTherapistChips() {
  $('#therapistChips').innerHTML = SPECIALTIES.map(s =>
    `<button type="button" class="chip" data-specialty="${s.id}" aria-pressed="${s.id === activeSpecialty}">${s.label}</button>`).join('');
  $$('#therapistChips .chip').forEach(chip =>
    chip.addEventListener('click', () => {
      activeSpecialty = chip.dataset.specialty;
      $$('#therapistChips .chip').forEach(c =>
        c.setAttribute('aria-pressed', String(c.dataset.specialty === activeSpecialty)));
      renderTherapists();
    }));
}
function renderTherapists() {
  const list = THERAPISTS.filter(t => activeSpecialty === 'all' || t.specialty === activeSpecialty);
  $('#therapistsGrid').innerHTML = list.map(t => `
    <article class="therapist-card">
      <div class="avatar" style="background:${t.color}" aria-hidden="true">${initials(t.name)}</div>
      <h3>${esc(t.name)}</h3>
      <p class="therapist-role">${esc(t.title)}</p>
      <ul class="therapist-meta">
        <li class="rating">★ ${t.rating.toFixed(1)} <span>(${t.reviews} reviews)</span></li>
        <li>${t.experience} years of experience</li>
        <li>Speaks ${esc(t.languages)}</li>
        <li>Specialty: ${SPECIALTY_LABEL[t.specialty]}</li>
      </ul>
      <button type="button" class="btn btn-ghost btn-small" data-book-therapist="${t.id}">Book with ${esc(t.name.replace(/^Dr\.\s*/, '').split(' ')[0])}</button>
    </article>`).join('');
  $('#therapistsEmpty').hidden = list.length > 0;
  $('#therapistCount').textContent =
    `Showing ${list.length} of ${THERAPISTS.length} therapists` +
    (activeSpecialty !== 'all' ? ` in ${SPECIALTY_LABEL[activeSpecialty]}` : '') + '.';
}

/* ---------------- Package estimator ---------------- */
function discountRate(sessions) {
  if (sessions >= 15) return 0.20;
  if (sessions >= 10) return 0.15;
  if (sessions >= 5)  return 0.10;
  return 0;
}
function renderEstimate() {
  const treatment = treatmentById($('#estTreatment').value) || TREATMENTS[0];
  const sessions = Number($('#estSessions').value);
  const rate = discountRate(sessions);
  const subtotal = treatment.price * sessions;
  const discount = Math.round(subtotal * rate);
  const total = subtotal - discount;
  $('#estSessionsOut').textContent = sessions;
  $('#estPerSession').textContent = egp(treatment.price);
  $('#estSubtotal').textContent = egp(subtotal);
  $('#estDiscountLabel').textContent = rate ? `Package discount (${rate * 100}% off)` : 'Package discount';
  $('#estDiscount').textContent = discount ? '− ' + egp(discount) : egp(0);
  $('#estTotal').textContent = egp(total);
  $('#estEffective').textContent = egp(Math.round(total / sessions));
}

/* ---------------- Booking ---------------- */
const STORAGE_KEY = 'movewell_bookings_v1';
const SLOT_HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
let selectedSlot = null;

function loadBookings() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveBookings(bookings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}
function slotLabel(hour) {
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:00 ${suffix}`;
}
/* Deterministic pseudo-availability: same date+therapist always shows the same booked slots. */
function isSlotBooked(dateStr, therapistId, hour) {
  const seed = dateStr + '|' + therapistId + '|' + hour;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
  if (Math.abs(hash) % 4 === 0) return true;
  return loadBookings().some(b => b.date === dateStr && b.time === slotLabel(hour) &&
    (therapistId === 'any' || b.therapistId === therapistId));
}
function compatibleTherapists(treatment) {
  return THERAPISTS.filter(t => t.categories.includes(treatment.category));
}
function populateTherapistOptions(preferredId) {
  const treatment = treatmentById($('#bkTreatment').value) || TREATMENTS[0];
  const compatible = compatibleTherapists(treatment);
  const select = $('#bkTherapist');
  select.innerHTML = '<option value="any">Any available therapist</option>' +
    compatible.map(t => `<option value="${t.id}">${esc(t.name)} — ${esc(t.title)}</option>`).join('');
  if (preferredId && compatible.some(t => t.id === preferredId)) select.value = preferredId;
  $('#therapistHint').textContent =
    `${compatible.length} therapist${compatible.length === 1 ? '' : 's'} qualified for ${treatment.name}. ` +
    'Only compatible therapists are listed.';
}
function renderSlots() {
  const dateStr = $('#bkDate').value;
  const wrap = $('#slots');
  selectedSlot = null;
  if (!dateStr) {
    wrap.innerHTML = '';
    $('#slotsHint').textContent = 'Choose a date to see available times. Greyed-out times are already booked.';
    updateSummary();
    return;
  }
  const therapistId = $('#bkTherapist').value || 'any';
  const now = new Date();
  const isToday = dateStr === toDateInputValue(now);
  const isFriday = new Date(dateStr + 'T12:00:00').getDay() === 5;
  const hours = SLOT_HOURS.filter(h => !isFriday || h >= 14); // Friday opens 2 PM
  wrap.innerHTML = hours.map(h => {
    const label = slotLabel(h);
    const booked = isSlotBooked(dateStr, therapistId, h);
    const past = isToday && h <= now.getHours();
    const disabled = booked || past;
    const reason = past ? ' (past)' : booked ? ' (booked)' : '';
    return `<button type="button" class="slot" role="radio" aria-checked="false"
      data-slot="${label}" ${disabled ? 'disabled' : ''}
      aria-label="${label}${reason}">${label}</button>`;
  }).join('');
  $$('#slots .slot').forEach(btn => btn.addEventListener('click', () => {
    selectedSlot = btn.dataset.slot;
    $$('#slots .slot').forEach(b => b.setAttribute('aria-checked', String(b === btn)));
    $('#errSlot').hidden = true;
    updateSummary();
  }));
  const free = hours.filter(h => !isSlotBooked(dateStr, therapistId, h) && !(isToday && h <= now.getHours())).length;
  $('#slotsHint').textContent = free
    ? `${free} time${free === 1 ? '' : 's'} available on ${formatDate(dateStr)}${isFriday ? ' (Friday hours: 2–9 PM)' : ''}.`
    : `No times left on ${formatDate(dateStr)} — please try another day.`;
  updateSummary();
}
function toDateInputValue(d) {
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function formatDate(dateStr) {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-GB',
    { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}
function updateSummary() {
  const treatment = treatmentById($('#bkTreatment').value);
  const box = $('#bookingSummary');
  if (!treatment) { box.className = 'booking-summary'; box.innerHTML = ''; return; }
  const therapistId = $('#bkTherapist').value;
  const therapistName = therapistId === 'any' ? 'Any available therapist'
    : (therapistById(therapistId) || {}).name || 'Any available therapist';
  const when = $('#bkDate').value
    ? formatDate($('#bkDate').value) + (selectedSlot ? ` at ${selectedSlot}` : ' — pick a time')
    : 'Pick a date and time';
  box.className = 'booking-summary visible';
  box.innerHTML = `<strong>${esc(treatment.name)}</strong> (${treatment.duration} min · ${egp(treatment.price)})<br>
    with ${esc(therapistName)} · ${esc(when)}`;
}
function makeReference() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return 'MW-' + code;
}
function showError(input, errorEl, invalid) {
  errorEl.hidden = !invalid;
  if (input) input.setAttribute('aria-invalid', String(invalid));
  return !invalid;
}
function handleBookingSubmit(e) {
  e.preventDefault();
  const treatmentSel = $('#bkTreatment'), dateInput = $('#bkDate'),
        nameInput = $('#bkName'), phoneInput = $('#bkPhone');
  const today = toDateInputValue(new Date());
  const phone = phoneInput.value.replace(/[\s-]/g, '');
  const checks = [
    showError(treatmentSel, $('#errTreatment'), !treatmentSel.value),
    showError(dateInput, $('#errDate'), !dateInput.value || dateInput.value < today),
    showError(nameInput, $('#errName'), nameInput.value.trim().length < 3),
    showError(phoneInput, $('#errPhone'), !/^01[0125]\d{8}$/.test(phone)),
    showError(null, $('#errSlot'), !selectedSlot)
  ];
  if (checks.includes(false)) {
    toast('Please fix the highlighted fields and try again.', 'error');
    const firstInvalid = $('.booking-card [aria-invalid="true"]');
    if (firstInvalid) firstInvalid.focus();
    return;
  }
  const treatment = treatmentById(treatmentSel.value);
  const therapistId = $('#bkTherapist').value;
  const booking = {
    id: Date.now().toString(36),
    reference: makeReference(),
    treatmentId: treatment.id,
    treatmentName: treatment.name,
    therapistId,
    therapistName: therapistId === 'any' ? 'Any available therapist' : therapistById(therapistId).name,
    date: dateInput.value,
    time: selectedSlot,
    duration: treatment.duration,
    price: treatment.price,
    name: nameInput.value.trim(),
    phone,
    notes: $('#bkNotes').value.trim(),
    createdAt: new Date().toISOString()
  };
  const bookings = loadBookings();
  bookings.push(booking);
  saveBookings(bookings);
  renderMyBookings();
  openModal(booking);
  toast(`Booking ${booking.reference} confirmed. See you soon, ${booking.name.split(' ')[0]}!`, 'success');
  $('#bookingForm').reset();
  $('#bkTreatment').value = treatment.id;
  populateTherapistOptions();
  renderSlots();
}
function renderMyBookings() {
  const bookings = loadBookings().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const wrap = $('#myBookings');
  if (!bookings.length) {
    wrap.innerHTML = '<p class="no-bookings">No bookings yet on this device.<br>Your confirmed appointments will appear here.</p>';
    return;
  }
  wrap.innerHTML = bookings.map(b => `
    <article class="booking-item">
      <div>
        <h4>${esc(b.treatmentName)}</h4>
        <p>${esc(formatDate(b.date))} at ${esc(b.time)} · ${b.duration} min · ${egp(b.price)}</p>
        <p>with ${esc(b.therapistName)} · for ${esc(b.name)}</p>
        <p class="booking-ref">Ref: ${esc(b.reference)}</p>
      </div>
      <button type="button" class="cancel-btn" data-cancel="${b.id}"
        aria-label="Cancel booking ${esc(b.reference)}">Cancel</button>
    </article>`).join('');
  $$('#myBookings [data-cancel]').forEach(btn => btn.addEventListener('click', () => {
    const remaining = loadBookings().filter(b => b.id !== btn.dataset.cancel);
    saveBookings(remaining);
    renderMyBookings();
    renderSlots();
    toast('Booking cancelled. The time slot is available again.', 'info');
  }));
}

/* ---------------- Confirmation modal (keyboard-friendly) ---------------- */
let lastFocused = null;
function openModal(booking) {
  lastFocused = document.activeElement;
  $('#modalBody').innerHTML = `
    <dl class="confirm-details">
      <div><dt>Reference</dt><dd>${esc(booking.reference)}</dd></div>
      <div><dt>Treatment</dt><dd>${esc(booking.treatmentName)}</dd></div>
      <div><dt>Therapist</dt><dd>${esc(booking.therapistName)}</dd></div>
      <div><dt>When</dt><dd>${esc(formatDate(booking.date))}<br>${esc(booking.time)}</dd></div>
      <div><dt>Patient</dt><dd>${esc(booking.name)}</dd></div>
      <div><dt>Price</dt><dd>${egp(booking.price)} (${booking.duration} min)</dd></div>
    </dl>
    <p class="hint">A reminder would normally be sent to ${esc(booking.phone)}. In this demo, your booking is saved only in this browser — find it under “My bookings”.</p>`;
  $('#modalBackdrop').hidden = false;
  document.body.style.overflow = 'hidden';
  $('#modalOk').focus();
}
function closeModal() {
  $('#modalBackdrop').hidden = true;
  document.body.style.overflow = '';
  if (lastFocused) lastFocused.focus();
}
$('#modalOk').addEventListener('click', closeModal);
$('#modalClose').addEventListener('click', closeModal);
$('#modalBackdrop').addEventListener('click', e => { if (e.target === e.currentTarget) closeModal(); });
document.addEventListener('keydown', e => {
  if ($('#modalBackdrop').hidden) return;
  if (e.key === 'Escape') closeModal();
  if (e.key === 'Tab') { // simple focus trap
    const focusables = [$('#modalClose'), $('#modalOk')];
    const idx = focusables.indexOf(document.activeElement);
    e.preventDefault();
    const next = e.shiftKey
      ? focusables[(idx - 1 + focusables.length) % focusables.length]
      : focusables[(idx + 1) % focusables.length];
    next.focus();
  }
});

/* ---------------- FAQ accordion ---------------- */
function renderFaqs() {
  $('#faqList').innerHTML = FAQS.map((f, i) => `
    <div class="faq-item">
      <h3>
        <button type="button" class="faq-q" id="faqQ${i}" aria-expanded="false" aria-controls="faqA${i}">
          <span>${esc(f.q)}</span><span class="chev" aria-hidden="true">▾</span>
        </button>
      </h3>
      <div class="faq-a" id="faqA${i}" role="region" aria-labelledby="faqQ${i}" hidden>
        <p>${esc(f.a)}</p>
      </div>
    </div>`).join('');
  $$('.faq-q').forEach(btn => btn.addEventListener('click', () => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    const opening = btn.getAttribute('aria-expanded') !== 'true';
    $$('.faq-q').forEach(b => {
      b.setAttribute('aria-expanded', 'false');
      document.getElementById(b.getAttribute('aria-controls')).hidden = true;
    });
    btn.setAttribute('aria-expanded', String(opening));
    panel.hidden = !opening;
  }));
}

/* ---------------- Cross-links: "book this" buttons ---------------- */
function goToBooking({ treatmentId, therapistId } = {}) {
  if (treatmentId) $('#bkTreatment').value = treatmentId;
  populateTherapistOptions(therapistId);
  renderSlots();
  document.getElementById('booking').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  const treatment = treatmentById($('#bkTreatment').value);
  if (treatment) toast(`Booking form set to: ${treatment.name}. Now pick a date and time.`, 'info');
}
document.addEventListener('click', e => {
  const tBtn = e.target.closest('[data-book-treatment]');
  if (tBtn) { goToBooking({ treatmentId: tBtn.dataset.bookTreatment }); return; }
  const thBtn = e.target.closest('[data-book-therapist]');
  if (thBtn) {
    const therapist = therapistById(thBtn.dataset.bookTherapist);
    /* keep current treatment if therapist can deliver it, else pick their first category's first treatment */
    const current = treatmentById($('#bkTreatment').value);
    const treatmentId = current && therapist.categories.includes(current.category)
      ? current.id
      : (TREATMENTS.find(t => therapist.categories.includes(t.category)) || TREATMENTS[0]).id;
    goToBooking({ treatmentId, therapistId: therapist.id });
  }
});

/* ---------------- Init ---------------- */
function fillTreatmentSelects() {
  const options = TREATMENTS.map(t =>
    `<option value="${t.id}">${esc(t.name)} — ${egp(t.price)} · ${t.duration} min</option>`).join('');
  $('#bkTreatment').innerHTML = options;
  $('#estTreatment').innerHTML = options;
  $('#estTreatment').value = 'manual-therapy';
}
function init() {
  $('#year').textContent = new Date().getFullYear();
  fillTreatmentSelects();
  renderConditions();
  renderTreatmentChips();
  renderTreatments();
  renderTherapistChips();
  renderTherapists();
  renderEstimate();
  renderFaqs();
  populateTherapistOptions();
  renderMyBookings();

  const dateInput = $('#bkDate');
  dateInput.min = toDateInputValue(new Date());
  renderSlots();
  updateSummary();
  animateStats();

  $('#treatmentSearch').addEventListener('input', renderTreatments);
  $('#treatmentSort').addEventListener('change', renderTreatments);
  $('#estTreatment').addEventListener('change', renderEstimate);
  $('#estSessions').addEventListener('input', renderEstimate);
  $('#estBookBtn').addEventListener('click', () =>
    goToBooking({ treatmentId: $('#estTreatment').value }));
  $('#bkTreatment').addEventListener('change', () => { populateTherapistOptions(); renderSlots(); });
  $('#bkTherapist').addEventListener('change', renderSlots);
  $('#bkDate').addEventListener('change', renderSlots);
  $('#bookingForm').addEventListener('submit', handleBookingSubmit);
}
document.addEventListener('DOMContentLoaded', init);
