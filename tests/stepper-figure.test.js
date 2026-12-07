import assert from 'node:assert/strict';
import test from 'node:test';
import { createStepperFigure } from '../src/core/stepper-figure.js';

// A minimal DOM double deliberately provides no HTML parsing APIs.
const doc = {
  createElement(tag) {
    return {
      tag, className: '', attrs: {}, children: [], textContent: '',
      setAttribute(name, value) { this.attrs[name] = value; },
      append(...children) { this.children.push(...children); },
      set innerHTML(_) { throw new Error('Unexpected HTML parsing'); },
      insertAdjacentHTML() { throw new Error('Unexpected HTML parsing'); },
    };
  },
};

test('stepper preserves the motion row, accessible controls and range bounds', () => {
  const figure = createStepperFigure(doc, 3, {
    previous: 'Previous step', back: 'Back', next: 'Next', label: 'Worked example step',
  });
  assert.equal(figure.className, 'cells-figure cells-live');
  const [row, caption, controls] = figure.children;
  assert.equal(row.className, 'motion-row');
  assert.deepEqual(row.children.map(node => node.className), [
    'range-bracket is-hidden', 'array-row', 'pointer-track',
  ]);
  assert.equal(caption.attrs['aria-live'], 'polite');
  const [prev, label, next, count] = controls.children;
  assert.deepEqual(prev.attrs, { type: 'button', 'data-stepper': 'prev', 'aria-label': 'Previous step' });
  assert.equal(label.children[0].textContent, 'Worked example step');
  assert.deepEqual(label.children[1].attrs, {
    type: 'range', min: '1', max: '3', step: '1', value: '1', 'data-stepper': 'scrub',
  });
  assert.equal(next.attrs['data-stepper'], 'next');
  assert.equal(count.attrs['aria-hidden'], 'true');
});

test('translation strings containing markup remain literal labels and attribute values', () => {
  const markup = '<img src=x onerror=alert(1)>';
  const attribute = 'Previous" onclick="alert(1)';
  const figure = createStepperFigure(doc, 2, {
    previous: attribute, back: markup, next: markup, label: markup,
  });
  const [prev, label, next] = figure.children[2].children;
  assert.equal(prev.textContent, markup);
  assert.equal(next.textContent, markup);
  assert.equal(label.children[0].textContent, markup);
  assert.equal(prev.attrs['aria-label'], attribute);
  assert.equal(prev.attrs.onclick, undefined);
  assert.equal(prev.children.length, 0);
  assert.equal(next.children.length, 0);
});
