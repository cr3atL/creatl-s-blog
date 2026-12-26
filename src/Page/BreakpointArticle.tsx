import Markdown, { type Components } from 'react-markdown';
import ArticleReader, { ArticleReference } from '../components/ArticleReader';
import { breakpoint, markdown } from '../articles/breakpoint';
import { lookupReference, referenceId } from '../articles/breakpoint/references';
import { PreviewPhotoCredits } from '../articles/breakpoint/previewPhotos';

const photos = import.meta.glob<string>('../articles/breakpoint/*.webp', {
  eager: true, import: 'default',
});
// Reserve space before lazy images load so the reading position stays stable.
const photoHeights: Record<string, number> = {
  'upstairs.webp': 746, 'python.webp': 700, 'episode-48.webp': 840, 'donkey.webp': 746,
};

const components: Components = {
  a({ href, children }) {
    if (href === './index.md') return <ArticleReference href="#article-top" reference="self">{children}</ArticleReference>;
    const reference = href && referenceId(href);
    if (href && reference) {
      const target = reference.startsWith('site:') ? href : import.meta.env.BASE_URL + 'wiki/#' + reference;
      return <ArticleReference href={target} reference={reference}>{children}</ArticleReference>;
    }
    return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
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
  return (
    <ArticleReader date={breakpoint.date} initialReference="p1396233" lookup={lookupReference}>
      <Markdown components={components} skipHtml>{markdown}</Markdown>
      <PreviewPhotoCredits />
    </ArticleReader>
  );
}
