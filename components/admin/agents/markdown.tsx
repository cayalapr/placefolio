'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export function Markdown({ children }: { children: string }) {
  return (
    <div className="space-y-3 text-[15px] leading-relaxed [&_a]:underline [&_a]:underline-offset-2">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: (p) => <h3 className="text-lg font-semibold" {...p} />,
          h2: (p) => <h3 className="text-base font-semibold" {...p} />,
          h3: (p) => <h4 className="font-semibold" {...p} />,
          ul: (p) => <ul className="list-disc space-y-1 pl-5" {...p} />,
          ol: (p) => <ol className="list-decimal space-y-1 pl-5" {...p} />,
          a: (p) => <a target="_blank" rel="noopener noreferrer" {...p} />,
          code: (p) => <code className="rounded bg-sand px-1 py-0.5 text-[13px]" {...p} />,
          table: (p) => (
            <div className="overflow-x-auto rounded-xl border border-sand">
              <table className="w-full text-sm" {...p} />
            </div>
          ),
          th: (p) => <th className="border-b border-sand bg-surface-alt px-3 py-2 text-left font-semibold" {...p} />,
          td: (p) => <td className="border-b border-sand px-3 py-2 align-top" {...p} />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
