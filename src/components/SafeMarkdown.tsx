import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { previewComponents } from './PreviewImage';
export default function SafeMarkdown({
  source,
}: {
  source: string;
  skipHtml?: boolean;
}) {
  return (
    <ReactMarkdown
      skipHtml
      remarkPlugins={[remarkGfm]}
      components={previewComponents}
    >
      {source}
    </ReactMarkdown>
  );
}
