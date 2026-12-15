import { useEffect } from 'react'
import axios from 'axios'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { useCreateCustomer } from '@/hooks/useCustomers'
import { getApiErrorMessage } from '@/utils/error'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

const customerFormSchema = z.object({
    full_name: z
        .string()
        .trim()
        .min(3, 'نام و نام خانوادگی باید حداقل ۳ کاراکتر باشد')
        .max(100, 'نام و نام خانوادگی نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد'),
    phone: z
        .string()
        .trim()
        .min(10, 'شماره تماس باید حداقل ۱۰ رقم باشد')
        .max(15, 'شماره تماس نمی‌تواند بیشتر از ۱۵ رقم باشد')
        .regex(/^\d+$/, 'شماره تماس باید فقط شامل ارقام انگلیسی باشد'),
})

type CustomerFormValues = z.infer<typeof customerFormSchema>

interface CustomerFormDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export const CustomerFormDialog = ({
    open,
    onOpenChange,
}: CustomerFormDialogProps) => {
    const createCustomer = useCreateCustomer()

    const form = useForm<CustomerFormValues>({
        resolver: zodResolver(customerFormSchema),
        defaultValues: {
            full_name: '',
            phone: '',
        },
    })

    useEffect(() => {
        if (!open) return
        form.reset({
            full_name: '',
            phone: '',
        })
    }, [open, form])

    const onSubmit = async (values: CustomerFormValues) => {
        try {
            await createCustomer.mutateAsync(values)
            toast.success('مشتری جدید با موفقیت ثبت شد')
            onOpenChange(false)
        } catch (error) {
            const message = getApiErrorMessage(error, 'خطا در ثبت مشتری جدید')
            if (axios.isAxiosError(error) && error.response?.status === 409) {
                form.setError('phone', {
                    type: 'manual',
                    message: 'این شماره تماس قبلاً در سیستم ثبت شده است',
                })
            }
            toast.error(message)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[440px]" dir="rtl">
                <DialogHeader className="text-right sm:text-right">
                    <DialogTitle>افزودن مشتری جدید</DialogTitle>
                    <DialogDescription>
                        نام و شماره تماس مشتری را برای ثبت در سیستم CRM وارد کنید.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="full_name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>نام و نام خانوادگی</FormLabel>
                                    <FormControl>
                                        <Input placeholder="مثلاً: علی رضایی" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="phone"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>شماره تماس</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="tel"
                                            inputMode="numeric"
                                            placeholder="09123456789"
                                            dir="ltr"
                                            className="text-left"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <DialogFooter className="gap-2 sm:justify-start pt-2">
                            <Button type="submit" disabled={createCustomer.isPending}>
                                {createCustomer.isPending ? 'در حال ثبت...' : 'ثبت مشتری'}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={createCustomer.isPending}
                            >
                                انصراف
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}