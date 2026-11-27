import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowUp, Bot, Check, CircleAlert, Square, User } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/common/page-header"
import { EmptyState } from "@/components/common/empty-state"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { MarkdownContent } from "@/components/common/markdown-content"
import { sendAgentMessage, stepLabel } from "@/services/agent"
import { cn } from "@/lib/utils"
import type { ChatMessage } from "@/types"

const SUGGESTIONS = [
  "How's my pipeline looking?",
  "What follow-ups are overdue?",
  "Add an application: Backend Intern at Zoho, remote internship, INR 40000/month",
  "Which resume version did I use for my last interview?",
]

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user"
  return (
    <div
      className={cn(
        "flex gap-2.5",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      {!isUser && (
        <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60 text-muted-foreground">
          <Bot className="size-4" />
        </div>
      )}
      <div
        className={cn(
          "max-w-[85%] space-y-2 rounded-xl px-3.5 py-2.5 text-[13px] leading-6 sm:max-w-[75%]",
          isUser
            ? "bg-primary text-primary-foreground"
            : "border border-border bg-card"
        )}
      >
        {message.steps && message.steps.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {message.steps.map((step, index) => (
              <span
                key={index}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium",
                  step.ok
                    ? "border-border bg-muted/60 text-muted-foreground"
                    : "border-destructive/30 bg-destructive/10 text-destructive"
                )}
              >
                {step.ok ? <Check className="size-3" /> : <CircleAlert className="size-3" />}
                {stepLabel(step.tool)}
              </span>
            ))}
          </div>
        )}
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <MarkdownContent content={message.content} />
        )}
      </div>
      {isUser && (
        <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60 text-muted-foreground">
          <User className="size-4" />
        </div>
      )}
    </div>
  )
}

export function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [pending, setPending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
  }, [messages, pending])

  const history = useMemo(
    () =>
      messages
        .filter((message) => message.content.trim())
        .slice(-12)
        .map(({ role, content }) => ({ role, content })),
    [messages]
  )

  async function submit(text?: string) {
    const message = (text ?? input).trim()
    if (!message || pending) return

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: message,
    }
    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setPending(true)

    try {
      const reply = await sendAgentMessage(message, history)
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: reply.reply,
          steps: reply.steps,
        },
      ])
    } catch (error) {
      const description =
        error instanceof Error ? error.message : "Something went wrong"
      toast.error("Assistant unavailable", { description })
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: `Sorry, I couldn't answer that. ${description}`,
        },
      ])
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col gap-4 sm:h-[calc(100vh-6rem)]">
      <PageHeader
        title="Assistant"
        description="Ask about your pipeline or add applications in plain language."
      />

      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto rounded-xl border border-border bg-card p-4"
      >
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <EmptyState
              icon={Bot}
              title="Nothing asked yet"
              description="It reads your real data and can add applications for you. Try one of these:"
              className="py-10"
              action={
                <div className="flex flex-col items-start gap-1.5">
                  {SUGGESTIONS.map((suggestion) => (
                    <Button
                      key={suggestion}
                      variant="outline"
                      size="sm"
                      className="h-auto justify-start px-3 py-1.5 text-left text-xs font-normal"
                      onClick={() => void submit(suggestion)}
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              }
            />
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {pending && (
              <div className="flex items-center gap-2.5">
                <div className="flex size-7 items-center justify-center rounded-lg border border-border bg-muted/60 text-muted-foreground">
                  <Bot className="size-4" />
                </div>
                <span className="mt-2 flex items-center gap-1">
                  {[0, 1, 2].map((index) => (
                    <span
                      key={index}
                      className="typing-dot size-1.5 rounded-full bg-muted-foreground"
                      style={{ animationDelay: `${index * 160}ms` }}
                    />
                  ))}
                </span>
                <span className="text-[12px] text-muted-foreground">
                  Checking your data…
                </span>
              </div>
            )}
          </>
        )}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          void submit()
        }}
        className="relative rounded-xl border border-border bg-card p-2"
      >
        <Textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault()
              void submit()
            }
          }}
          placeholder="Ask about your pipeline, or add an application"
          rows={2}
          className="resize-none border-0 shadow-none focus-visible:ring-0"
          maxLength={8000}
        />
        <div className="flex items-center justify-between px-1.5 pb-0.5">
          <span className="text-[10px] text-muted-foreground">
            Enter to send · Shift+Enter for a new line
          </span>
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || pending}
            aria-label={pending ? "Stop" : "Send message"}
          >
            {pending ? (
              <Square className="size-3.5" />
            ) : (
              <ArrowUp className="size-3.5" />
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
