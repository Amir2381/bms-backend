import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import axios from 'axios'
import ReactMarkdown, { type Components } from 'react-markdown'
import {
    AlertCircle,
    Bot,
    Building2,
    Loader2,
    MessageSquareText,
    Send,
    Sparkles,
    Trash2,
    User as UserIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAIChat, useAIInsights } from '@/hooks/useAIAssistant'
import { useBranches } from '@/hooks/useBranches'
import { useAuthStore } from '@/store/authStore'
import type { ChatMessage } from '@/types/ai'
import { formatPersianDate } from '@/utils/format'
import { getApiErrorMessage } from '@/utils/error'
import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/utils'

const ADMIN_SUGGESTIONS = [
    'پرفروش‌ترین محصول من چیست؟',
    'عملکرد شعب در ماه اخیر چطور بوده؟',
    'حاشیه سود فعلی ما چقدر است؟',
    'بهترین فروشندگان و مشتریان ما چه کسانی هستند؟',
]

const SALESPERSON_SUGGESTIONS = [
    'پرفروش‌ترین محصول من چیست؟',
    'حاشیه سود فعلی ما چقدر است؟',
    'خلاصه وضعیت فروش ۳۰ روز اخیر چطور بوده؟',
    'بهترین مشتریان شعبه ما چه کسانی هستند؟',
]

const markdownComponents: Components = {
    h1: ({ children }) => (
        <h1 className="text-lg font-bold text-slate-900 mt-4 mb-2 first:mt-0">
            {children}
        </h1>
    ),
    h2: ({ children }) => (
        <h2 className="text-base font-bold text-slate-900 mt-4 mb-2 first:mt-0">
            {children}
        </h2>
    ),
    h3: ({ children }) => (
        <h3 className="text-sm font-bold text-slate-900 mt-4 mb-1.5 pb-1 border-b border-slate-200 first:mt-0">
            {children}
        </h3>
    ),
    p: ({ children }) => (
        <p className="text-sm leading-7 text-slate-700 mb-2.5 last:mb-0">
            {children}
        </p>
    ),
    ul: ({ children }) => (
        <ul className="list-disc pr-5 space-y-1.5 text-sm leading-7 text-slate-700 mb-3 last:mb-0">
            {children}
        </ul>
    ),
    ol: ({ children }) => (
        <ol className="list-decimal pr-5 space-y-1.5 text-sm leading-7 text-slate-700 mb-3 last:mb-0">
            {children}
        </ol>
    ),
    li: ({ children }) => <li className="leading-7">{children}</li>,
    strong: ({ children }) => (
        <strong className="font-bold text-slate-900">{children}</strong>
    ),
    blockquote: ({ children }) => (
        <blockquote className="border-r-4 border-primary/40 bg-slate-50 pr-3 py-1.5 my-2 text-slate-600 rounded-l-md">
            {children}
        </blockquote>
    ),
    pre: ({ children }) => (
        <pre
            dir="ltr"
            className="my-2.5 overflow-x-auto rounded-lg bg-slate-900 p-3 text-left text-xs text-slate-100 font-mono"
        >
            {children}
        </pre>
    ),
    code: ({ children }) => (
        <code
            dir="ltr"
            className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-xs text-slate-800 [pre_&]:bg-transparent [pre_&]:p-0 [pre_&]:text-slate-100"
        >
            {children}
        </code>
    ),
    hr: () => <hr className="my-3 border-slate-200" />,
}

const getAiErrorMessage = (error: unknown, fallback: string): string => {
    if (axios.isAxiosError(error) && error.response?.status === 429) {
        return 'تعداد درخواست‌های هوش مصنوعی از حد مجاز در دقیقه عبور کرده است. لطفاً کمی صبر کرده و دوباره تلاش کنید.'
    }
    return getApiErrorMessage(error, fallback)
}

const createMessageId = (): string => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID()
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export const AIAssistantPage = () => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    const [selectedBranchId, setSelectedBranchId] = useState<string>('all')
    const [insightsMarkdown, setInsightsMarkdown] = useState<string | null>(null)
    const [insightsGeneratedAt, setInsightsGeneratedAt] = useState<string | null>(null)
    const [insightsError, setInsightsError] = useState<string | null>(null)

    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [inputValue, setInputValue] = useState('')

    const messagesEndRef = useRef<HTMLDivElement | null>(null)

    const { data: branches = [], isLoading: isBranchesLoading } = useBranches()
    const generateInsights = useAIInsights()
    const sendChat = useAIChat()

    const branchParams = useMemo(
        () =>
            isAdmin && selectedBranchId !== 'all'
                ? { branch_id: Number(selectedBranchId) }
                : undefined,
        [isAdmin, selectedBranchId]
    )

    const quickSuggestions = isAdmin ? ADMIN_SUGGESTIONS : SALESPERSON_SUGGESTIONS

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, sendChat.isPending])

    const handleGenerateInsights = async () => {
        if (generateInsights.isPending) return

        setInsightsError(null)
        try {
            const response = await generateInsights.mutateAsync(branchParams)
            setInsightsMarkdown(response.markdown_content)
            setInsightsGeneratedAt(new Date().toISOString())
        } catch (error) {
            const message = getAiErrorMessage(
                error,
                'خطا در دریافت تحلیل هوشمند از سرور.'
            )
            setInsightsError(message)
            toast.error(message)
        }
    }

    const handleSendQuestion = async (rawQuery: string) => {
        const trimmed = rawQuery.trim()
        if (!trimmed || sendChat.isPending) return

        const userMessage: ChatMessage = {
            id: createMessageId(),
            role: 'user',
            content: trimmed,
            createdAt: new Date().toISOString(),
        }

        setMessages((prev) => [...prev, userMessage])
        setInputValue('')

        try {
            const response = await sendChat.mutateAsync({
                payload: { query: trimmed },
                params: branchParams,
            })

            const assistantMessage: ChatMessage = {
                id: createMessageId(),
                role: 'assistant',
                content: response.answer,
                createdAt: new Date().toISOString(),
            }
            setMessages((prev) => [...prev, assistantMessage])
        } catch (error) {
            const errorMessage = getAiErrorMessage(
                error,
                'خطا در دریافت پاسخ از دستیار هوشمند.'
            )
            toast.error(errorMessage)
            setMessages((prev) => [
                ...prev,
                {
                    id: createMessageId(),
                    role: 'assistant',
                    content: errorMessage,
                    createdAt: new Date().toISOString(),
                    isError: true,
                },
            ])
        }
    }

    const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        void handleSendQuestion(inputValue)
    }

    const handleClearChat = () => {
        if (sendChat.isPending) return
        setMessages([])
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <Sparkles className="h-6 w-6 text-violet-600" />
                        <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                            دستیار هوشمند تحلیل داده
                        </h2>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                        تولید گزارش تحلیلی مدیر مالی (AI CFO) و گفتگوی مستقیم با داده‌های واقعی فروش
                    </p>
                </div>

                {isAdmin && (
                    <div className="flex items-center gap-2 self-start sm:self-auto">
                        <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
                        <Select
                            dir="rtl"
                            disabled={isBranchesLoading}
                            value={selectedBranchId}
                            onValueChange={setSelectedBranchId}
                        >
                            <SelectTrigger className="w-[200px] bg-white">
                                <SelectValue placeholder="انتخاب شعبه" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">همه شعب</SelectItem>
                                {branches.map((branch) => (
                                    <SelectItem key={branch.id} value={String(branch.id)}>
                                        {branch.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}
            </div>

            <div className="grid gap-6 xl:grid-cols-12 items-start">
                <Card className="xl:col-span-5 shadow-sm">
                    <CardHeader className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <CardTitle className="flex items-center gap-2 text-lg font-bold">
                                    <Sparkles className="h-5 w-5 text-violet-600" />
                                    تحلیل هوشمند مدیر مالی (AI CFO)
                                </CardTitle>
                                <CardDescription className="mt-1">
                                    بررسی شاخص‌ها، نقاط قوت و ضعف و ارائه ۳ پیشنهاد عملیاتی بر اساس ۳۰ روز اخیر
                                </CardDescription>
                            </div>
                        </div>
                        <Button
                            type="button"
                            onClick={() => void handleGenerateInsights()}
                            disabled={generateInsights.isPending}
                            className="w-full"
                        >
                            {generateInsights.isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    در حال تحلیل داده‌ها...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="h-4 w-4" />
                                    {insightsMarkdown
                                        ? 'تولید مجدد تحلیل هوشمند ماه اخیر'
                                        : 'دریافت تحلیل هوشمند ماه اخیر'}
                                </>
                            )}
                        </Button>
                    </CardHeader>

                    <CardContent className="space-y-3">
                        {generateInsights.isPending ? (
                            <div className="space-y-3 rounded-lg border bg-slate-50/70 p-4">
                                <Skeleton className="h-5 w-1/2" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-5/6" />
                                <Skeleton className="h-5 w-2/5 mt-4" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-4/5" />
                                <Skeleton className="h-4 w-3/4" />
                            </div>
                        ) : insightsError ? (
                            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                                <p className="leading-relaxed">{insightsError}</p>
                            </div>
                        ) : insightsMarkdown ? (
                            <div className="space-y-2">
                                {insightsGeneratedAt && (
                                    <p className="text-[11px] text-muted-foreground">
                                        زمان تولید گزارش:{' '}
                                        {formatPersianDate(insightsGeneratedAt, true)}
                                    </p>
                                )}
                                <div className="max-h-[520px] overflow-y-auto rounded-lg border bg-slate-50/60 p-4 text-right">
                                    <ReactMarkdown components={markdownComponents}>
                                        {insightsMarkdown}
                                    </ReactMarkdown>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed bg-slate-50/50 px-6 py-12 text-center">
                                <Sparkles className="h-8 w-8 text-violet-400 mb-3" />
                                <p className="text-sm font-semibold text-slate-700">
                                    هنوز گزارش هوشمندی تولید نشده است
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-muted-foreground max-w-xs">
                                    برای جلوگیری از مصرف غیرضروری API، گزارش تنها با کلیک روی دکمه بالا تولید می‌شود.
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card className="xl:col-span-7 shadow-sm flex flex-col h-[640px]">
                    <CardHeader className="border-b pb-4">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <CardTitle className="flex items-center gap-2 text-lg font-bold">
                                    <MessageSquareText className="h-5 w-5 text-primary" />
                                    گفتگو با داده‌های کسب‌وکار
                                </CardTitle>
                                <CardDescription className="mt-1">
                                    سوالات خود درباره فروش، محصولات، سود و عملکرد شعب را به زبان فارسی بپرسید
                                </CardDescription>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleClearChat}
                                disabled={messages.length === 0 || sendChat.isPending}
                                className="shrink-0 text-slate-600"
                            >
                                <Trash2 className="h-4 w-4" />
                                پاک کردن تاریخچه
                            </Button>
                        </div>
                    </CardHeader>

                    <CardContent className="flex-1 flex flex-col overflow-hidden p-4 gap-4">
                        <div className="flex flex-wrap gap-2">
                            {quickSuggestions.map((suggestion) => (
                                <button
                                    key={suggestion}
                                    type="button"
                                    disabled={sendChat.isPending}
                                    onClick={() => void handleSendQuestion(suggestion)}
                                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary disabled:opacity-50"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>

                        <div className="flex-1 overflow-y-auto rounded-lg border bg-slate-50/50 p-4 space-y-4">
                            {messages.length === 0 ? (
                                <div className="flex h-full flex-col items-center justify-center text-center px-4">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-3">
                                        <Bot className="h-6 w-6" />
                                    </div>
                                    <p className="text-sm font-semibold text-slate-800">
                                        آماده پاسخ‌گویی به سوالات تحلیلی شما هستم
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground max-w-sm leading-relaxed">
                                        یکی از پیشنهادهای سریع بالا را انتخاب کنید یا سوال خود را در کادر پایین بنویسید.
                                    </p>
                                </div>
                            ) : (
                                messages.map((message) => {
                                    const isUser = message.role === 'user'

                                    return (
                                        <div
                                            key={message.id}
                                            className={cn(
                                                'flex items-start gap-2.5',
                                                isUser ? 'flex-row' : 'flex-row-reverse'
                                            )}
                                        >
                                            <div
                                                className={cn(
                                                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                                                    isUser
                                                        ? 'bg-primary text-primary-foreground'
                                                        : message.isError
                                                            ? 'bg-red-100 text-red-600'
                                                            : 'bg-violet-100 text-violet-700'
                                                )}
                                            >
                                                {isUser ? (
                                                    <UserIcon className="h-4 w-4" />
                                                ) : (
                                                    <Bot className="h-4 w-4" />
                                                )}
                                            </div>

                                            <div
                                                className={cn(
                                                    'max-w-[82%] rounded-2xl px-4 py-2.5 shadow-sm',
                                                    isUser
                                                        ? 'bg-primary text-primary-foreground rounded-tr-sm'
                                                        : message.isError
                                                            ? 'border border-red-200 bg-red-50 text-red-800 rounded-tl-sm'
                                                            : 'border bg-white text-slate-800 rounded-tl-sm'
                                                )}
                                            >
                                                {isUser ? (
                                                    <p className="text-sm leading-6 whitespace-pre-wrap">
                                                        {message.content}
                                                    </p>
                                                ) : (
                                                    <div className="text-right">
                                                        <ReactMarkdown components={markdownComponents}>
                                                            {message.content}
                                                        </ReactMarkdown>
                                                    </div>
                                                )}
                                                <p
                                                    className={cn(
                                                        'mt-1 text-[10px]',
                                                        isUser
                                                            ? 'text-primary-foreground/75 text-left'
                                                            : 'text-muted-foreground text-left'
                                                    )}
                                                >
                                                    {formatPersianDate(message.createdAt, true)}
                                                </p>
                                            </div>
                                        </div>
                                    )
                                })
                            )}

                            {sendChat.isPending && (
                                <div className="flex items-start flex-row-reverse gap-2.5">
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                                        <Bot className="h-4 w-4" />
                                    </div>
                                    <div className="rounded-2xl rounded-tl-sm border bg-white px-4 py-3 text-xs text-muted-foreground flex items-center gap-2 shadow-sm">
                                        <Loader2 className="h-4 w-4 animate-spin text-violet-600" />
                                        <span>در حال بررسی داده‌ها و نگارش پاسخ...</span>
                                    </div>
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
                            <Input
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                placeholder="سوال خود را درباره داده‌های فروش بنویسید..."
                                disabled={sendChat.isPending}
                                className="flex-1 bg-white"
                            />
                            <Button
                                type="submit"
                                disabled={!inputValue.trim() || sendChat.isPending}
                                className="shrink-0"
                            >
                                {sendChat.isPending ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Send className="h-4 w-4" />
                                )}
                                ارسال
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}