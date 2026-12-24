import { copyButton } from '@motion/micro.js';
import { useMotion } from '@motion/react.js';
import { Copy as CopyIcon } from 'kubai-icons-react/line';

/** A command with a button that really copies it. */
export default function Copy({ text, name = 'command', children }) {
  const button = useMotion((node) => copyButton(node, { text: () => text }), [text]);
  return (
    <div className="copy">
      <pre tabIndex={0} aria-label={name}><code>{children ?? text}</code></pre>
      <button type="button" ref={button}>
        <CopyIcon size={22} trigger="parent" aria-hidden="true" />
        <span data-label="">Copy</span>
      </button>
    </div>
  );
}
