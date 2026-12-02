(function () {
  'use strict';
  if (location.pathname !== '/' && location.pathname !== '/index.html') return;

  const section = document.createElement('section');
  section.id = 'otc-comments';
  section.className = 'otc-comments';
  section.innerHTML = `
    <div class="otc-comments-inner">
      <h2>Comments &amp; Feedback</h2>
      <p class="otc-comments-intro">Share feedback about this tool or report an issue. Comments are reviewed before they appear publicly.</p>
      <form id="otc-comment-form" autocomplete="on">
        <label for="otc-comment-name">Name <span>(optional)</span></label>
        <input id="otc-comment-name" name="name" maxlength="60" placeholder="Your name" autocomplete="name">
        <label for="otc-comment-text">Comment</label>
        <textarea id="otc-comment-text" name="comment" maxlength="1500" required placeholder="Share your feedback..." rows="4"></textarea>
        <label class="otc-comments-honeypot" aria-hidden="true">Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label>
        <div id="otc-turnstile-slot"></div>
        <button type="submit" id="otc-comment-submit">Submit comment</button>
        <p id="otc-comment-status" role="status" aria-live="polite"></p>
      </form>
      <div class="otc-comments-list"><h3>Approved comments</h3><div id="otc-comment-list"><p class="otc-comments-empty">Loading comments…</p></div></div>
    </div>`;


  const main = document.querySelector('main');
  if (main) main.appendChild(section);
  else document.body.appendChild(section);


  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/comments.css';
  document.head.appendChild(css);

  const currentTool = location.pathname;
  const list = document.getElementById('otc-comment-list');
  const form = document.getElementById('otc-comment-form');
  const status = document.getElementById('otc-comment-status');
  const submit = document.getElementById('otc-comment-submit');

  function escapeHTML(value) {
    return String(value || '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function dateLabel(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }

  async function loadComments() {
    try {
      const response = await fetch(`/api/comments?tool=${encodeURIComponent(currentTool)}`, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('Could not load comments.');
      const comments = await response.json();
      if (!comments.length) {
        list.innerHTML = '<p class="otc-comments-empty">No comments yet. Be the first to share feedback!</p>';
        return;
      }
      list.innerHTML = comments.map(item => `<article class="otc-comment"><div class="otc-comment-meta"><strong>${escapeHTML(item.name || 'Visitor')}</strong><time>${escapeHTML(dateLabel(item.createdAt))}</time></div><p>${escapeHTML(item.comment).replace(/\n/g, '<br>')}</p></article>`).join('');
    } catch (error) {
      list.innerHTML = '<p class="otc-comments-empty">Comments are temporarily unavailable.</p>';
    }
  }


  form.addEventListener('submit', async event => {
    event.preventDefault();
    submit.disabled = true;
    status.textContent = 'Submitting…';
    const payload = {
      tool: currentTool,
      name: document.getElementById('otc-comment-name').value.trim(),
      comment: document.getElementById('otc-comment-text').value.trim(),
      website: form.elements.website.value
    };
    const token = window.otcTurnstileToken || '';
    if (token) payload.turnstileToken = token;
    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Comment could not be submitted.');
      form.reset();
      window.otcTurnstileToken = '';
      status.textContent = result.message || 'Thank you. Your comment is awaiting review.';
    } catch (error) {
      status.textContent = error.message || 'Submission failed. Please try again later.';
    } finally {
      submit.disabled = false;
    }
  });


  loadComments();
  fetch('/api/comments-config').then(response => response.json()).then(config => {
    if (!config.turnstileSiteKey) return;
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.turnstile && document.getElementById('otc-turnstile-slot')) {
        window.turnstile.render('#otc-turnstile-slot', {
          sitekey: config.turnstileSiteKey,
          callback: token => { window.otcTurnstileToken = token; },
          'expired-callback': () => { window.otcTurnstileToken = ''; }
        });
      }
    };
    document.head.appendChild(script);
  }).catch(() => {});
})();
