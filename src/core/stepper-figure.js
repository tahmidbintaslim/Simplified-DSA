// Build the live controls without parsing HTML. Translated labels are text,
// not markup, and the motion row retains its existing DOM contract.
export function createStepperFigure(doc, total, words) {
  const element = (tag, className, attrs = {}, text) => {
    const node = doc.createElement(tag);
    node.className = className;
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, String(value));
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const live = element('figure', 'cells-figure cells-live');
  const row = element('div', 'motion-row');
  row.append(
    element('span', 'range-bracket is-hidden', { 'aria-hidden': 'true' }),
    element('div', 'array-row'),
    element('div', 'pointer-track', { 'aria-hidden': 'true' }),
  );
  const controls = element('div', 'cells-steps-controls');
  const prev = element('button', 'demo-button', {
    type: 'button', 'data-stepper': 'prev', 'aria-label': words.previous,
  }, words.back);
  const label = element('label', 'demo-scrub');
  label.append(
    element('span', 'sr-only', {}, words.label),
    element('input', '', { type: 'range', min: 1, max: total, step: 1, value: 1, 'data-stepper': 'scrub' }),
  );
  const next = element('button', 'demo-button is-primary', { type: 'button', 'data-stepper': 'next' }, words.next);
  controls.append(prev, label, next, element('span', 'cells-steps-count', { 'aria-hidden': 'true' }));
  live.append(row, element('figcaption', '', { 'aria-live': 'polite' }), controls);
  return live;
}
