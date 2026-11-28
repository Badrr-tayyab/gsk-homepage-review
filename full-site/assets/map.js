document.querySelectorAll('.gsk-atlas').forEach(section => {
  const controls = [...section.querySelectorAll('[data-location]')];
  const detail = section.querySelector('.atlas-detail');
  const node = (tag, value) => {
    const item = document.createElement(tag);
    item.textContent = value;
    return item;
  };
  function select(trigger) {
    const entry = JSON.parse(trigger.dataset.location);
    controls.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.location === trigger.dataset.location)));
    const close = node('button', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close location details');
    close.addEventListener('click', () => {
      detail.hidden = true;
      controls.forEach(button => button.setAttribute('aria-pressed', 'false'));
      trigger.focus({ preventScroll: true });
    });
    const fields = document.createElement('dl');
    for (const suffix of ['', '2']) {
      const value = entry['figure' + suffix];
      const label = entry['label' + suffix];
      const period = entry['period' + suffix];
      if (value && label) {
        const metric = document.createElement('div');
        metric.append(node('dt', period ? label + ' · ' + period : label), node('dd', value));
        fields.append(metric);
      }
    }
    detail.replaceChildren(close, node('p', entry.area), node('h3', entry.title), node('p', entry.description));
    if (fields.children.length) detail.append(fields);
    detail.hidden = false;
  }
  controls.forEach(button => button.addEventListener('click', () => select(button)));
  if (controls[0]) select(controls[0]);
});
