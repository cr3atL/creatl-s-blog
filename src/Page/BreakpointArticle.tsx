import Markdown, { type Components } from 'react-markdown';
import ArticleReader from '../components/ArticleReader';
import { breakpoint, markdown } from '../articles/breakpoint';
import { lookupReference } from '../articles/breakpoint/references';
import ResponsiveLayout from '../components/ResponsiveLayout';

const photos = import.meta.glob<string>('../articles/breakpoint/*.webp', {
  eager: true, import: 'default',
});
// Reserve space before lazy images load so the reading position stays stable.
const photoHeights: Record<string, number> = {
  'upstairs.webp': 746, 'python.webp': 700, 'episode-48.webp': 840, 'donkey.webp': 746,
};

const components: Components = {
  a({ href, children }) {
    if (href === './index.md') return <a href="#article-top">{children}</a>;
    const reference = href?.match(/^https:\/\/cr3atl\.github\.io\/creatl-s-blog\/wiki\/#([\w-]+)$/i)?.[1];
    return <a href={href} data-reference={reference} target="_blank" rel="noopener noreferrer">{children}</a>;
  },
  p({ node, children }) {
    const image = node?.children[0];
    if (node?.children.length === 1 && image?.type === 'element' && image.tagName === 'img') {
      const { src, alt, title } = image.properties;
      const file = String(src).replace(/^\.\//, '');
      const url = photos['../articles/breakpoint/' + file];
      return <figure>
        <img src={url} alt={String(alt)} width={1120} height={photoHeights[file]} loading="lazy" decoding="async" />
        {title && <figcaption>{String(title)}</figcaption>}
      </figure>;
    }
    return <p>{children}</p>;
  },
};

export default function BreakpointArticle() {
  return <ResponsiveLayout blog>
    <ArticleReader date={breakpoint.date} initialReference="p1396233" lookup={lookupReference}>
      <Markdown components={components} skipHtml>{markdown}</Markdown>
    </ArticleReader>
  </ResponsiveLayout>;
}
