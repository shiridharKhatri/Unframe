import { useState } from 'react';
import { letter, treks } from './content.js';

/** Walk, month and people. A month that the chosen walk does not run in changes to one that it does. */
export function useRequest(first = 'manaslu') {
  const [request, set] = useState({ trek: first, month: 'October', people: 2 });
  const trek = treks.find((t) => t.id === request.trek);
  return {
    ...request,
    chosen: trek,
    text: letter(request),
    total: trek.price * request.people,
    choose: (id) => set((r) => ({ ...r, trek: id, month: treks.find((t) => t.id === id).months.includes(r.month) ? r.month : treks.find((t) => t.id === id).months[0] })),
    setMonth: (month) => set((r) => ({ ...r, month })),
    setPeople: (n) => set((r) => ({ ...r, people: Math.min(8, Math.max(1, n)) })),
    /** Nothing is sent. The text goes to the clipboard, for an email. */
    copy: () => navigator.clipboard.writeText(letter(request)),
  };
}
