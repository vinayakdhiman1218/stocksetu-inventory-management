/* plans feature module — Free / Silver / Gold / Diamond */
const PLAN_ORDER = { free: 0, silver: 1, gold: 2, diamond: 3 };
const PLAN_LIMITS = {
  free:    { products: 25,  invoices: 30,   purchases: 20,   users: 1 },
  silver:  { products: 250, invoices: Infinity, purchases: Infinity, users: 2 },
  gold:    { products: Infinity, invoices: Infinity, purchases: Infinity, users: 5 },
  diamond: { products: Infinity, invoices: Infinity, purchases: Infinity, users: Infinity },
};

const PLAN_CATALOG = [
  {
    id: 'free', name: 'Free', badge: 'Starter',
    priceMonthly: 0,
    highlight: false,
    tagline: 'For small shops, at zero cost.',
    features: ['25 products', '30 invoices / month', '20 purchases / month', '1 user', 'Inventory basics', 'In-app reminders', 'StockSathi basic', 'Invoice with StockSetu branding'],
    matrix: { csv: false, reports: 'basic', stockSathi: 'basic', teamRoles: false, barcode: false, multiWarehouse: false, multiBranch: false, api: false, audit: false, branding: 'powered', syncDevices: false, removeAds: false, multiplePricing: false, bulkUpdate: false, creditLimit: false, fixedAssets: false, paymentReminders: false, combineOrders: false, accountingModule: false, whatsappConnect: false, balanceSheet: false, billwisePnL: false, partywisePnL: false, batchSerialReport: false, tcsTds: false, partyRates: false, multipleFirms: 0, profitOnInvoice: false, expensesITC: false, additionalFields: false, selfMessage: false, updateMessage: false, serviceReminders: false, customFields: false, ewayBills: 0, restoreDeleted: 0 },
  },
  {
    id: 'silver', name: 'Silver', badge: 'Retail',
    priceMonthly: 199,
    highlight: false,
    tagline: 'For a regular shop — unlimited billing.',
    features: ['250 products', 'Unlimited invoices', 'Unlimited purchases', '2 users', 'CSV export', 'Sales trend + stock health', 'Custom invoice footer', 'StockSathi full (Hindi + English)', 'Low-stock + due reminders', 'Sync data across devices', 'No ads on invoices', 'Multiple pricing for items', 'Bulk update items', 'Credit limit for parties', 'Automate payment reminders', 'Combine orders/challans', 'WhatsApp connect (basic)', 'TCS/TDS on invoices', 'Different rates per party', 'Check profit on invoices', 'Expenses with ITC', 'Additional fields for items', 'Send transaction message to self', 'Send message on update', 'Service reminders', 'Custom fields for items', '3 firms', '10 E-way bills/month', 'Restore 2 deleted transactions'],
    matrix: { csv: true, reports: 'full', stockSathi: 'full', teamRoles: false, barcode: false, multiWarehouse: false, multiBranch: false, api: false, audit: false, branding: 'custom', syncDevices: true, removeAds: true, multiplePricing: true, bulkUpdate: true, creditLimit: true, fixedAssets: false, paymentReminders: true, combineOrders: true, accountingModule: false, whatsappConnect: true, balanceSheet: false, billwisePnL: false, partywisePnL: false, batchSerialReport: false, tcsTds: true, partyRates: true, multipleFirms: 3, profitOnInvoice: true, expensesITC: true, additionalFields: true, selfMessage: true, updateMessage: true, serviceReminders: true, customFields: true, ewayBills: 10, restoreDeleted: 2 },
  },
  {
    id: 'gold', name: 'Gold', badge: 'Business', highlight: true,
    priceMonthly: 499,
    tagline: 'Growing business — team + advanced reports.',
    features: ['Unlimited products', 'Unlimited invoices', 'Unlimited purchases', '5 users', 'Team roles (Biller, Accountant, Stock Keeper, Viewer)', 'Advanced reports (profit, margin, forecast)', 'Barcode / QR labels', 'Multi-warehouse (2 warehouses)', 'WhatsApp reminders', 'Priority email support', 'No StockSetu branding', 'Everything in Silver', 'Fixed assets', 'Accounting module', 'Balance sheet', 'Billwise P&L reports', 'Partywise P&L report', 'Item batch & serial report', 'WhatsApp connect (full)', '5 firms', 'Unlimited E-way bills', 'Unlimited restore deleted'],
    matrix: { csv: true, reports: 'advanced', stockSathi: 'full', teamRoles: true, barcode: true, multiWarehouse: true, multiBranch: false, api: false, audit: false, branding: 'none', syncDevices: true, removeAds: true, multiplePricing: true, bulkUpdate: true, creditLimit: true, fixedAssets: true, paymentReminders: true, combineOrders: true, accountingModule: true, whatsappConnect: true, balanceSheet: true, billwisePnL: true, partywisePnL: true, batchSerialReport: true, tcsTds: true, partyRates: true, multipleFirms: 5, profitOnInvoice: true, expensesITC: true, additionalFields: true, selfMessage: true, updateMessage: true, serviceReminders: true, customFields: true, ewayBills: -1, restoreDeleted: -1 },
  },
  {
    id: 'diamond', name: 'Diamond', badge: 'Enterprise',
    priceMonthly: 999,
    highlight: false,
    tagline: 'Chain / multi-branch — everything unlimited.',
    features: ['Everything in Gold', 'Unlimited users', 'Multi-branch / multi-location', 'Custom roles & permissions', 'Audit log', 'Scheduled data export / backup', 'White-label invoice + custom domain', 'Dedicated support + onboarding', 'Unlimited firms', 'Priority support'],
    matrix: { csv: true, reports: 'advanced', stockSathi: 'full', teamRoles: true, barcode: true, multiWarehouse: true, multiBranch: true, api: true, audit: true, branding: 'whitelabel', syncDevices: true, removeAds: true, multiplePricing: true, bulkUpdate: true, creditLimit: true, fixedAssets: true, paymentReminders: true, combineOrders: true, accountingModule: true, whatsappConnect: true, balanceSheet: true, billwisePnL: true, partywisePnL: true, batchSerialReport: true, tcsTds: true, partyRates: true, multipleFirms: -1, profitOnInvoice: true, expensesITC: true, additionalFields: true, selfMessage: true, updateMessage: true, serviceReminders: true, customFields: true, ewayBills: -1, restoreDeleted: -1 },
  },
];

let planBilling = 'monthly';

function planStorageKey() { return `stocksetu-plan:${accountId()}`; }
function readPlan() {
  try {
    const v = JSON.parse(localStorage.getItem(planStorageKey()) || '{}');
    return { tier: v.tier || 'free', billing: v.billing || planBilling, status: v.status || 'active' };
  } catch { return { tier: 'free', billing: planBilling, status: 'active' }; }
}
function writePlan(value) {
  localStorage.setItem(planStorageKey(), JSON.stringify(value));
  localStorage.setItem('stocksetu-plan-billing', value.billing || planBilling);
}
function currentPlan() {
  const p = readPlan();
  return PLAN_CATALOG.find(x => x.id === p.tier) || PLAN_CATALOG[0];
}
function currentPlanId() { return readPlan().tier; }
function planLimit(key) { return PLAN_LIMITS[currentPlanId()]?.[key] ?? 0; }
function planPrice(plan, billing) { return plan.priceMonthly; }
function invoicesThisMonth() {
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth();
  return (state.sales || []).filter(s => {
    const d = new Date(`${s.date}T00:00:00`);
    return d.getFullYear() === y && d.getMonth() === m;
  }).length;
}
function planCanAddProduct() {
  const limit = planLimit('products');
  return (state.products || []).length < limit;
}
function planCanCreateInvoice() {
  const limit = planLimit('invoices');
  return invoicesThisMonth() < limit;
}
function planCanAddPurchase() {
  const limit = planLimit('purchases');
  const monthCount = (state.purchases || []).filter(p => {
    const d = new Date(`${p.date}T00:00:00`);
    const now = new Date();
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }).length;
  return monthCount < limit;
}
function planFeatureAllowed(feature) {
  const m = currentPlan().matrix || {};
  if (feature === 'csv') return !!m.csv;
  if (feature === 'reports') return m.reports !== 'basic';
  if (feature === 'advancedReports') return m.reports === 'advanced';
  if (feature === 'teamRoles') return !!m.teamRoles;
  if (feature === 'barcode') return !!m.barcode;
  if (feature === 'multiWarehouse') return !!m.multiWarehouse;
  if (feature === 'multiBranch') return !!m.multiBranch;
  if (feature === 'api') return !!m.api;
  if (feature === 'audit') return !!m.audit;
  return true;
}

function upgradeModal(targetId) {
  const target = PLAN_CATALOG.find(p => p.id === targetId) || PLAN_CATALOG.find(p => p.id === 'gold');
  const body = `
    <div class="plan-upgrade-modal">
      <p class="plan-upgrade-copy">This feature needs the <b>${escapeHTML(target.name)}</b> plan. Pay via UPI and the upgrade is instant.</p>
      <div class="plan-upgrade-actions">
        <button class="btn btn-sm" data-action="select-plan" data-plan="${escapeHTML(target.id)}">Upgrade to ${escapeHTML(target.name)} ${icon('arrow')}</button>
        <button class="btn btn-light btn-sm" data-action="close-modal">Maybe later</button>
      </div>
      <p class="plan-upgrade-note">Payment: PhonePe / Paytm UPI (zero commission). Currently in sandbox mode.</p>
    </div>`;
  showModal('Upgrade required', 'Plan limit reached', body);
}

function downgradeModal(targetId) {
  const target = PLAN_CATALOG.find(p => p.id === targetId);
  const current = currentPlan();
  if (!target || target.priceMonthly >= current.priceMonthly) return false;
  const limit = PLAN_LIMITS[target.id];
  const productLimit = limit.products === Infinity ? 'Unlimited' : limit.products;
  const invoiceLimit = limit.invoices === Infinity ? 'Unlimited' : limit.invoices;
  const userLimit = limit.users === Infinity ? 'Unlimited' : limit.users;
  showModal('Downgrade plan', `Switch from ${current.name} to ${target.name}?`, `<div class="plan-upgrade-modal">
    <p class="plan-upgrade-copy">The downgrade applies <b>immediately</b>. ${escapeHTML(target.name)} plan limits will apply — your data stays safe, but new products/invoices and premium features will be limited.</p>
    <ul class="plan-tile-features">
      <li>${icon('check')} ${productLimit} products</li>
      <li>${icon('check')} ${invoiceLimit} invoices / month</li>
      <li>${icon('check')} ${userLimit} user${userLimit === 1 ? '' : 's'}</li>
    </ul>
    <div class="plan-upgrade-actions">
      <button class="btn btn-danger btn-sm" data-action="confirm-downgrade" data-plan="${escapeHTML(target.id)}">Yes, downgrade to ${escapeHTML(target.name)}</button>
      <button class="btn btn-light btn-sm" data-action="close-modal">Cancel</button>
    </div>
  </div>`);
  return true;
}

function planUsageBar(label, used, limit) {
  const pct = (limit === Infinity) ? Math.min(100, used) : Math.min(100, Math.round((used / Math.max(1, limit)) * 100));
  const displayLimit = limit === Infinity ? '∞' : limit;
  const cls = pct >= 90 ? 'plan-bar-warn' : '';
  return `<div class="plan-usage-row"><div class="plan-usage-head"><span>${escapeHTML(label)}</span><b>${used} / ${displayLimit}</b></div><div class="plan-usage-track"><i class="${cls}" style="width:${pct}%"></i></div></div>`;
}

function planPage() {
  const p = readPlan();
  const plan = currentPlan();
  const products = (state.products || []).length;
  const invoices = invoicesThisMonth();
  const purchasesMonth = (state.purchases || []).filter(x => {
    const d = new Date(`${x.date}T00:00:00`); const n = new Date();
    return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth();
  }).length;
  const limits = PLAN_LIMITS[plan.id];
  const billing = planBilling || p.billing || 'monthly';

  const cards = PLAN_CATALOG.filter(pl => PLAN_ORDER[pl.id] >= PLAN_ORDER[plan.id]).map(pl => {
    const price = planPrice(pl, billing);
    const isCurrent = pl.id === plan.id;
    const isHighlight = pl.highlight;
    return `<article class="plan-card-tile ${isHighlight ? 'plan-highlight' : ''} ${isCurrent ? 'plan-current' : ''}">
      <div class="plan-tile-top">
        <span class="plan-tile-badge">${escapeHTML(pl.badge)}</span>
        ${isHighlight ? '<span class="plan-tile-popular">Most Popular</span>' : ''}
        ${isCurrent ? '<span class="plan-tile-current">Current</span>' : ''}
      </div>
      <h3>${escapeHTML(pl.name)}</h3>
      <p class="plan-tile-tagline">${escapeHTML(pl.tagline)}</p>
      <div class="plan-tile-price">
        <strong>${price === 0 ? 'Free' : '₹' + price.toLocaleString('en-IN')}</strong>
        ${price > 0 ? `<small>/month</small>` : ''}
      </div>
      <ul class="plan-tile-features">${pl.features.map(f => `<li>${icon('check')} ${escapeHTML(f)}</li>`).join('')}</ul>
      ${isCurrent ? `<button class="btn btn-light btn-sm plan-tile-cta" disabled>Current plan</button>` : (() => { const curPrice = planPrice(plan, billing); const tgtPrice = planPrice(pl, billing); return tgtPrice > curPrice ? `<button class="btn btn-sm plan-tile-cta" data-action="select-plan" data-plan="${escapeHTML(pl.id)}">Upgrade ${icon('arrow')}</button>` : (tgtPrice < curPrice ? `<button class="btn btn-light btn-sm plan-tile-cta" data-plan="${escapeHTML(pl.id)}" data-action="select-plan">Downgrade</button>` : `<button class="btn btn-light btn-sm plan-tile-cta" disabled>Same price</button>`); })()}
    </article>`;
  }).join('');

  const matrixRows = [
    ['Products', PLAN_CATALOG.map(pl => (PLAN_LIMITS[pl.id].products === Infinity ? 'Unlimited' : PLAN_LIMITS[pl.id].products))],
    ['Invoices / month', PLAN_CATALOG.map(pl => (PLAN_LIMITS[pl.id].invoices === Infinity ? 'Unlimited' : PLAN_LIMITS[pl.id].invoices))],
    ['Purchases / month', PLAN_CATALOG.map(pl => (PLAN_LIMITS[pl.id].purchases === Infinity ? 'Unlimited' : PLAN_LIMITS[pl.id].purchases))],
    ['Team members', PLAN_CATALOG.map(pl => (PLAN_LIMITS[pl.id].users === Infinity ? 'Unlimited' : PLAN_LIMITS[pl.id].users))],
    ['CSV export', PLAN_CATALOG.map(pl => pl.matrix.csv ? '✓' : '—')],
    ['Reports', PLAN_CATALOG.map(pl => ({ basic: 'Basic', full: 'Full', advanced: 'Advanced' }[pl.matrix.reports]))],
    ['StockSathi', PLAN_CATALOG.map(pl => ({ basic: 'Basic', full: 'Full' }[pl.matrix.stockSathi]))],
    ['Team roles', PLAN_CATALOG.map(pl => pl.matrix.teamRoles ? '✓' : '—')],
    ['Barcode labels', PLAN_CATALOG.map(pl => pl.matrix.barcode ? '✓' : '—')],
    ['Multi-warehouse', PLAN_CATALOG.map(pl => pl.matrix.multiWarehouse ? '✓' : '—')],
    ['Multi-branch', PLAN_CATALOG.map(pl => pl.matrix.multiBranch ? '✓' : '—')],
    ['API & webhooks', PLAN_CATALOG.map(pl => pl.matrix.api ? '✓' : '—')],
    ['Audit log', PLAN_CATALOG.map(pl => pl.matrix.audit ? '✓' : '—')],
    ['Invoice branding', PLAN_CATALOG.map(pl => ({ powered: 'StockSetu', custom: 'Custom', none: 'None', whitelabel: 'White-label' }[pl.matrix.branding]))],
    ['Sync data across devices', PLAN_CATALOG.map(pl => pl.matrix.syncDevices ? '✓' : '—')],
    ['No ads on invoices', PLAN_CATALOG.map(pl => pl.matrix.removeAds ? '✓' : '—')],
    ['Multiple pricing for items', PLAN_CATALOG.map(pl => pl.matrix.multiplePricing ? '✓' : '—')],
    ['Bulk update items', PLAN_CATALOG.map(pl => pl.matrix.bulkUpdate ? '✓' : '—')],
    ['Credit limit for parties', PLAN_CATALOG.map(pl => pl.matrix.creditLimit ? '✓' : '—')],
    ['Fixed assets', PLAN_CATALOG.map(pl => pl.matrix.fixedAssets ? '✓' : '—')],
    ['Automate payment reminders', PLAN_CATALOG.map(pl => pl.matrix.paymentReminders ? '✓' : '—')],
    ['Combine orders/challans', PLAN_CATALOG.map(pl => pl.matrix.combineOrders ? '✓' : '—')],
    ['Accounting module', PLAN_CATALOG.map(pl => pl.matrix.accountingModule ? '✓' : '—')],
    ['WhatsApp connect', PLAN_CATALOG.map(pl => pl.matrix.whatsappConnect ? '✓' : '—')],
    ['Balance sheet', PLAN_CATALOG.map(pl => pl.matrix.balanceSheet ? '✓' : '—')],
    ['Billwise P&L', PLAN_CATALOG.map(pl => pl.matrix.billwisePnL ? '✓' : '—')],
    ['Partywise P&L', PLAN_CATALOG.map(pl => pl.matrix.partywisePnL ? '✓' : '—')],
    ['Item batch & serial report', PLAN_CATALOG.map(pl => pl.matrix.batchSerialReport ? '✓' : '—')],
    ['TCS/TDS on invoices', PLAN_CATALOG.map(pl => pl.matrix.tcsTds ? '✓' : '—')],
    ['Different rates per party', PLAN_CATALOG.map(pl => pl.matrix.partyRates ? '✓' : '—')],
    ['Multiple firms', PLAN_CATALOG.map(pl => (pl.matrix.multipleFirms === -1 ? 'Unlimited' : (pl.matrix.multipleFirms === 0 ? '—' : pl.matrix.multipleFirms)))],
    ['Profit on invoices', PLAN_CATALOG.map(pl => pl.matrix.profitOnInvoice ? '✓' : '—')],
    ['Expenses with ITC', PLAN_CATALOG.map(pl => pl.matrix.expensesITC ? '✓' : '—')],
    ['Additional fields for items', PLAN_CATALOG.map(pl => pl.matrix.additionalFields ? '✓' : '—')],
    ['Send message to self', PLAN_CATALOG.map(pl => pl.matrix.selfMessage ? '✓' : '—')],
    ['Send message on update', PLAN_CATALOG.map(pl => pl.matrix.updateMessage ? '✓' : '—')],
    ['Service reminders', PLAN_CATALOG.map(pl => pl.matrix.serviceReminders ? '✓' : '—')],
    ['Custom fields for items', PLAN_CATALOG.map(pl => pl.matrix.customFields ? '✓' : '—')],
    ['E-way bills / month', PLAN_CATALOG.map(pl => (pl.matrix.ewayBills === -1 ? 'Unlimited' : (pl.matrix.ewayBills === 0 ? '—' : pl.matrix.ewayBills)))],
    ['Restore deleted transactions', PLAN_CATALOG.map(pl => (pl.matrix.restoreDeleted === -1 ? 'Unlimited' : (pl.matrix.restoreDeleted === 0 ? '—' : pl.matrix.restoreDeleted)))],
  ];

  const matrixHtml = `<div class="plan-matrix-wrap"><table class="plan-matrix"><thead><tr><th>Feature</th>${PLAN_CATALOG.map(pl => `<th>${escapeHTML(pl.name)}</th>`).join('')}</tr></thead><tbody>${matrixRows.map(([label, vals]) => `<tr><td>${escapeHTML(label)}</td>${vals.map(v => `<td>${escapeHTML(String(v))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

  return `${pageHeader('Plans & billing', 'Choose your plan. Upgrade or downgrade anytime.', ``)}
    <div class="plan-current-card">
      <div class="plan-current-left"><i>${icon('spark')}</i><div><b>${escapeHTML(plan.name)} plan</b><small>${plan.priceMonthly === 0 ? 'Free forever' : '₹' + plan.priceMonthly.toLocaleString('en-IN') + '/mo'} · ${escapeHTML(p.status)}</small></div></div>
      <div class="plan-usage">
        ${planUsageBar('Products', products, limits.products)}
        ${planUsageBar('Invoices this month', invoices, limits.invoices)}
        ${planUsageBar('Purchases this month', purchasesMonth, limits.purchases)}
      </div>
    </div>
    <div class="plan-grid">${cards}</div>
    ${matrixHtml}
    <div class="plan-faq">
      <h3>Frequently asked questions</h3>
      <details><summary>Can I try StockSetu for free?</summary><p>Yes. The Free plan is free forever with 25 products and 30 invoices per month. No credit card needed.</p></details>
      <details><summary>How does a plan upgrade work?</summary><p>Pay via UPI (PhonePe, GPay, Paytm, Razorpay). Your plan upgrades instantly once payment is confirmed.</p></details>
      <details><summary>Will my data be safe if I cancel?</summary><p>Yes. Your products, sales and purchases stay intact. Only the premium features become locked.</p></details>
      <details><summary>Can multiple staff members use one account?</summary><p>Yes. Silver supports 2 users, Gold 5 users and Diamond unlimited users, with role-based access.</p></details>
      <details><summary>Is there a refund policy?</summary><p>Full refund within 7 days, no questions asked.</p></details>
      <details><summary>Can I downgrade my plan?</summary><p>Yes. You can move to a lower plan anytime from this page. The change applies immediately and your data stays safe.</p></details>
    </div>`;
}

function landingPlansSection() {
  const billing = planBilling;
  const cards = PLAN_CATALOG.map(pl => {
    const price = planPrice(pl, billing);
    return `<article class="launch-plan-card ${pl.highlight ? 'launch-plan-highlight' : ''}">
      <div class="launch-plan-top">
        <span class="launch-plan-badge">${escapeHTML(pl.badge)}</span>
        ${pl.highlight ? '<span class="launch-plan-popular">Most Popular</span>' : ''}
      </div>
      <h3>${escapeHTML(pl.name)}</h3>
      <p>${escapeHTML(pl.tagline)}</p>
      <div class="launch-plan-price"><strong>${price === 0 ? 'Free' : '₹' + price.toLocaleString('en-IN')}</strong><small>${price > 0 ? '/' + (billing === 'yearly' ? 'yr' : 'mo') : ''}</small></div>
      <ul>${pl.features.slice(0, 5).map(f => `<li>${icon('check')} ${escapeHTML(f)}</li>`).join('')}</ul>
      <a class="launch-plan-cta" href="#/dashboard?page=Plans">${pl.priceMonthly === 0 ? 'Start free' : 'Upgrade ' + '→'}</a>
    </article>`;
  }).join('');
  return `<section class="launch-plans" id="plans"><div class="container"><div class="launch-section-intro reveal"><span class="launch-overline">Simple pricing</span><h2>Pick the plan that fits.<br><em>Upgrade anytime.</em></h2><p>Start free, then upgrade as your business grows. Zero commission on payments.</p></div>
    <div class="launch-plan-grid">${cards}</div>
    <div class="launch-plan-foot"><a class="launch-text-link" href="#/register">Create your workspace ${icon('arrow')}</a> · <a class="launch-text-link" href="#capabilities">See all features</a></div>
  </div></section>`;
}
function bindPlans() {
  // toggle billing handled via data-action in handleAction
}
function planCardSidebar() {
  const plan = currentPlan();
  const p = readPlan();
  const isTop = plan.id === 'diamond';
  const cta = isTop ? `<span class="plan-card-max">Top plan · all features unlocked</span>` : `<button data-page="Plans">View plans ${icon('arrow')}</button>`;
  return `<i>${icon('spark')}</i><b>${escapeHTML(plan.name)} plan.</b><p>${plan.priceMonthly === 0 ? 'Free forever.' : '₹' + plan.priceMonthly.toLocaleString('en-IN') + '/mo.'}${isTop ? '' : ' Upgrade for more.'}</p>${cta}`;
}
function planAuthExpired(res) {
  if (res && res.status === 401) {
    if (typeof handleAuthExpired === 'function') handleAuthExpired();
    return true;
  }
  return false;
}
async function syncPlanFromBackend() {
  try {
    const token = (typeof getAuthToken === 'function') ? getAuthToken() : null;
    if (!token) return;
    const res = await fetch(`${API_BASE_URL}/billing/subscription`, { headers: { 'Authorization': 'Bearer ' + token } });
    if (!res.ok) { planAuthExpired(res); return; }
    const data = await res.json();
    if (data && data.tier) {
      const p = readPlan();
      const oldTier = p.tier;
      writePlan({ tier: data.tier, billing: 'monthly', status: data.status || 'active' });
      localStorage.removeItem('stocksetu-plan-before-pending');
      if (oldTier && oldTier !== data.tier && typeof toast === 'function') {
        toast(`Plan updated to ${data.tier.charAt(0).toUpperCase() + data.tier.slice(1)} by server.`);
      }
    }
  } catch (e) { /* offline: keep local */ }
}
async function handlePaymentReturn() {
  try {
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    const order = params.get('order');
    if (!order) return;
    const token = (typeof getAuthToken === 'function') ? getAuthToken() : null;
    if (!token) return;
    const res = await fetch(`${API_BASE_URL}/billing/status/${encodeURIComponent(order)}`, { headers: { 'Authorization': 'Bearer ' + token } });
    if (!res.ok) { planAuthExpired(res); return; }
    const data = await res.json();
    if (data.status === 'paid') {
      await syncPlanFromBackend();
      localStorage.removeItem('stocksetu-plan-before-pending');
      toast('Payment confirmed. Plan upgraded!');
    } else {
      // payment not completed — revert any pending plan change
      try { const prev = JSON.parse(localStorage.getItem('stocksetu-plan-before-pending') || 'null'); if (prev) writePlan(prev); } catch (_) {}
      localStorage.removeItem('stocksetu-plan-before-pending');
      toast('Payment not completed. Plan unchanged.');
    }
    // clean URL without triggering a second route pass
    if (location.hash !== '#/dashboard') location.hash = '#/dashboard';
  } catch (e) {}
}
window.syncPlanFromBackend = syncPlanFromBackend;
window.handlePaymentReturn = handlePaymentReturn;

async function handlePlanAction(action, button) {
  if (action === 'toggle-billing') {
    const billing = button.dataset.billing;
    if (billing) {
      planBilling = billing;
      localStorage.setItem('stocksetu-plan-billing', billing);
      if (location.hash === '#/dashboard' || location.hash.startsWith('#/dashboard')) renderDashboard();
      if (document.querySelector('.launch-plan-grid')) {
        // re-render landing plans section in place
        const sec = document.querySelector('#plans');
        if (sec) { sec.outerHTML = landingPlansSection(); runReveal(); }
      }
    }
    return true;
  }
  if (action === 'select-plan') {
    const tier = button.dataset.plan;
    if (!tier) return false;
    const plan = PLAN_CATALOG.find(x => x.id === tier);
    if (!plan) return false;
    const current = currentPlan();
    const curPrice = planPrice(current, (readPlan().billing || 'monthly'));
    const tgtPrice = planPrice(plan, planBilling);
    if (tgtPrice < curPrice) { downgradeModal(tier); return true; }
    if (plan.priceMonthly === 0) {
      writePlan({ tier, billing: planBilling, status: 'active' });
      toast(`${plan.name} plan activated.`);
      renderDashboard();
    } else {
      // Phase 2: create billing order (PhonePe auto or manual UPI)
      try {
        const token = (typeof getAuthToken === 'function') ? getAuthToken() : null;
        if (!token) { toast('Please log in first.'); return true; }
        const res = await fetch(`${API_BASE_URL}/billing/create-order`, {
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
          body: JSON.stringify({ tier, billing: planBilling }),
        });
        if (!res.ok) {
          if (planAuthExpired(res)) return true;
          let raw = '';
          let errMsg = 'Order failed';
          try { raw = await res.clone().text(); const e = JSON.parse(raw); errMsg = e.detail || e.message || errMsg; } catch (_) {}
          console.error('create-order failed', 'status=', res.status, 'ok=', res.ok, 'url=', res.url, 'raw=', raw.slice(0,300));
          toast(`${errMsg} (${res.status})`);
          return true;
        }
        const data = await res.json();
        console.log('create-order provider:', data.provider);
        if (data.provider === 'manual') {
          toast('Razorpay not configured — using manual UPI. Set RAZORPAY_KEY_ID/SECRET in backend .env');
        }
        if (data.provider === 'razorpay' && data.razorpay_order_id) {
          const previousPlan = readPlan();
          localStorage.setItem('stocksetu-plan-before-pending', JSON.stringify(previousPlan));
          writePlan({ tier, billing: planBilling, status: 'pending' });
          const loadScript = () => new Promise((resolve, reject) => {
            if (window.Razorpay) { resolve(); return; }
            const s = document.createElement('script');
            s.src = 'https://checkout.razorpay.com/v1/checkout.js';
            s.onload = resolve; s.onerror = reject;
            document.head.appendChild(s);
          });
          try {
            await loadScript();
            await new Promise((resolve, reject) => {
              const rzp = new window.Razorpay({
                key: data.key_id,
                amount: data.amount,
                currency: 'INR',
                name: 'StockSetu',
                description: `${plan.name} plan (monthly)`,
                order_id: data.razorpay_order_id,
                prefill: {
                  name: (typeof getUser === 'function' ? getUser() : ''),
                  email: (state && state.settings && state.settings.email) || '',
                  contact: (state && state.settings && state.settings.phone) || '',
                },
                theme: { color: '#2f6042' },
                handler: async (response) => {
                  try {
                    const t = (typeof getAuthToken === 'function') ? getAuthToken() : null;
                    const r = await fetch(`${API_BASE_URL}/billing/verify-razorpay`, {
                      method: 'POST',
                      headers: { 'Authorization': 'Bearer ' + t, 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        order_ref: data.order_ref,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_signature: response.razorpay_signature,
                      }),
                    });
                    if (!r.ok) {
                      if (planAuthExpired(r)) { reject(new Error('Session expired')); return; }
                      const e = await r.json().catch(()=>({}));
                      toast(e.detail || 'Verification failed');
                      reject(new Error('verify failed'));
                      return;
                    }
                    await syncPlanFromBackend();
                    localStorage.removeItem('stocksetu-plan-before-pending');
                    toast('Payment successful! Plan upgraded.');
                    renderDashboard();
                    resolve();
                  } catch (e) { toast('Verification error: ' + e.message); reject(e); }
                },
                modal: { ondismiss: () => { 
                  try { const prev = JSON.parse(localStorage.getItem('stocksetu-plan-before-pending') || 'null'); if (prev) writePlan(prev); localStorage.removeItem('stocksetu-plan-before-pending'); } catch (_) {}
                  toast('Payment cancelled'); reject(new Error('dismissed')); } },
              });
              rzp.open();
            });
          } catch (e) {
            console.error('Razorpay flow error:', e);
            if (e && e.message !== 'dismissed') toast('Razorpay error: ' + (e && e.message ? e.message : e));
          }
          return true;
        }
        if (data.provider === 'phonepe' && data.payment_url) {
          localStorage.setItem('stocksetu-plan-before-pending', JSON.stringify(readPlan()));
          writePlan({ tier, billing: planBilling, status: 'pending' });
          window.location.href = data.payment_url;
          return true;
        }
        if (data.provider === 'paytm' && data.txn_token) {
          localStorage.setItem('stocksetu-plan-before-pending', JSON.stringify(readPlan()));
          writePlan({ tier, billing: planBilling, status: 'pending' });
          const form = document.createElement('form');
          form.method = 'POST';
          form.action = `${data.base_url}/theia/paytmCallback?mid=${encodeURIComponent(data.mid)}&orderId=${encodeURIComponent(data.order_id)}`;
          const add = (name, value) => { const i = document.createElement('input'); i.type = 'hidden'; i.name = name; i.value = value; form.appendChild(i); };
          add('mid', data.mid);
          add('orderId', data.order_id);
          add('txnToken', data.txn_token);
          document.body.appendChild(form);
          form.submit();
          return true;
        }
        // manual UPI flow
        localStorage.setItem('stocksetu-plan-before-pending', JSON.stringify(readPlan()));
        writePlan({ tier, billing: planBilling, status: 'pending' });
        const qrImg = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(data.upi_uri)}`;
        showModal(`Pay ₹${(data.amount/100).toLocaleString('en-IN')}`, `Upgrade to ${plan.name}`, `<div class="plan-pay-box">
          <p>Scan this QR with any UPI app (PhonePe, GPay, Paytm) and pay. Then enter the UTR number to auto-activate.</p>
          <div class="plan-pay-qr"><img src="${qrImg}" alt="UPI QR" width="220" height="220"><p class="plan-pay-hint">Scan with any UPI app (PhonePe, GPay, Paytm, BHIM) and pay.</p></div>
          <div class="field"><label>UTR / Reference number</label><input id="utr-input" type="text" placeholder="12-digit UTR" maxlength="40"></div>
          <div class="modal-actions">
            <button class="btn btn-sm" data-action="confirm-manual-payment" data-order="${escapeHTML(data.order_ref)}">I have paid ${icon('check')}</button>
            <button class="btn btn-light btn-sm" data-action="close-modal">Cancel</button>
          </div>
          <p class="plan-upgrade-note">Order: ${escapeHTML(data.order_ref)}</p>
        </div>`);
        // bind confirm button
        const btn = document.querySelector('[data-action="confirm-manual-payment"]');
        if (btn) btn.addEventListener('click', async () => {
            const utr = (document.querySelector('#utr-input')?.value || '').trim();
            if (utr.length < 6) { toast('Enter valid UTR'); return; }
            const t = (typeof getAuthToken === 'function') ? getAuthToken() : null;
            const r = await fetch(`${API_BASE_URL}/billing/confirm-manual`, {
              method: 'POST',
              headers: { 'Authorization': 'Bearer ' + t, 'Content-Type': 'application/json' },
              body: JSON.stringify({ order_ref: btn.dataset.order, utr }),
            });
            if (!r.ok) {
              if (planAuthExpired(r)) return;
              const e = await r.json().catch(()=>({}));
              toast(e.detail || 'Confirm failed');
              return;
            }
            await syncPlanFromBackend();
            localStorage.removeItem('stocksetu-plan-before-pending');
            closeModal();
            toast('Payment confirmed. Plan upgraded!');
            renderDashboard();
          });

      } catch (e) {
        toast('Network error: ' + e.message);
      }
    }
    return true;
  }
  if (action === 'confirm-downgrade') {
    const tier = button.dataset.plan;
    const target = PLAN_CATALOG.find(p => p.id === tier);
    if (!target) return true;
    try {
      const token = (typeof getAuthToken === 'function') ? getAuthToken() : null;
      if (!token) { toast('Please log in first.'); return true; }
      const res = await fetch(`${API_BASE_URL}/billing/downgrade`, {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier, billing: planBilling }),
      });
      if (planAuthExpired(res)) return true;
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        toast(e.detail || 'Downgrade failed');
        return true;
      }
      const data = await res.json();
      writePlan({ tier: data.tier || tier, billing: 'monthly', status: 'active' });
      closeModal();
      await syncPlanFromBackend();
      toast(`Plan downgraded to ${target.name}.`);
      renderDashboard();
    } catch (e) {
      toast('Downgrade error: ' + e.message);
    }
    return true;
  }
  if (action === 'confirm-payment') {
    const tier = button.dataset.plan;
    writePlan({ tier, billing: planBilling, status: 'active' });
    closeModal();
    toast('Payment confirmed. Plan upgraded!');
    renderDashboard();
    return true;
  }
  return false;
}
window.handlePlanAction = handlePlanAction;
window.planCanAddProduct = planCanAddProduct;
window.planCanCreateInvoice = planCanCreateInvoice;
window.planCanAddPurchase = planCanAddPurchase;
window.planFeatureAllowed = planFeatureAllowed;
window.upgradeModal = upgradeModal;
window.currentPlan = currentPlan;
window.planCardSidebar = planCardSidebar;
window.landingPlansSection = landingPlansSection;
window.planPage = planPage;