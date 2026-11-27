import { memo } from "react"
import ReactMarkdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import { cn } from "@/lib/utils"

/**
 * Renders assistant replies as markdown, styled to match the app's
 * compact typographic scale. Links open in a new tab so documents
 * don't navigate away from the chat.
 */
const components: Components = {
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-medium underline underline-offset-2 hover:opacity-80"
    >
      {children}
    </a>
  ),
  ol: ({ children }) => (
    <ol className="ml-4 list-decimal space-y-1">{children}</ol>
  ),
  ul: ({ children }) => (
    <ul className="ml-4 list-disc space-y-1">{children}</ul>
  ),
  li: ({ children }) => <li className="leading-6 marker:text-muted-foreground">{children}</li>,
  p: ({ children }) => <p className="leading-6">{children}</p>,
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-border pl-3 text-muted-foreground">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-2 border-border" />,
  table: ({ children }) => (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full border-collapse text-left text-[12px]">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-muted/40 text-[11px] text-muted-foreground">
      {children}
    </thead>
  ),
  th: ({ children }) => (
    <th className="border-b border-border px-2.5 py-1.5 font-medium">{children}</th>
  ),
  td: ({ children }) => (
    <td className="border-b border-border px-2.5 py-1.5 last:border-b-0">{children}</td>
  ),
  tr: ({ children }) => <tr>{children}</tr>,
}

function MarkdownContentImpl({
  content,
  className,
}: {
  content: string
  className?: string
}) {
  return (
    <div
      className={cn(
        "space-y-2 [&_h1]:text-[15px] [&_h1]:font-medium [&_h1]:tracking-[-0.01em] [&_h2]:text-[14px] [&_h2]:font-medium [&_h2]:tracking-[-0.01em] [&_h3]:text-[13px] [&_h3]:font-medium [&_code]:rounded [&_code]:bg-muted/70 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[12px] [&_code:not(pre_code)]:border [&_code:not(pre_code)]:border-border [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-border [&_pre]:bg-muted/40 [&_pre]:p-2.5 [&_pre_code]:border-0 [&_pre_code]:bg-transparent [&_pre_code]:p-0",
        className
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  )
}

export const MarkdownContent = memo(MarkdownContentImpl)
