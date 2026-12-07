import { iconShapes } from '../src/utils/icons.js';

// The site's authored SVG icons (decorative; the label beside them names the action).
export default function Icon({ name }) {
  return (
    <span className="icon-wrap" style={{ display: 'contents' }}>
      <svg className="icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        {iconShapes(name).map(([Shape, attributes], index) => <Shape key={index} {...attributes} />)}
      </svg>
    </span>
  );
}
