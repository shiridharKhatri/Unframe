import { marked } from 'marked';
import { useEffect, useMemo, useRef, useState } from 'react';

// The same files as in docs/, so this page cannot drift from the repository.
const files = import.meta.glob('../../docs/*.md', { query: '?raw', import: 'default', eager: true });
const order = ['quick-start', 'installation', 'compatibility', 'commands', 'configuration', 'design-engine', 'design-memory', 'motion-engine', 'parallax', 'kubai-icons', 'quality', 'frameworks', 'examples', 'troubleshooting', 'faq', 'architecture', 'decisions'];
const pages = order.flatMap((id) => {
  const text = files[`../../docs/${id}.md`];
  return text ? [{ id, title: text.match(/^# (.+)$/m)?.[1] ?? id, text }] : [];
});
const fromHash = () => pages.find((p) => location.hash === `#manual-${p.id}`);

export default function Manual() {
  const [page, setPage] = useState(() => fromHash() ?? pages[0]);
  const top = useRef(null);
  // headings move down one level, links between the files stay inside this reader
  const html = useMemo(() => {
    const body = marked.parse(page.text.replace(/^# .+\n/, '').replace(/```mermaid\n[\s\S]*?```\n/g, '')).replace(/<(\/?)h([2-4])/g, (_, end, n) => `<${end}h${Number(n) + 1}`).replaceAll('<pre>', '<pre tabindex="0">').replaceAll('<table>', '<div class="table" tabindex="0" role="region" aria-label="Table"><table>').replaceAll('</table>', '</table></div>');
    return body.replace(/href="(?:\.\/)?([a-z-]+)\.md(?:#[^"]*)?"/g, (all, id) => (pages.some((p) => p.id === id) ? `href="#manual-${id}"` : all)).replace(/<a href="(?:\.\.\/|#(?!manual-))[^"]*">(.*?)<\/a>/g, '$1');
  }, [page]);
  useEffect(() => {
    const open = () => {
      const next = fromHash();
      if (!next) return;
      setPage(next);
      top.current?.scrollIntoView();
      top.current?.focus({ preventScroll: true });
    };
    open();
    addEventListener('hashchange', open);
    return () => removeEventListener('hashchange', open);
  }, []);
  return (
    <section className="manual" id="manual" aria-label="Manual">
      <nav aria-label="Manual">
        {pages.map((p) => <a key={p.id} id={`manual-${p.id}`} href={`#manual-${p.id}`} aria-current={p === page ? 'page' : undefined}>{p.title}</a>)}
      </nav>
      <article>
        <h2 ref={top} tabIndex={-1}>{page.title}</h2>
        {/* our own files, bundled at build time */}
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </article>
    </section>
  );
}
