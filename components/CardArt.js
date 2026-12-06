import { glyphShapes } from '../src/utils/card-glyphs.js';

/**
 * The banner on a hub card: layered waves in the topic's hue with a small
 * drawing of the structure itself on a frosted tile, so a card shows what
 * the topic looks like before it is opened. Pure SVG, drawn on the server.
 * The waves drift apart on hover (see .card-art in style.css).
 */

// One hue per topic, spread around the wheel so neighbours differ.
const HUES = {
  'arrays-and-strings': 222, 'linked-lists': 172, 'stacks-and-queues': 268, 'hash-tables': 32,
  'binary-search-trees': 142, 'big-o': 338, 'binary-search': 204, sorting: 48,
  'graph-traversal': 286, 'two-pointers': 14, 'sliding-window': 190, 'fast-and-slow-pointers': 252,
  'prefix-sums': 96, heaps: 356, tries: 158, 'dynamic-programming': 236,
};

export const cardHue = (topic) => Object.hasOwn(HUES, topic) ? HUES[topic] : 222;

export default function CardArt({ topic, tab }) {
  return (
    <span className="card-art" style={{ '--hue': cardHue(topic) }} aria-hidden="true">
      <svg className="card-waves" viewBox="0 0 320 120" preserveAspectRatio="none">
        <path className="wave w1" d="M0 46C54 22 96 62 160 44s110-30 160-6v82H0Z" />
        <path className="wave w2" d="M0 70c48-18 92 14 150 2s112-34 170-10v58H0Z" />
        <path className="wave w3" d="M0 92c60-20 100 10 164 0s104-22 156-8v36H0Z" />
      </svg>
      <span className="card-tile">
        <svg viewBox="0 0 72 44">
          {glyphShapes(topic).map(([Shape, attributes], index) => <Shape key={index} {...attributes} />)}
        </svg>
      </span>
      {tab ? <span className="card-tab">{tab}</span> : null}
    </span>
  );
}
