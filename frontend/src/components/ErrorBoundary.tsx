import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, Home, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'

interface ErrorBoundaryProps {
    children: ReactNode
}

interface ErrorBoundaryState {
    hasError: boolean
    error: Error | null
}

export class ErrorBoundary extends Component<
    ErrorBoundaryProps,
    ErrorBoundaryState
> {
    constructor(props: ErrorBoundaryProps) {
        super(props)
        this.state = {
            hasError: false,
            error: null,
        }
    }

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return {
            hasError: true,
            error,
        }
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
        console.error('Unhandled application error:', error, errorInfo)
    }

    handleReload = (): void => {
        window.location.reload()
    }

    handleGoHome = (): void => {
        window.location.href = '/'
    }

    render(): ReactNode {
        if (this.state.hasError) {
            return (
                <div
                    className="flex min-h-screen items-center justify-center bg-slate-50 p-4"
                    dir="rtl"
                >
                    <Card className="w-full max-w-md border-red-200 shadow-lg">
                        <CardHeader className="items-center text-center space-y-3">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
                                <AlertTriangle className="h-7 w-7" />
                            </div>
                            <CardTitle className="text-xl font-bold text-slate-900">
                                خطای غیرمنتظره‌ای رخ داد
                            </CardTitle>
                            <CardDescription className="leading-6">
                                متأسفانه در نمایش این بخش مشکلی پیش آمد. می‌توانید صفحه را مجدداً بارگذاری کنید یا به داشبورد برگردید.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            {this.state.error?.message && (
                                <div
                                    dir="ltr"
                                    className="rounded-md border border-red-200 bg-red-50/70 px-3 py-2 text-left font-mono text-xs text-red-700 break-words"
                                >
                                    {this.state.error.message}
                                </div>
                            )}

                            <div className="flex flex-col gap-2 sm:flex-row">
                                <Button
                                    type="button"
                                    onClick={this.handleReload}
                                    className="flex-1"
                                >
                                    <RotateCcw className="h-4 w-4" />
                                    بارگذاری مجدد صفحه
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={this.handleGoHome}
                                    className="flex-1"
                                >
                                    <Home className="h-4 w-4" />
                                    بازگشت به صفحه اصلی
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )
        }

        return this.props.children
    }
}