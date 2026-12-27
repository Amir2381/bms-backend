import { Link } from 'react-router-dom'
import { ArrowRight, FileQuestion } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export const NotFoundPage = () => {
    return (
        <div
            className="flex min-h-screen items-center justify-center bg-slate-50 p-4"
            dir="rtl"
        >
            <Card className="w-full max-w-md shadow-md">
                <CardContent className="flex flex-col items-center p-8 text-center space-y-5">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <FileQuestion className="h-8 w-8" />
                    </div>

                    <div className="space-y-2">
                        <p className="text-4xl font-extrabold tracking-tight text-primary">
                            404
                        </p>
                        <h1 className="text-xl font-bold text-slate-900">
                            صفحه مورد نظر پیدا نشد
                        </h1>
                        <p className="text-sm leading-6 text-muted-foreground">
                            نشانی واردشده وجود ندارد یا ممکن است جابه‌جا شده باشد. برای ادامه کار به داشبورد اصلی بازگردید.
                        </p>
                    </div>

                    <Button asChild className="w-full sm:w-auto">
                        <Link to="/">
                            <ArrowRight className="h-4 w-4" />
                            بازگشت به داشبورد
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}