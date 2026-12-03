import React from 'react';
import {ExternalLink} from 'lucide-react';

function renderInline(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  // Match markdown links [label](url), inline `code`, and **bold**
  const regex = /(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|`([^`]+)`|\*\*([^*]+)\*\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    if (match[2] && match[3]) {
      parts.push(
        <a
          key={`link-${key++}`}
          href={match[3]}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-sky-700 underline decoration-sky-300 underline-offset-2 hover:text-sky-900"
        >
          <span>{match[2]}</span>
          <ExternalLink className="h-3 w-3 shrink-0" />
        </a>
      );
    } else if (match[4]) {
      parts.push(
        <code
          key={`code-${key++}`}
          className="ltr-code rounded bg-slate-100 px-1.5 py-0.5 text-[12px] font-medium text-slate-900"
        >
          {match[4]}
        </code>
      );
    } else if (match[5]) {
      parts.push(
        <strong key={`bold-${key++}`} className="font-semibold text-slate-950">
          {match[5]}
        </strong>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export const MarkdownReport: React.FC<{content: string}> = ({content}) => {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim().startsWith('```')) {
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLines = [];
      } else {
        inCodeBlock = false;
        elements.push(
          <pre
            key={`pre-${i}`}
            className="ltr-code my-3 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 p-3.5 text-xs text-sky-100"
          >
            {codeLines.join('\n')}
          </pre>
        );
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      elements.push(<div key={`sp-${i}`} className="h-2" />);
      continue;
    }

    if (trimmed.startsWith('### ')) {
      elements.push(
        <h4 key={`h3-${i}`} className="mt-4 mb-1.5 text-sm font-bold text-slate-900">
          {renderInline(trimmed.slice(4))}
        </h4>
      );
    } else if (trimmed.startsWith('## ')) {
      elements.push(
        <h3 key={`h2-${i}`} className="mt-5 mb-2 text-base font-bold text-slate-950">
          {renderInline(trimmed.slice(3))}
        </h3>
      );
    } else if (trimmed.startsWith('# ')) {
      elements.push(
        <h2 key={`h1-${i}`} className="mt-4 mb-2 text-lg font-bold text-slate-950">
          {renderInline(trimmed.slice(2))}
        </h2>
      );
    } else if (/^[-*]\s+/.test(trimmed)) {
      elements.push(
        <div key={`ul-${i}`} className="flex items-start gap-2 text-sm leading-relaxed text-slate-700">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
          <div className="flex-1">{renderInline(trimmed.replace(/^[-*]\s+/, ''))}</div>
        </div>
      );
    } else if (/^\d+\.\s+/.test(trimmed)) {
      const numMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
      elements.push(
        <div key={`ol-${i}`} className="flex items-start gap-2 text-sm leading-relaxed text-slate-700">
          <span className="min-w-[20px] font-semibold text-slate-900 tabular-nums">{numMatch?.[1]}</span>
          <div className="flex-1">{renderInline(numMatch?.[2] || trimmed)}</div>
        </div>
      );
    } else {
      elements.push(
        <p key={`p-${i}`} className="text-sm leading-relaxed text-slate-700">
          {renderInline(trimmed)}
        </p>
      );
    }
  }

  return <div className="space-y-1.5">{elements}</div>;
};
