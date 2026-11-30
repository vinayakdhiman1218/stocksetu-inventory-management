/* trash / restore feature module. */
async function loadTrash() {
  try {
    const [ds, dp] = await Promise.all([
      apiRequest('/sales?include_deleted=true'),
      apiRequest('/purchases?include_deleted=true'),
    ]);
    state.deletedSales = (ds || []).filter(s => s.deleted_at);
    state.deletedPurchases = (dp || []).filter(p => p.deleted_at);
    if (location.hash === '#/dashboard' || location.hash.startsWith('#/dashboard')) renderDashboard();
  } catch (e) { /* offline */ }
}
function trashPage() {
  const ds = state.deletedSales || [];
  const dp = state.deletedPurchases || [];
  return `${pageHeader('Trash','Restore deleted invoices and purchases.',actionButton('Refresh','refresh-trash','light','download'))}
  <section class="panel table-panel"><div class="panel-header"><div><h2>Deleted invoices <span class="soft-count">${ds.length}</span></h2></div></div><div class="table-wrap"><table><thead><tr><th>INVOICE</th><th>PRODUCT</th><th>QTY</th><th>DATE</th><th></th></tr></thead><tbody>${ds.map(s=>`<tr><td>${s.id||s.sale_id||s.id}</td><td>Product #${s.product_id}</td><td>${s.quantity}</td><td>${s.deleted_at?s.deleted_at.slice(0,10):''}</td><td><button class="btn btn-sm" data-action="restore-sale" data-id="${s.id}">Restore</button></td></tr>`).join('')||'<tr><td colspan="5" class="table-empty">No deleted invoices.</td></tr>'}</tbody></table></div></section>
  <section class="panel table-panel"><div class="panel-header"><div><h2>Deleted purchases <span class="soft-count">${dp.length}</span></h2></div></div><div class="table-wrap"><table><thead><tr><th>ID</th><th>PRODUCT</th><th>QTY</th><th>DATE</th><th></th></tr></thead><tbody>${dp.map(p=>`<tr><td>${p.id}</td><td>Product #${p.product_id}</td><td>${p.quantity}</td><td>${p.deleted_at?p.deleted_at.slice(0,10):''}</td><td><button class="btn btn-sm" data-action="restore-purchase" data-id="${p.id}">Restore</button></td></tr>`).join('')||'<tr><td colspan="5" class="table-empty">No deleted purchases.</td></tr>'}</tbody></table></div></section>`;
}
async function restoreSaleUI(id){try{await apiRequest(`/sales/${id}/restore`,{method:'POST'});await loadTrash();toast('Invoice restored.');}catch(e){toast(`Restore failed: ${e.message}`);}}
async function restorePurchaseUI(id){try{await apiRequest(`/purchases/${id}/restore`,{method:'POST'});await loadTrash();toast('Purchase restored.');}catch(e){toast(`Restore failed: ${e.message}`);}}
window.trashPage=trashPage;
window.loadTrash=loadTrash;
window.restoreSaleUI=restoreSaleUI;
window.restorePurchaseUI=restorePurchaseUI;