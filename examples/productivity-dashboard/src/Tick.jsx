import { CircleCheck } from 'kubai-icons-react';

/** A real checkbox. The Kubai icon shows the state and plays when it changes. */
export default function Tick({ done, title, onClick }) {
  return (
    <span className="tick">
      <input type="checkbox" checked={done} onChange={onClick} aria-label={`${title}, done`} />
      <span className="tick-ring" aria-hidden="true" />
      <CircleCheck size={30} active={done} trigger="none" />
    </span>
  );
}
