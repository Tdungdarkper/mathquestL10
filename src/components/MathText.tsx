import { useEffect, useMemo, useState } from 'react';

declare global {
  interface Window {
    katex?: {
      renderToString: (
        tex: string,
        options?: { displayMode?: boolean; throwOnError?: boolean; strict?: boolean }
      ) => string;
    };
  }
}

interface Segment {
  type: 'text' | 'inline' | 'block' | 'bold';
  content: string;
}

function tokenizeMathAndBold(input: string): Segment[] {
  const segments: Segment[] = [];
  // Match $$...$$, $...$, or **...**
  const regex = /(\$\$[\s\S]+?\$\$|\$[^$]+?\$|\*\*[^*]+?\*\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', content: input.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({ type: 'block', content: token.slice(2, -2) });
    } else if (token.startsWith('$') && token.endsWith('$')) {
      segments.push({ type: 'inline', content: token.slice(1, -1) });
    } else if (token.startsWith('**') && token.endsWith('**')) {
      segments.push({ type: 'bold', content: token.slice(2, -2) });
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < input.length) {
    segments.push({ type: 'text', content: input.slice(lastIndex) });
  }
  return segments;
}

interface MathTextProps {
  text: string;
  className?: string;
}

export function MathText({ text, className = '' }: MathTextProps) {
  const [katexReady, setKatexReady] = useState<boolean>(() =>
    typeof window !== 'undefined' && Boolean(window.katex)
  );

  useEffect(() => {
    if (katexReady) return;
    const timer = window.setInterval(() => {
      if (window.katex) {
        setKatexReady(true);
        window.clearInterval(timer);
      }
    }, 60);
    return () => window.clearInterval(timer);
  }, [katexReady]);

  const segments = useMemo(() => tokenizeMathAndBold(text), [text]);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.type === 'text') {
          return <span key={idx}>{seg.content}</span>;
        }
        if (seg.type === 'bold') {
          return (
            <strong key={idx} className="font-semibold text-amber-200">
              {seg.content}
            </strong>
          );
        }
        if (katexReady && window.katex) {
          try {
            const html = window.katex.renderToString(seg.content, {
              displayMode: seg.type === 'block',
              throwOnError: false,
              strict: false,
            });
            return (
              <span
                key={idx}
                className={seg.type === 'block' ? 'block my-2' : 'inline-block align-baseline mx-0.5'}
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } catch {
            return (
              <code key={idx} className="font-mono text-amber-300">
                {seg.content}
              </code>
            );
          }
        }
        return (
          <code key={idx} className="font-mono text-amber-300">
            {seg.content}
          </code>
        );
      })}
    </span>
  );
}
