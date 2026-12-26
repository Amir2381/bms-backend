import { useEffect, useMemo } from 'react'
import axios from 'axios'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import type { UserResponse } from '@/types/user'
import { useBranches } from '@/hooks/useBranches'
import { useCreateUser, useUpdateUser } from '@/hooks/useUsers'
import { useAuthStore } from '@/store/authStore'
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

const buildUserFormSchema = (isEditMode: boolean) =>
    z
        .object({
            full_name: z
                .string()
                .trim()
                .min(3, 'نام و نام خانوادگی باید حداقل ۳ کاراکتر باشد')
                .max(100, 'نام و نام خانوادگی نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد'),
            email: z.string().trim().email('فرمت ایمیل معتبر نیست'),
            password: z.string(),
            role: z.enum(['ADMIN', 'SALESPERSON']),
            branch_id: z
                .number({ message: 'انتخاب شعبه الزامی است' })
                .int()
                .positive('لطفاً یک شعبه انتخاب کنید'),
        })
        .superRefine((data, ctx) => {
            if (!isEditMode && data.password.length < 6) {
                ctx.addIssue({
                    code: 'custom',
                    path: ['password'],
                    message: 'رمز عبور باید حداقل ۶ کاراکتر باشد',
                })
            }
            if (!isEditMode && data.password.length > 100) {
                ctx.addIssue({
                    code: 'custom',
                    path: ['password'],
                    message: 'رمز عبور نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد',
                })
            }
        })

type UserFormValues = z.infer<ReturnType<typeof buildUserFormSchema>>

interface UserFormDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    user?: UserResponse | null
}

export const UserFormDialog = ({
    open,
    onOpenChange,
    user,
}: UserFormDialogProps) => {
    const isEditMode = Boolean(user)
    const currentUser = useAuthStore((state) => state.user)
    const checkAuth = useAuthStore((state) => state.checkAuth)
    const isEditingSelf = Boolean(user && currentUser && user.id === currentUser.id)

    const { data: branches = [], isLoading: isBranchesLoading } = useBranches()
    const createUser = useCreateUser()
    const updateUser = useUpdateUser()

    const schema = useMemo(() => buildUserFormSchema(isEditMode), [isEditMode])

    const form = useForm<UserFormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            full_name: '',
            email: '',
            password: '',
            role: 'SALESPERSON',
            branch_id: 0,
        },
    })

    useEffect(() => {
        if (!open) return

        if (user) {
            form.reset({
                full_name: user.full_name,
                email: user.email,
                password: '',
                role: user.role,
                branch_id: user.branch_id,
            })
        } else {
            form.reset({
                full_name: '',
                email: '',
                password: '',
                role: 'SALESPERSON',
                branch_id: branches[0]?.id ?? 0,
            })
        }
    }, [open, user, form, branches])

    const isSubmitting = createUser.isPending || updateUser.isPending

    const onSubmit = async (values: UserFormValues) => {
        try {
            if (isEditMode && user) {
                await updateUser.mutateAsync({
                    id: user.id,
                    user: {
                        full_name: values.full_name,
                        email: values.email,
                        role: isEditingSelf ? user.role : values.role,
                        branch_id: values.branch_id,
                    },
                })
                if (isEditingSelf) {
                    await checkAuth()
                }
                toast.success('اطلاعات کاربر با موفقیت ویرایش شد')
            } else {
                await createUser.mutateAsync({
                    full_name: values.full_name,
                    email: values.email,
                    password: values.password,
                    role: values.role,
                    branch_id: values.branch_id,
                })
                toast.success('کاربر جدید با موفقیت ثبت شد')
            }
            onOpenChange(false)
        } catch (error) {
            const fallback = isEditMode
                ? 'خطا در ویرایش کاربر'
                : 'خطا در ثبت کاربر جدید'
            if (axios.isAxiosError(error) && error.response?.status === 409) {
                const duplicateMessage = 'این ایمیل قبلاً در سیستم ثبت شده است'
                form.setError('email', {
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
            <DialogContent className="sm:max-w-[480px]" dir="rtl">
                <DialogHeader className="text-right sm:text-right">
                    <DialogTitle>
                        {isEditMode ? 'ویرایش اطلاعات کاربر' : 'افزودن کاربر جدید'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditMode
                            ? 'نام، ایمیل، نقش یا شعبه کاربر را ویرایش کرده و ذخیره کنید.'
                            : 'مشخصات حساب کاربری جدید را وارد کرده و نقش و شعبه آن را تعیین کنید.'}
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
                                        <Input placeholder="مثلاً: سارا محمدی" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>ایمیل</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="email"
                                            dir="ltr"
                                            className="text-left"
                                            placeholder="user@example.com"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {!isEditMode && (
                            <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>رمز عبور</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="password"
                                                dir="ltr"
                                                className="text-left"
                                                placeholder="حداقل ۶ کاراکتر"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField
                                control={form.control}
                                name="role"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>نقش کاربری</FormLabel>
                                        <Select
                                            dir="rtl"
                                            disabled={isEditingSelf}
                                            value={field.value}
                                            onValueChange={field.onChange}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="انتخاب نقش" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="SALESPERSON">فروشنده</SelectItem>
                                                <SelectItem value="ADMIN">مدیر سیستم</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="branch_id"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>شعبه</FormLabel>
                                        <Select
                                            dir="rtl"
                                            disabled={isBranchesLoading || branches.length === 0}
                                            value={field.value > 0 ? String(field.value) : ''}
                                            onValueChange={(val) => field.onChange(Number(val))}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="انتخاب شعبه" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {branches.map((branch) => (
                                                    <SelectItem
                                                        key={branch.id}
                                                        value={String(branch.id)}
                                                    >
                                                        {branch.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        {isEditingSelf && (
                            <p className="text-xs text-muted-foreground">
                                برای جلوگیری از قطع دسترسی، تغییر نقش حساب کاربری فعلی غیرفعال است.
                            </p>
                        )}

                        <DialogFooter className="gap-2 sm:justify-start pt-2">
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting
                                    ? 'در حال ذخیره...'
                                    : isEditMode
                                        ? 'ذخیره تغییرات'
                                        : 'ثبت کاربر'}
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