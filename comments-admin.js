(() => {
  'use strict';
  const status = document.getElementById('admin-status');
  const list = document.getElementById('pending-list');

  function escapeHTML(value) {
    return String(value || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  async function loadPending() {
    try {
      const response = await fetch('/api/admin/comments');
      if (!response.ok) throw new Error(response.status === 401 ? 'Admin authentication required. Refresh and enter credentials.' : 'Could not load pending comments.');
      const comments = await response.json();
      if (!comments.length) { list.innerHTML = '<p>No pending comments.</p>'; return; }
      list.innerHTML = comments.map(comment => `<article data-id="${escapeHTML(comment.id)}"><strong>${escapeHTML(comment.name || 'Visitor')}</strong><div class="meta">${escapeHTML(comment.tool)} · ${escapeHTML(new Date(comment.createdAt).toLocaleString())}</div><p>${escapeHTML(comment.comment)}</p><div class="actions"><button class="approve" data-action="approve">Approve</button><button class="delete" data-action="delete">Delete</button></div></article>`).join('');
    } catch (error) { list.textContent = error.message; }
  }


  list.addEventListener('click', async event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const article = button.closest('article');
    button.disabled = true;
    try {
      const response = await fetch(`/api/admin/comments/${encodeURIComponent(article.dataset.id)}/${button.dataset.action}`, { method: 'POST' });
      if (!response.ok) throw new Error('Action failed. Refresh and try again.');
      article.remove();
      status.textContent = 'Updated.';
    } catch (error) { status.textContent = error.message; button.disabled = false; }
  });
  loadPending();
})();
