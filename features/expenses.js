/* expenses feature module. */
function expensesPage() {
  const total = (state.expenses || []).reduce((a,e)=>a+Number(e.amount||0),0);
  const itc = (state.expenses || []).reduce((a,e)=>a+Number(e.itc||0),0);
  return `${pageHeader('Expenses','Track business expenses and input tax credit.',actionButton('Add expense','add-expense'))}<div class="stat-grid compact-stats">${statCard('Total expenses',money(total),'coins','All recorded')}${statCard('Input tax credit',money(itc),'receipt','Claimable ITC')}${statCard('Net expense',money(total-itc),'chart','After ITC')}</div><section class="panel table-panel"><div class="table-toolbar"><div><h2>All expenses <span class="soft-count">${(state.expenses||[]).length}</span></h2><p>Expenses with ITC support.</p></div></div><div class="table-wrap"><table><thead><tr><th>DATE</th><th>CATEGORY</th><th>AMOUNT</th><th>ITC</th><th>NOTE</th><th></th></tr></thead><tbody>${(state.expenses||[]).map(e=>`<tr><td>${dateLabel(e.date)}</td><td>${escapeHTML(e.category)}</td><td>${money(e.amount)}</td><td>${money(e.itc)}</td><td>${escapeHTML(e.note||'—')}</td><td class="action-cell"><button class="text-btn danger-link" type="button" data-action="delete-expense" data-id="${escapeHTML(e.id)}">Delete</button></td></tr>`).join('')||'<tr><td colspan="6" class="table-empty">No expenses recorded yet.</td></tr>'}</tbody></table></div></section>`;
}
function openExpenseModal() {
  showModal('Add expense','Record a business expense with optional input tax credit.',`<form data-form="expense"><div class="modal-grid"><div class="field"><label>Category</label><input name="category" placeholder="e.g. Rent, Salary" required></div><div class="field"><label>Amount (₹)</label><input name="amount" type="number" min="0" step="0.01" required></div><div class="field"><label>ITC (₹)</label><input name="itc" type="number" min="0" step="0.01" value="0"></div><div class="field"><label>Date</label><input name="date" type="date" value="${new Date().toISOString().slice(0,10)}"></div></div><div class="field"><label>Note</label><input name="note" placeholder="Optional note"></div><div class="modal-actions"><button class="btn btn-light btn-sm modal-cancel" type="button">Cancel</button><button class="btn btn-sm" type="submit">Save expense ${icon('check')}</button></div></form>`);
}
async function handleExpenseForm(form,data,type) {
  try {
    const r = await apiRequest('/expenses', { method:'POST', body: JSON.stringify({ category: data.category, amount: Number(data.amount), itc: Number(data.itc)||0, note: data.note, date: data.date ? new Date(data.date).toISOString() : null }) });
    state.expenses = state.expenses || [];
    state.expenses.unshift({ id: String(r.id), date: data.date || daysAgo(0), category: data.category, amount: Number(data.amount), itc: Number(data.itc)||0, note: data.note });
    saveStore('expenses');
    closeModal(); renderDashboard(); toast('Expense recorded.');
  } catch (e) { toast(`Could not save expense: ${e.message}`); }
  return true;
}
async function deleteExpense(id) {
  try { await apiRequest(`/expenses/${id}`, { method:'DELETE' }); } catch (e) { toast(`Could not delete: ${e.message}`); return; }
  state.expenses = (state.expenses || []).filter(e=>String(e.id)!==String(id));
  saveStore('expenses'); renderDashboard(); toast('Expense deleted.');
}
window.expensesPage = expensesPage;
window.openExpenseModal = openExpenseModal;
window.handleExpenseForm = handleExpenseForm;
window.deleteExpense = deleteExpense;