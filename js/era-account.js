/* Era account: create an account or reset a password. The same file is used on Focusnest, Tasknest and Slatenest.
   The email always comes first and the password second, so nobody can set a password on an email they can't open. */
window.EraAccount = (() => {
  let client = null, site = 'app', onDone = null, box = null, back = null, shown = false;
  const KEY = () => 'era.pending.' + site, DAY = 864e5;
  const read = () => { try { const p = JSON.parse(localStorage.getItem(KEY())); return p && Date.now() - p.t < DAY ? p : null; } catch (_) { return null; } };
  const write = p => { try { p ? localStorage.setItem(KEY(), JSON.stringify(p)) : localStorage.removeItem(KEY()); } catch (_) {} };
  const RULES = [['at least 10 characters', p => p.length >= 10], ['a small letter', p => /[a-z]/.test(p)], ['a capital letter', p => /[A-Z]/.test(p)], ['a number', p => /\d/.test(p)]];
  const missing = p => RULES.filter(r => !r[1](p)).map(r => r[0]);
  const CSS = `.eraw{border:0;padding:0;margin:auto;width:calc(100% - 32px);max-width:400px;max-height:calc(100% - 32px);overflow:auto;background:#fff;border-radius:16px}.eraw::backdrop{background:rgba(15,25,32,.5)}
.erab{box-sizing:border-box;background:#fff;color:#14232b;padding:24px;margin:0;font:16px/1.45 system-ui,sans-serif;text-align:left;display:block}
.erab *{box-sizing:border-box}.erab h2{font:600 22px/1.2 system-ui,sans-serif;margin:0 0 8px;color:inherit}.erab p{margin:0 0 12px;color:#45565f}
.erab label{display:block;font-weight:600;font-size:14px;margin:12px 0 5px;color:inherit}.erab input{width:100%;font:inherit;padding:11px 12px;border:1px solid #76858d;border-radius:10px;background:#fff;color:#14232b}
.erab button{font:600 16px/1.2 system-ui,sans-serif;border-radius:10px;padding:12px 16px;cursor:pointer;border:1px solid #76858d;background:#fff;color:#14232b;min-height:44px}
.erab button.go{width:100%;margin-top:14px;background:#14535c;border-color:#14535c;color:#fff}.erab button:disabled{opacity:.6}
.erab .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}.erab .err{color:#a3221a;min-height:20px;margin:10px 0 0;font-size:14px}.erab :focus-visible{outline:3px solid #2b8a97;outline-offset:2px}`;
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const field = (id, label, props) => [el('label', { htmlFor: id, textContent: label }), el('input', { id, ...props })];
  function close() { if (box) box.remove(); box = null; shown = false; if (back && back.isConnected) back.focus(); back = null; }
  function show(title, text, kids, submit) {
    if (!document.getElementById('era-css')) document.head.append(el('style', { id: 'era-css', textContent: CSS }));
    if (!box) back = document.activeElement; else box.remove();
    const err = el('p', { className: 'err', id: 'era-err' }); err.setAttribute('role', 'alert');
    const form = el('form', { className: 'erab', noValidate: true }, el('h2', { id: 'era-h', textContent: title }), el('p', { textContent: text }), ...kids, err);
    form.addEventListener('submit', async e => {
      e.preventDefault(); const go = form.querySelector('.go'); if (go.disabled) return; err.textContent = ''; go.disabled = true;
      try { await submit(form); } catch (x) { err.textContent = (x && x.message) || 'Something went wrong. Try again.'; }
      go.disabled = false;
    });
    box = el('dialog', { className: 'eraw' }, form); box.setAttribute('aria-labelledby', 'era-h');
    box.addEventListener('keydown', e => e.stopPropagation()); // keep the site's own shortcuts out of it
    box.addEventListener('cancel', e => { e.preventDefault(); close(); });
    document.body.append(box); box.showModal(); const first = form.querySelector('input'); if (first) first.focus();
  }
  const go = t => el('button', { className: 'go', type: 'submit', textContent: t });
  const btn = (t, fn) => el('button', { type: 'button', textContent: t, onclick: fn });

  async function send(p) {
    const { error } = await client.auth.signInWithOtp({ email: p.email, options: { shouldCreateUser: p.mode === 'signup', ...(p.mode === 'signup' && p.name ? { data: { name: p.name } } : {}), emailRedirectTo: location.origin + location.pathname } });
    if (error) throw new Error(/signups not allowed|not found/i.test(error.message) ? 'There’s no account with that email.' : /rate|seconds/i.test(error.message) ? 'Too many emails right now. Wait a minute, then try again.' : error.message);
    write({ ...p, t: Date.now() });
  }
  function start(mode, email = '', name = '') {
    if (!client) return;
    show(mode === 'signup' ? 'Create your account' : 'Reset your password', 'We’ll email you first to make sure it’s really you. You choose a password after that.',
      [...(mode === 'signup' ? field('era-name', 'Name', { autocomplete: 'name', maxLength: 60, value: name }) : []), ...field('era-email', 'Email', { type: 'email', autocomplete: 'email', value: email }), go('Email me'), el('div', { className: 'row' }, btn('Cancel', close))],
      async f => {
        const em = f.querySelector('#era-email').value.trim().toLowerCase(), nm = f.querySelector('#era-name');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) throw new Error('Enter an email address like name@school.edu.');
        const p = { email: em, name: nm ? nm.value.trim() : '', mode }; await send(p); check(p);
      });
  }
  function check(p) {
    show('Check your email', `We sent an email to ${p.email}. Open the link in it on this device. If it has a code, you can type that here instead.`,
      [...field('era-code', 'Code', { inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 10, pattern: '[0-9]*' }), go('Check my code'),
        el('div', { className: 'row' }, btn('Send it again', async e => { const b = e.target, er = document.getElementById('era-err'); b.disabled = true; er.textContent = ''; try { await send(p); b.textContent = 'Sent'; } catch (x) { er.textContent = x.message; b.disabled = false; } }), btn('Close', close))],
      async f => {
        const token = f.querySelector('#era-code').value.replace(/\D/g, ''); if (token.length < 6) throw new Error('Type the code from the email, or open the link in it.');
        const { error } = await client.auth.verifyOtp({ email: p.email, token, type: 'email' });
        if (error) throw new Error(/expired|invalid/i.test(error.message) ? 'That code is wrong or expired.' : error.message); password(p);
      });
  }
  function password(p) {
    if (shown) return; shown = true;
    show('Choose a password', `Your email is confirmed: ${p.email}. Use at least 10 characters with a capital letter, a small letter and a number.`,
      [el('input', { type: 'email', autocomplete: 'username', value: p.email, hidden: true, readOnly: true }), ...field('era-pw', 'Password', { type: 'password', autocomplete: 'new-password' }), ...field('era-pw2', 'Same password again', { type: 'password', autocomplete: 'new-password' }), go('Save password'), el('div', { className: 'row' }, btn('Later', () => { write(null); close(); }))],
      async f => {
        const a = f.querySelector('#era-pw').value, m = missing(a); if (m.length) throw new Error('Your password still needs ' + m.join(', ') + '.');
        if (a !== f.querySelector('#era-pw2').value) throw new Error('Those two passwords don’t match.');
        const { error } = await client.auth.updateUser({ password: a }); if (error) throw error;
        try { await client.auth.signOut({ scope: 'others' }); } catch (_) {}
        write(null); close(); if (onDone) onDone(p);
      });
    const h = box.querySelector('#era-pw'); if (h) h.focus();
  }
  return {
    /* call this right after making the Supabase client */
    init(c, name, done) {
      client = c; site = name; onDone = done;
      c.auth.onAuthStateChange((_e, s) => { const p = read(); if (p && s && s.user && String(s.user.email).toLowerCase() === p.email) setTimeout(() => password(p), 0); });
    },
    start, waiting: () => !!read(), clear: () => write(null),
  };
})();
