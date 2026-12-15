import { useEffect } from 'react'
import axios from 'axios'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { CategoryResponse } from '@/types/category'
import { useCreateCategory, useUpdateCategory } from '@/hooks/useCategories'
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

const categoryFormSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, 'نام دسته‌بندی باید حداقل ۲ کاراکتر باشد')
        .max(100, 'نام دسته‌بندی نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد'),
})

type CategoryFormValues = z.infer<typeof categoryFormSchema>

interface CategoryFormDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    category?: CategoryResponse | null
}

export const CategoryFormDialog = ({
    open,
    onOpenChange,
    category,
}: CategoryFormDialogProps) => {
    const isEditMode = Boolean(category)
    const createCategory = useCreateCategory()
    const updateCategory = useUpdateCategory()

    const form = useForm<CategoryFormValues>({
        resolver: zodResolver(categoryFormSchema),
        defaultValues: {
            name: '',
        },
    })

    useEffect(() => {
        if (!open) return

        form.reset({
            name: category ? category.name : '',
        })
    }, [open, category, form])

    const isSubmitting = createCategory.isPending || updateCategory.isPending

    const onSubmit = async (values: CategoryFormValues) => {
        try {
            if (isEditMode && category) {
                await updateCategory.mutateAsync({
                    id: category.id,
                    category: values,
                })
                toast.success('دسته‌بندی با موفقیت ویرایش شد')
            } else {
                await createCategory.mutateAsync(values)
                toast.success('دسته‌بندی جدید با موفقیت ثبت شد')
            }
            onOpenChange(false)
        } catch (error) {
            const fallback = isEditMode
                ? 'خطا در ویرایش دسته‌بندی'
                : 'خطا در ثبت دسته‌بندی جدید'
            const message = getApiErrorMessage(error, fallback)
            if (axios.isAxiosError(error) && error.response?.status === 409) {
                form.setError('name', {
                    type: 'manual',
                    message: 'دسته‌بندی با این نام قبلاً ثبت شده است',
                })
            }
            toast.error(message)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[440px]" dir="rtl">
                <DialogHeader className="text-right sm:text-right">
                    <DialogTitle>
                        {isEditMode ? 'ویرایش دسته‌بندی' : 'افزودن دسته‌بندی جدید'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditMode
                            ? 'نام دسته‌بندی را ویرایش کرده و دکمه ذخیره را بزنید.'
                            : 'نام دسته‌بندی جدید را وارد کنید.'}
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>نام دسته‌بندی</FormLabel>
                                    <FormControl>
                                        <Input placeholder="مثلاً: کالای دیجیتال" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <DialogFooter className="gap-2 sm:justify-start pt-2">
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting
                                    ? 'در حال ذخیره...'
                                    : isEditMode
                                        ? 'ذخیره تغییرات'
                                        : 'ثبت دسته‌بندی'}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={isSubmitting}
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