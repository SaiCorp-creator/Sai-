const config = window.SAI_CONFIG || {};
const pricingDialog = document.querySelector('#pricing-dialog');
const actionDialog = document.querySelector('#action-dialog');
const navigation = document.querySelector('#navigation');
const toggle = document.querySelector('.menu-toggle');

function closeMenu() {
  navigation.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}
toggle.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
navigation.querySelectorAll('a, button').forEach(item => item.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

function showMessage(title, message) {
  document.querySelector('#dialog-title').textContent = title;
  document.querySelector('#dialog-description').textContent = message;
  if (pricingDialog.open) pricingDialog.close();
  actionDialog.showModal();
}

const actions = {
  download: { url: 'installerUrl', title: 'Windows installer', message: 'The installer link has not been connected to this preview yet.' },
  login: { url: 'loginUrl', title: 'Log in to SAI', message: 'The account login page has not been connected to this preview yet.' },
  signup: { url: 'signupUrl', title: 'Sign up for SAI', message: 'The signup page has not been connected to this preview yet.' }
};
document.querySelectorAll('[data-action]').forEach(button => {
  button.addEventListener('click', () => {
    if (button.dataset.action === 'login' || button.dataset.action === 'signup') {
      openAuth(button.dataset.action);
      return;
    }
    const action = actions[button.dataset.action];
    const destination = config[action.url]?.trim();
    if (destination) window.location.assign(destination);
    else showMessage(action.title, action.message);
  });
});

document.querySelectorAll('[data-plans]').forEach(grid => {
  (config.plans || []).forEach(plan => {
    const card = document.createElement('article');
    card.className = 'plan-card';
    const version = document.createElement('div');
    version.className = 'plan-version';
    version.textContent = plan.version;
    const name = document.createElement('h3');
    name.textContent = plan.name;
    const price = document.createElement('div');
    price.className = 'plan-price';
    price.textContent = plan.price;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button secondary';
    button.textContent = `Select ${plan.name}`;
    button.addEventListener('click', () => {
      openAuth('signup', plan);
    });
    card.append(version, name, price, button);
    grid.append(card);
  });
});

document.querySelectorAll('[data-pricing]').forEach(button => {
  button.addEventListener('click', () => pricingDialog.showModal());
});
document.querySelectorAll('[data-close]').forEach(button => {
  button.addEventListener('click', () => button.closest('dialog').close());
});
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
});

// Account windows are visual previews until an account service is connected.
const authViews = {
  login: { title: 'Welcome back', lead: 'Log in to your SAI account.', submit: 'Log in' },
  signup: { title: 'Create your account', lead: 'Get started with SAI on your desktop.', submit: 'Sign up' },
  reset: { title: 'Reset your password', lead: 'Enter the email address for your SAI account.', submit: 'Request reset' }
};
const authDialogs = {};
let chosenPlan = null;
const passwordField = (id, label, autocomplete) => `<label for="${id}">${label}</label><div class="password-field"><input id="${id}" type="password" autocomplete="${autocomplete}" required><button type="button" class="password-toggle" aria-label="Show password" aria-pressed="false">Show</button></div>`;
for (const [mode, view] of Object.entries(authViews)) {
  const modal = document.createElement('dialog');
  modal.className = 'auth-dialog';
  modal.id = `${mode}-dialog`;
  modal.setAttribute('aria-labelledby', `${mode}-title`);
  const fields = `${mode === 'signup' ? '<label for="signup-name">Name</label><input id="signup-name" autocomplete="name" placeholder="Your name" required>' : ''}
    <label for="${mode}-email">Email address</label><input id="${mode}-email" type="email" autocomplete="email" placeholder="you@example.com" required>
    ${mode !== 'reset' ? passwordField(`${mode}-password`, 'Password', mode === 'login' ? 'current-password' : 'new-password') : ''}
    ${mode === 'signup' ? passwordField('signup-confirm', 'Confirm password', 'new-password') : ''}`;
  const footer = mode === 'login' ? 'New to SAI? <button type="button" data-auth-switch="signup">Create an account</button>' : mode === 'signup' ? 'Already have an account? <button type="button" data-auth-switch="login">Log in</button>' : '<button type="button" data-auth-switch="login">Back to log in</button>';
  modal.innerHTML = `<button class="close" type="button" aria-label="Close account window">×</button>
    <div class="auth-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="m5 24 15-19 15 19-7 11H12L5 24Z" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="m11 24 9-12 9 12-9 7-9-7Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></div>
    <div class="kicker">SAI / Account</div><h2 id="${mode}-title">${view.title}</h2><p class="auth-lead">${view.lead}</p>
    ${mode === 'signup' ? '<p class="selected-plan" hidden></p>' : ''}
    <form class="auth-form">${fields}${mode === 'login' ? '<button class="forgot-link" type="button" data-auth-switch="reset">Forgot password?</button>' : ''}
      <button class="button primary auth-submit" type="submit">${view.submit} <span aria-hidden="true">→</span></button>
    </form>
    <a class="button primary auth-handoff" hidden>Continue to account page <span aria-hidden="true">↗</span></a>
    ${mode !== 'reset' ? '<div class="auth-divider"><span>or</span></div><button class="button secondary google-button" type="button"><span class="google-g" aria-hidden="true">G</span> Continue with Google</button>' : ''}
    <p class="auth-status" role="status" aria-live="polite"></p><p class="auth-footer">${footer}</p>
    <p class="auth-preview">Preview window · Account service not connected</p>`;
  document.body.appendChild(modal);
  authDialogs[mode] = modal;
  modal.querySelector('.close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const box = modal.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) modal.close();
  });
  modal.addEventListener('close', () => {
    modal.querySelectorAll('input[type="password"], input[data-password]').forEach(input => { input.value = ''; input.type = 'password'; });
    modal.querySelectorAll('.password-toggle').forEach(button => { button.textContent = 'Show'; button.setAttribute('aria-pressed', 'false'); button.setAttribute('aria-label', 'Show password'); });
    modal.querySelector('.auth-status').textContent = '';
  });
  modal.querySelectorAll('.password-toggle').forEach(button => button.addEventListener('click', () => {
    const input = button.previousElementSibling;
    input.dataset.password = 'true';
    const visible = input.type === 'password';
    input.type = visible ? 'text' : 'password';
    button.textContent = visible ? 'Hide' : 'Show';
    button.setAttribute('aria-pressed', String(visible));
    button.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
  }));
  modal.querySelectorAll('[data-auth-switch]').forEach(button => button.addEventListener('click', () => {
    modal.close();
    openAuth(button.dataset.authSwitch, chosenPlan);
  }));
  modal.querySelector('.google-button')?.addEventListener('click', () => {
    if (config.googleUrl?.trim()) window.location.assign(config.googleUrl.trim());
    else modal.querySelector('.auth-status').textContent = 'Google sign-in is not connected in this preview.';
  });
  modal.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    const confirm = modal.querySelector('#signup-confirm');
    if (confirm && confirm.value !== modal.querySelector('#signup-password').value) {
      modal.querySelector('.auth-status').textContent = 'The passwords do not match.';
      confirm.focus();
      return;
    }
    modal.querySelectorAll('input[type="password"], input[data-password]').forEach(input => { input.value = ''; });
    modal.querySelector('.auth-status').textContent = 'This is a preview. No account request was sent.';
  });
}
function openAuth(mode, plan = null) {
  if (pricingDialog.open) pricingDialog.close();
  if (actionDialog.open) actionDialog.close();
  Object.values(authDialogs).forEach(dialog => { if (dialog.open) dialog.close(); });
  chosenPlan = plan;
  const modal = authDialogs[mode];
  const destination = (mode === 'login' ? config.loginUrl : mode === 'signup' ? config.signupUrl : config.resetUrl)?.trim();
  const handoff = modal.querySelector('.auth-handoff');
  modal.querySelector('.auth-form').hidden = Boolean(destination);
  handoff.hidden = !destination;
  if (destination) {
    const url = new URL(destination, window.location.href);
    if (mode === 'signup' && plan) url.searchParams.set('plan', plan.id);
    handoff.href = url.href;
  }
  modal.querySelector('.auth-preview').textContent = destination ? 'SAI account' : 'Preview window · Account service not connected';
  const badge = modal.querySelector('.selected-plan');
  if (badge) {
    badge.hidden = !plan;
    badge.textContent = plan ? `Selected plan · ${plan.name} (${plan.price})` : '';
  }
  modal.showModal();
}
