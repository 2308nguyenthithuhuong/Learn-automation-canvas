// Row actions: the action menu (allowed actions carry an `Action_<id>` id; withheld ones are
// padlocked text), the action dialog (spinner first — Submit is visible but does nothing until the
// form arrives), inline rejections, an "Are you sure?" confirmation, and toasts when the
// background job finishes.
import { emit, h, scenario, sleep } from '../../app.js';
import { api } from '../../client.js';
import { modal, toast } from './common.js';

export async function openActionMenu(id, key) {
  const list = h('div.action-select', {}, h('div.empty-state', {}, 'Loading…'));
  const { close } = modal('action-menu', `Actions for ${key}`, list);
  emit('actionMenuOpened', { key });
  await sleep(300);
  const { body } = await api(`/api/ops/orders/${id}/actions`);
  const actions = body?.value ?? [];
  const allowed = actions.filter((a) => a.allowed);
  list.replaceChildren(
    allowed.length ? null : h('h3', { style: 'margin:4px 0 8px;font-size:15px' }, 'No available actions'),
    ...actions.map((a) => a.allowed
      ? h(`button.action-menu__item#Action_${a.id}`, { onClick: () => { close(); openActionDialog(a, id, key); } }, a.label)
      : h('div.action-select__locked.action-menu__locked', {}, `🔒 ${a.label}`)),
  );
}

async function openActionDialog(action, id, key) {
  const body = h('div.action-layout', {}, h('div.action-layout__loading', { style: 'padding:30px;text-align:center' }, '⏳ Loading form…'));
  const error = h('div.action-layout__error', { role: 'alert', style: 'color:#b42318;margin-top:8px' });
  const values = {};
  let formReady = false;
  const submit = h('button.btn.btn-primary', { onClick: () => formReady && trySubmit() }, 'Submit');
  const { close } = modal('action-dialog', action.label, h('div', {}, body, error), [h('button.btn', { onClick: () => close() }, 'Cancel'), submit]);
  emit('actionDialogOpened', { action: action.id, key });

  await sleep(Number(scenario.formDelayMs ?? 600));
  const { body: form } = await api(`/api/ops/actions/${action.id}/form`);
  body.replaceChildren(...(form?.fields ?? []).map(field));
  if (!form?.fields?.length) body.append(h('p', {}, `Run "${action.label}" on ${key}?`));
  formReady = true;

  function field(f) {
    const label = h('label', { style: 'display:block;font-weight:600;margin:8px 0 4px' }, f.label + (f.required ? ' *' : ''));
    let control;
    if (f.type === 'text' || f.type === 'date') {
      control = h('input.form-control', { type: 'text', placeholder: f.type === 'date' ? 'YYYY-MM-DD' : '', 'aria-label': f.label, style: 'width:100%;padding:5px 8px' });
      control.addEventListener('input', () => { values[f.label] = control.value; });
    } else if (f.type === 'checkbox') {
      control = h('input', { type: 'checkbox', 'aria-label': f.label });
      control.addEventListener('change', () => { values[f.label] = control.checked; });
    } else {
      const toggle = h('button.btn.dropdown-toggle#button-basic', { type: 'button' }, 'Select…');
      const wrap = h('lib-dropdown.dropdown', {}, toggle);
      toggle.addEventListener('click', () => {
        const open = wrap.querySelector('.dropdown-menu');
        if (open) return open.remove();
        wrap.append(h('div.dropdown-menu', {}, f.options.map((o) => h('div.dropdown-item', { onClick: () => { values[f.label] = o; toggle.textContent = o; wrap.querySelector('.dropdown-menu')?.remove(); } }, o))));
      });
      control = wrap;
    }
    return h('div.action-field', { 'data-label': f.label }, label, control);
  }

  async function trySubmit() {
    error.textContent = '';
    const check = await api(`/api/ops/actions/${action.id}/validate`, { method: 'POST', body: { orderId: id, fields: values } });
    if (check.status !== 200) { error.textContent = check.body?.error ?? 'Rejected'; emit('actionRejected', { action: action.id, key, reason: error.textContent }); return; }
    const confirmBox = modal('confirm-dialog', 'Are you sure?', h('p', {}, `${action.label} — ${key}`), [
      h('button.btn', { onClick: () => confirmBox.close() }, 'No'),
      h('button.btn.btn-primary', { onClick: () => run(confirmBox) }, 'Yes'),
    ]);
  }

  async function run(confirmBox) {
    confirmBox.close();
    const { status, body: job } = await api(`/api/ops/actions/${action.id}/run`, { method: 'POST', body: { orderId: id, fields: values } });
    if (status !== 202) { error.textContent = job?.error ?? 'Refused'; return; }
    close();
    emit('actionSubmitted', { action: action.id, key, fields: values });
    toast('The action has been validated and is being processed');
    for (let i = 0; i < 60; i += 1) {
      await sleep(300);
      const { body: state } = await api(`/api/ops/jobs/${job.jobId}`);
      if (state?.status === 'done') { toast(state.message); emit('actionDone', { action: action.id, key }); return; }
    }
  }
}
