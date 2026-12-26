import { useEffect } from 'react'
import axios from 'axios'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import type { BranchResponse } from '@/types/branch'
import { useCreateBranch, useUpdateBranch } from '@/hooks/useBranches'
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

const branchFormSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, 'نام شعبه باید حداقل ۲ کاراکتر باشد')
        .max(100, 'نام شعبه نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد'),
    location: z
        .string()
        .trim()
        .max(200, 'موقعیت مکانی نمی‌تواند بیشتر از ۲۰۰ کاراکتر باشد'),
})

type BranchFormValues = z.infer<typeof branchFormSchema>

interface BranchFormDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    branch?: BranchResponse | null
}

export const BranchFormDialog = ({
    open,
    onOpenChange,
    branch,
}: BranchFormDialogProps) => {
    const isEditMode = Boolean(branch)
    const createBranch = useCreateBranch()
    const updateBranch = useUpdateBranch()

    const form = useForm<BranchFormValues>({
        resolver: zodResolver(branchFormSchema),
        defaultValues: {
            name: '',
            location: '',
        },
    })

    useEffect(() => {
        if (!open) return

        form.reset({
            name: branch ? branch.name : '',
            location: branch?.location ?? '',
        })
    }, [open, branch, form])

    const isSubmitting = createBranch.isPending || updateBranch.isPending

    const onSubmit = async (values: BranchFormValues) => {
        const payload = {
            name: values.name,
            location: values.location ? values.location : null,
        }

        try {
            if (isEditMode && branch) {
                await updateBranch.mutateAsync({
                    id: branch.id,
                    branch: payload,
                })
                toast.success('شعبه با موفقیت ویرایش شد')
            } else {
                await createBranch.mutateAsync(payload)
                toast.success('شعبه جدید با موفقیت ثبت شد')
            }
            onOpenChange(false)
        } catch (error) {
            const fallback = isEditMode
                ? 'خطا در ویرایش شعبه'
                : 'خطا در ثبت شعبه جدید'
            if (axios.isAxiosError(error) && error.response?.status === 409) {
                const duplicateMessage = 'شعبه‌ای با این نام قبلاً ثبت شده است'
                form.setError('name', {
                    type: 'manual',
                    message: duplicateMessage,
                })
                toast.error(duplicateMessage)
                return
            }
            toast.error(getApiErrorMessage(error, fallback))
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[460px]" dir="rtl">
                <DialogHeader className="text-right sm:text-right">
                    <DialogTitle>
                        {isEditMode ? 'ویرایش شعبه' : 'افزودن شعبه جدید'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditMode
                            ? 'مشخصات شعبه را ویرایش کرده و دکمه ذخیره را بزنید.'
                            : 'نام و موقعیت مکانی شعبه جدید را وارد کنید.'}
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>نام شعبه</FormLabel>
                                    <FormControl>
                                        <Input placeholder="مثلاً: شعبه شمال تهران" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="location"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>موقعیت مکانی (اختیاری)</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="مثلاً: خیابان ولیعصر، پلاک ۱۲۰"
                                            {...field}
                                        />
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
                                        : 'ثبت شعبه'}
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