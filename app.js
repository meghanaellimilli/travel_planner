'use strict';

// ─── STATE ────────────────────────────────────────────────────────────────────
const EMOJIS = ['🗼','🏖️','🏔️','🗽','🏯','🌴','🎡','🕌','⛩️','🌊','🏛️','🌅','🏜️','🧊','🌋'];
let selectedEmoji = EMOJIS[0];
let selectedId    = null;

let destinations = [
  {
    id: uid(), name: 'Paris', country: 'France',
    startDate: '2025-07-10', endDate: '2025-07-17', emoji: '🗼',
    schedule: [
      { id: uid(), time: '09:00', activity: 'Eiffel Tower visit',      notes: 'Book tickets in advance' },
      { id: uid(), time: '13:00', activity: 'Lunch at Café de Flore',  notes: 'Try the croque monsieur' },
      { id: uid(), time: '15:00', activity: 'Louvre Museum',           notes: 'Allow 3–4 hours' },
    ],
    budget: [
      { id: uid(), category: 'Flights',    planned: 600, spent: 580 },
      { id: uid(), category: 'Hotel',      planned: 900, spent: 850 },
      { id: uid(), category: 'Food',       planned: 300, spent: 120 },
      { id: uid(), category: 'Activities', planned: 150, spent:  60 },
    ],
  },
  {
    id: uid(), name: 'Bali', country: 'Indonesia',
    startDate: '2025-09-05', endDate: '2025-09-15', emoji: '🌴',
    schedule: [
      { id: uid(), time: '07:00', activity: 'Sunrise at Mount Batur', notes: 'Guided hike – bring layers' },
      { id: uid(), time: '14:00', activity: 'Ubud Monkey Forest',     notes: 'Keep bags secure!' },
    ],
    budget: [
      { id: uid(), category: 'Flights',    planned: 800, spent: 780 },
      { id: uid(), category: 'Hotel',      planned: 600, spent:   0 },
      { id: uid(), category: 'Food',       planned: 200, spent:   0 },
      { id: uid(), category: 'Activities', planned: 250, spent:   0 },
    ],
  },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function uid() { return Math.random().toString(36).slice(2, 9); }

function fmt(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function days(a, b) {
  if (!a || !b) return 0;
  return Math.max(0, Math.round((new Date(b) - new Date(a)) / 86400000));
}

function sumPlanned(dest) { return dest.budget.reduce((s, b) => s + b.planned, 0); }
function sumSpent(dest)   { return dest.budget.reduce((s, b) => s + b.spent,   0); }

function pct(spent, planned) {
  return planned > 0 ? Math.min(100, Math.round(spent / planned * 100)) : 0;
}

function barColor(p) {
  return p > 90 ? 'var(--red)' : p > 70 ? 'var(--yellow)' : 'var(--green)';
}

function badgeClass(over, near) {
  return over ? 'badge-red' : near ? 'badge-yellow' : 'badge-green';
}

function escape(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  buildEmojiPicker();
  selectedId = destinations[0]?.id ?? null;
  render();
});

// ─── RENDER (full) ────────────────────────────────────────────────────────────
function render() {
  renderSidebar();
  renderTripView();
  renderBudgetOverview();
  updateSummary();
}

function renderSidebar() {
  const list = document.getElementById('destinationList');
  list.innerHTML = destinations.map(d => `
    <div class="dest-item ${d.id === selectedId ? 'active' : ''}"
         onclick="selectDest('${d.id}')">
      <span class="dest-emoji">${d.emoji}</span>
      <div class="dest-info">
        <div class="dest-name">${escape(d.name)}</div>
        <div class="dest-country">${escape(d.country || 'Unknown')}</div>
      </div>
      <button class="dest-remove" onclick="removeDest(event,'${d.id}')">×</button>
    </div>
  `).join('');
}

function renderTripView() {
  const view       = document.getElementById('tripView');
  const emptyState = document.getElementById('emptyState');

  if (!destinations.length) {
    view.innerHTML = '';
    emptyState.style.display = 'flex';
    return;
  }
  emptyState.style.display = 'none';

  const d = destinations.find(x => x.id === selectedId) || destinations[0];
  if (!d) { view.innerHTML = ''; return; }

  const tp = sumPlanned(d), ts = sumSpent(d);
  const p  = pct(ts, tp);
  const remaining = tp - ts;

  view.innerHTML = `
    <div class="trip-view">
      <!-- HERO -->
      <div class="trip-hero">
        <div class="trip-hero-left">
          <div class="trip-emoji-big">${d.emoji}</div>
          <div>
            <h1 class="trip-title">${escape(d.name)}</h1>
            <div class="trip-meta">
              ${d.country ? `<span class="chip">${escape(d.country)}</span>` : ''}
              ${d.startDate ? `<span class="chip">📅 ${fmt(d.startDate)} – ${fmt(d.endDate)}</span>` : ''}
              ${days(d.startDate, d.endDate) > 0 ? `<span class="chip chip-blue">${days(d.startDate, d.endDate)} days</span>` : ''}
            </div>
          </div>
        </div>
        <div class="trip-budget-mini">
          <div class="budget-mini-row"><span>Budget</span><strong>$${tp.toLocaleString()}</strong></div>
          <div class="budget-mini-row">
            <span>Spent</span>
            <strong class="${p > 90 ? 'text-red' : 'text-green'}">$${ts.toLocaleString()}</strong>
          </div>
          <div class="mini-bar-track">
            <div class="mini-bar-fill" style="width:${p}%;background:${barColor(p)}"></div>
          </div>
          <div class="mini-bar-label">${p}% used</div>
        </div>
      </div>

      <div class="trip-columns">
        <!-- SCHEDULE CARD -->
        <div class="trip-card">
          <div class="card-header">
            <h3>📋 Schedule / Itinerary</h3>
            <button class="btn-sm" onclick="addScheduleItem('${d.id}')">+ Add</button>
          </div>
          ${d.schedule.length === 0
            ? '<div class="card-empty">No activities yet. Click + Add to plan your day!</div>'
            : `<div class="schedule-list">
                ${d.schedule.map(s => `
                  <div class="schedule-row" id="srow-${s.id}">
                    <input class="time-input" type="time" value="${escape(s.time)}"
                      onchange="updateSchedule('${d.id}','${s.id}','time',this.value)" />
                    <div class="schedule-fields">
                      <input class="activity-input" placeholder="Activity name" value="${escape(s.activity)}"
                        oninput="updateSchedule('${d.id}','${s.id}','activity',this.value)" />
                      <input class="notes-input" placeholder="Notes (optional)" value="${escape(s.notes)}"
                        oninput="updateSchedule('${d.id}','${s.id}','notes',this.value)" />
                    </div>
                    <button class="row-del" onclick="removeScheduleItem('${d.id}','${s.id}')">×</button>
                  </div>
                `).join('')}
              </div>`
          }
        </div>

        <!-- BUDGET CARD -->
        <div class="trip-card">
          <div class="card-header">
            <h3>💳 Trip Budget</h3>
            <button class="btn-sm" onclick="addBudgetItem('${d.id}')">+ Add</button>
          </div>
          ${d.budget.length === 0
            ? '<div class="card-empty">No budget items yet. Click + Add to start tracking!</div>'
            : `<div class="budget-table">
                <div class="budget-head">
                  <span>Category</span><span>Planned ($)</span>
                  <span>Spent ($)</span><span>Status</span><span></span>
                </div>
                ${d.budget.map(b => {
                  const over = b.spent > b.planned && b.planned > 0;
                  const near = !over && b.planned > 0 && b.spent / b.planned > 0.8;
                  return `
                  <div class="budget-row" id="brow-${b.id}">
                    <input class="cat-input" value="${escape(b.category)}"
                      oninput="updateBudget('${d.id}','${b.id}','category',this.value)" />
                    <input class="amt-input" type="number" min="0" value="${b.planned || ''}" placeholder="0"
                      oninput="updateBudget('${d.id}','${b.id}','planned',+this.value)" />
                    <input class="amt-input" type="number" min="0" value="${b.spent || ''}" placeholder="0"
                      oninput="updateBudget('${d.id}','${b.id}','spent',+this.value)" />
                    <span class="badge ${badgeClass(over, near)}">${over ? 'Over' : near ? 'Near' : 'OK'}</span>
                    <button class="row-del" onclick="removeBudgetItem('${d.id}','${b.id}')">×</button>
                  </div>`; }).join('')}
                <div class="budget-total">
                  <span>Total</span>
                  <span>$${tp.toLocaleString()}</span>
                  <span class="${ts > tp ? 'text-red' : 'text-green'}">$${ts.toLocaleString()}</span>
                  <span class="badge ${ts > tp ? 'badge-red' : 'badge-green'}">
                    ${ts > tp
                      ? `$${(ts - tp).toLocaleString()} over`
                      : `$${remaining.toLocaleString()} left`}
                  </span>
                  <span></span>
                </div>
              </div>`
          }
        </div>
      </div>
    </div>
  `;
}

function renderBudgetOverview() {
  const el = document.getElementById('budgetOverview');
  const allBudget = destinations.flatMap(d => d.budget.map(b => ({ ...b, dest: d.name, emoji: d.emoji })));
  const tp = allBudget.reduce((s, b) => s + b.planned, 0);
  const ts = allBudget.reduce((s, b) => s + b.spent,   0);
  const p  = pct(ts, tp);
  const remaining = tp - ts;

  // By category
  const byCat = {};
  allBudget.forEach(b => {
    if (!byCat[b.category]) byCat[b.category] = { planned: 0, spent: 0 };
    byCat[b.category].planned += b.planned;
    byCat[b.category].spent   += b.spent;
  });

  el.innerHTML = `
    <div class="budget-overview">
      <h1 class="page-title">💰 Budget Overview</h1>

      <div class="overview-cards">
        <div class="ov-card">
          <div class="ov-label">Total Planned</div>
          <div class="ov-val">$${tp.toLocaleString()}</div>
        </div>
        <div class="ov-card ov-card-spent">
          <div class="ov-label">Total Spent</div>
          <div class="ov-val">$${ts.toLocaleString()}</div>
        </div>
        <div class="ov-card ${remaining < 0 ? 'ov-card-over' : 'ov-card-ok'}">
          <div class="ov-label">${remaining < 0 ? 'Over Budget' : 'Remaining'}</div>
          <div class="ov-val">$${Math.abs(remaining).toLocaleString()}</div>
        </div>
        <div class="ov-card ov-card-pct">
          <div class="ov-label">Budget Used</div>
          <div class="ov-val">${p}%</div>
        </div>
      </div>

      <div class="ov-bar-track">
        <div class="ov-bar-fill" style="width:${p}%;background:${barColor(p)}"></div>
      </div>

      <div class="ov-section-title">By Trip</div>
      <div class="trip-budget-list">
        ${destinations.length === 0
          ? '<div class="card-empty" style="padding:20px">No trips added yet.</div>'
          : destinations.map(d => {
              const dtp = sumPlanned(d), dts = sumSpent(d);
              const dp  = pct(dts, dtp);
              return `
              <div class="trip-bud-row">
                <span class="tb-emoji">${d.emoji}</span>
                <div class="tb-info">
                  <div class="tb-name">${escape(d.name)}</div>
                  <div class="tb-bar-track">
                    <div class="tb-bar-fill" style="width:${dp}%;background:${dp > 90 ? 'var(--red)' : 'var(--primary)'}"></div>
                  </div>
                </div>
                <div class="tb-nums">
                  <span class="tb-spent">$${dts.toLocaleString()}</span>
                  <span class="tb-planned">/ $${dtp.toLocaleString()}</span>
                </div>
              </div>`;
            }).join('')
        }
      </div>

      <div class="ov-section-title">By Category</div>
      <div class="cat-budget-grid">
        ${Object.keys(byCat).length === 0
          ? '<p class="text-muted">Add budget items to see the category breakdown.</p>'
          : Object.entries(byCat).map(([cat, vals]) => {
              const cp = pct(vals.spent, vals.planned);
              return `
              <div class="cat-bud-card">
                <div class="cat-bud-header">
                  <span class="cat-name">${escape(cat)}</span>
                  <span class="badge ${cp > 90 ? 'badge-red' : cp > 70 ? 'badge-yellow' : 'badge-green'}">${cp}%</span>
                </div>
                <div class="cat-bud-bar-track">
                  <div class="cat-bud-bar-fill" style="width:${cp}%;background:${cp > 90 ? 'var(--red)' : cp > 70 ? 'var(--yellow)' : 'var(--primary)'}"></div>
                </div>
                <div class="cat-bud-nums">
                  <span>$${vals.spent.toLocaleString()} spent</span>
                  <span class="text-muted">of $${vals.planned.toLocaleString()}</span>
                </div>
              </div>`;
            }).join('')
        }
      </div>
    </div>
  `;
}

function updateSummary() {
  const tp = destinations.reduce((s, d) => s + sumPlanned(d), 0);
  const ts = destinations.reduce((s, d) => s + sumSpent(d),   0);
  document.getElementById('totalBudget').textContent = '$' + tp.toLocaleString();
  document.getElementById('totalSpent').textContent  = '$' + ts.toLocaleString();
}

// ─── TAB SWITCHING ────────────────────────────────────────────────────────────
function switchTab(tab, btn) {
  document.querySelectorAll('.tab-pane').forEach(p => {
    p.style.display = 'none';
    p.classList.remove('active');
  });
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  const pane = document.getElementById('tab-' + tab);
  pane.style.display = 'block';
  pane.classList.add('active');
  btn.classList.add('active');

  if (tab === 'budget') renderBudgetOverview();
}

// ─── DESTINATION ACTIONS ──────────────────────────────────────────────────────
function selectDest(id) {
  selectedId = id;
  render();
}

function removeDest(e, id) {
  e.stopPropagation();
  destinations = destinations.filter(d => d.id !== id);
  if (selectedId === id) selectedId = destinations[0]?.id ?? null;
  render();
}

function addDestination() {
  const name = document.getElementById('newName').value.trim();
  if (!name) return;

  const dest = {
    id: uid(),
    name,
    country:   document.getElementById('newCountry').value.trim(),
    startDate: document.getElementById('newStart').value,
    endDate:   document.getElementById('newEnd').value,
    emoji:     selectedEmoji,
    schedule:  [],
    budget:    ['Flights','Hotel','Food','Transport','Activities'].map(cat => ({
      id: uid(), category: cat, planned: 0, spent: 0,
    })),
  };

  destinations.push(dest);
  selectedId = dest.id;

  // Reset form
  document.getElementById('newName').value    = '';
  document.getElementById('newCountry').value = '';
  document.getElementById('newStart').value   = '';
  document.getElementById('newEnd').value     = '';

  closeModal();
  // Switch to trips tab if on budget
  const tripsPane = document.getElementById('tab-trips');
  if (!tripsPane.classList.contains('active')) {
    switchTab('trips', document.querySelector('[data-tab="trips"]'));
  }
  render();
}

// ─── SCHEDULE ACTIONS ─────────────────────────────────────────────────────────
function addScheduleItem(destId) {
  const d = destinations.find(x => x.id === destId);
  if (!d) return;
  d.schedule.push({ id: uid(), time: '10:00', activity: '', notes: '' });
  renderTripView();
}

function updateSchedule(destId, itemId, field, val) {
  const d = destinations.find(x => x.id === destId);
  if (!d) return;
  const s = d.schedule.find(x => x.id === itemId);
  if (s) s[field] = val;
}

function removeScheduleItem(destId, itemId) {
  const d = destinations.find(x => x.id === destId);
  if (!d) return;
  d.schedule = d.schedule.filter(s => s.id !== itemId);
  renderTripView();
}

// ─── BUDGET ACTIONS ───────────────────────────────────────────────────────────
function addBudgetItem(destId) {
  const d = destinations.find(x => x.id === destId);
  if (!d) return;
  d.budget.push({ id: uid(), category: 'Misc', planned: 0, spent: 0 });
  renderTripView();
  updateSummary();
}

function updateBudget(destId, itemId, field, val) {
  const d = destinations.find(x => x.id === destId);
  if (!d) return;
  const b = d.budget.find(x => x.id === itemId);
  if (!b) return;
  b[field] = val;
  // Live-update the badge + totals without a full re-render to keep input focus
  refreshBudgetRow(b, destId);
  updateSummary();
}

function refreshBudgetRow(b, destId) {
  const row = document.getElementById('brow-' + b.id);
  if (!row) return;
  const over = b.spent > b.planned && b.planned > 0;
  const near = !over && b.planned > 0 && b.spent / b.planned > 0.8;
  const badge = row.querySelector('.badge');
  if (badge) {
    badge.className = 'badge ' + badgeClass(over, near);
    badge.textContent = over ? 'Over' : near ? 'Near' : 'OK';
  }
  // Refresh totals row
  const d = destinations.find(x => x.id === destId);
  if (!d) return;
  const tp = sumPlanned(d), ts = sumSpent(d);
  const totalRow = row.closest('.budget-table')?.querySelector('.budget-total');
  if (totalRow) {
    const cells = totalRow.children;
    cells[1].textContent = '$' + tp.toLocaleString();
    cells[2].textContent = '$' + ts.toLocaleString();
    cells[2].className   = ts > tp ? 'text-red' : 'text-green';
    cells[3].className   = 'badge ' + (ts > tp ? 'badge-red' : 'badge-green');
    cells[3].textContent = ts > tp
      ? `$${(ts - tp).toLocaleString()} over`
      : `$${(tp - ts).toLocaleString()} left`;
  }
  // Hero mini-bar
  const p = pct(ts, tp);
  const fill = document.querySelector('.mini-bar-fill');
  if (fill) { fill.style.width = p + '%'; fill.style.background = barColor(p); }
  const lbl = document.querySelector('.mini-bar-label');
  if (lbl) lbl.textContent = p + '% used';
  const heroSpent = document.querySelector('.budget-mini-row strong:last-of-type') ||
                    document.querySelectorAll('.budget-mini-row strong')[1];
  if (heroSpent) {
    heroSpent.textContent = '$' + ts.toLocaleString();
    heroSpent.className   = p > 90 ? 'text-red' : 'text-green';
  }
}

function removeBudgetItem(destId, itemId) {
  const d = destinations.find(x => x.id === destId);
  if (!d) return;
  d.budget = d.budget.filter(b => b.id !== itemId);
  renderTripView();
  updateSummary();
}

// ─── MODAL ────────────────────────────────────────────────────────────────────
function openModal() {
  document.getElementById('modalOverlay').classList.add('open');
}
function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
}
function closeModalOutside(e) {
  if (e.target === document.getElementById('modalOverlay')) closeModal();
}

// ─── EMOJI PICKER ─────────────────────────────────────────────────────────────
function buildEmojiPicker() {
  const el = document.getElementById('emojiPicker');
  el.innerHTML = EMOJIS.map(em => `
    <button type="button" class="emoji-opt${em === selectedEmoji ? ' selected' : ''}"
      onclick="pickEmoji(this,'${em}')">${em}</button>
  `).join('');
}

function pickEmoji(btn, emoji) {
  document.querySelectorAll('.emoji-opt').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  selectedEmoji = emoji;
}
