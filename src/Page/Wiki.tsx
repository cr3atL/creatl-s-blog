import { useLayoutEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { wikiEntries } from '../articles/wiki';
import '../styles/pages/wiki.css';

export default function Wiki() {
  const { hash, search } = useLocation();
  const entry = wikiEntries().get(hash.slice(1));
  const content = useRef<HTMLDivElement>(null);
  const upstairs = entry?.dataset.post === 'mute-upstairs' ||
    new URLSearchParams(search).get('from') === 'mute-upstairs';

  useLayoutEffect(() => {
    if (entry) content.current?.replaceChildren(entry.cloneNode(true));
    const heading = entry?.querySelector('h1')?.textContent || '随笔参考资料';
    document.title = `[${heading}]creatL'sblog`;
  }, [entry]);

  return <div className="content-page wiki-page" data-motion-section>
    {entry ? <div ref={content} /> : <>
      <h1>随笔参考资料</h1>
      <p>请从随笔中的链接打开对应词条。</p>
    </>}
    {entry && !entry.classList.contains('photo') && <p className="license">
      据中文维基百科贡献者的条目摘编 · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
    </p>}
    <Link className="back" to={upstairs ? '/article/mute-upstairs' : '/article/breakpoint'}>← 返回随笔</Link>
  </div>;
}
