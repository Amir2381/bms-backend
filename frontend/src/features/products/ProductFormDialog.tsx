import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { ProductResponse } from '@/types/product'
import { useCreateProduct, useUpdateProduct } from '@/hooks/useProducts'
import { useCategories } from '@/hooks/useCategories'
import { useAuthStore } from '@/store/authStore'
import { getApiErrorMessage } from '@/utils/error'
import { formatCurrency, formatReadableToman } from '@/utils/format'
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'

const productFormSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, 'نام محصول باید حداقل ۳ کاراکتر باشد')
        .max(100, 'نام محصول نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد'),
    price: z
        .number({ message: 'قیمت فروش باید عدد معتبر باشد' })
        .gt(0, 'قیمت فروش باید بیشتر از ۰ باشد'),
    cost_price: z
        .number({ message: 'قیمت خرید باید عدد معتبر باشد' })
        .min(0, 'قیمت خرید نمی‌تواند منفی باشد'),
    stock: z
        .number({ message: 'موجودی باید عدد معتبر باشد' })
        .int('موجودی باید عدد صحیح باشد')
        .min(0, 'موجودی نمی‌تواند منفی باشد'),
    category_id: z.number().nullable(),
})

type ProductFormValues = z.infer<typeof productFormSchema>

interface ProductFormDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    product?: ProductResponse | null
}

export const ProductFormDialog = ({
    open,
    onOpenChange,
    product,
}: ProductFormDialogProps) => {
    const isEditMode = Boolean(product)
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    const { data: categories = [], isLoading: isCategoriesLoading } = useCategories()
    const createProduct = useCreateProduct()
    const updateProduct = useUpdateProduct()

    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productFormSchema),
        defaultValues: {
            name: '',
            price: 0,
            cost_price: 0,
            stock: 0,
            category_id: null,
        },
    })

    useEffect(() => {
        if (!open) return

        if (product) {
            form.reset({
                name: product.name,
                price: Number(product.price),
                cost_price: Number(product.cost_price ?? 0),
                stock: product.stock,
                category_id: product.category_id ?? product.category?.id ?? null,
            })
        } else {
            form.reset({
                name: '',
                price: 0,
                cost_price: 0,
                stock: 0,
                category_id: null,
            })
        }
    }, [open, product, form])

    const isSubmitting = createProduct.isPending || updateProduct.isPending

    const onSubmit = async (values: ProductFormValues) => {
        try {
            if (isEditMode && product) {
                await updateProduct.mutateAsync({
                    id: product.id,
                    product: values,
                })
                toast.success('محصول با موفقیت ویرایش شد')
            } else {
                await createProduct.mutateAsync(values)
                toast.success('محصول جدید با موفقیت ثبت شد')
            }
            onOpenChange(false)
        } catch (error) {
            const fallback = isEditMode
                ? 'خطا در ویرایش محصول'
                : 'خطا در ثبت محصول جدید'
            toast.error(getApiErrorMessage(error, fallback))
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]" dir="rtl">
                <DialogHeader className="text-right sm:text-right">
                    <DialogTitle>
                        {isEditMode ? 'ویرایش محصول' : 'افزودن محصول جدید'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditMode
                            ? 'اطلاعات محصول را ویرایش کرده و دکمه ذخیره را بزنید.'
                            : 'مشخصات محصول جدید را وارد کنید.'}
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>نام محصول</FormLabel>
                                    <FormControl>
                                        <Input placeholder="مثلاً: لپ‌تاپ لنوو" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField
                                control={form.control}
                                name="price"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>قیمت فروش (ریال)</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                step="any"
                                                min={0}
                                                dir="ltr"
                                                className="text-left"
                                                value={Number.isNaN(field.value) ? '' : field.value}
                                                onChange={(e) =>
                                                    field.onChange(
                                                        e.target.value === ''
                                                            ? Number.NaN
                                                            : Number(e.target.value)
                                                    )
                                                }
                                            />
                                        </FormControl>
                                        {Number.isFinite(field.value) && field.value > 0 && (
                                            <p className="text-xs text-muted-foreground tabular-nums leading-relaxed">
                                                {formatCurrency(field.value)} (
                                                {formatReadableToman(field.value)})
                                            </p>
                                        )}
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="cost_price"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>قیمت خرید (ریال)</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                step="any"
                                                min={0}
                                                dir="ltr"
                                                className="text-left"
                                                value={Number.isNaN(field.value) ? '' : field.value}
                                                onChange={(e) =>
                                                    field.onChange(
                                                        e.target.value === ''
                                                            ? Number.NaN
                                                            : Number(e.target.value)
                                                    )
                                                }
                                            />
                                        </FormControl>
                                        {Number.isFinite(field.value) && field.value > 0 && (
                                            <p className="text-xs text-muted-foreground tabular-nums leading-relaxed">
                                                {formatCurrency(field.value)} (
                                                {formatReadableToman(field.value)})
                                            </p>
                                        )}
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="stock"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>موجودی انبار</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="number"
                                            step={1}
                                            min={0}
                                            dir="ltr"
                                            className="text-left"
                                            value={Number.isNaN(field.value) ? '' : field.value}
                                            onChange={(e) =>
                                                field.onChange(
                                                    e.target.value === ''
                                                        ? Number.NaN
                                                        : Number(e.target.value)
                                                )
                                            }
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {isAdmin && (
                            <FormField
                                control={form.control}
                                name="category_id"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>دسته‌بندی</FormLabel>
                                        <Select
                                            dir="rtl"
                                            disabled={isCategoriesLoading}
                                            value={
                                                field.value === null ? 'none' : String(field.value)
                                            }
                                            onValueChange={(val) =>
                                                field.onChange(val === 'none' ? null : Number(val))
                                            }
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="انتخاب دسته‌بندی" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="none">بدون دسته‌بندی</SelectItem>
                                                {categories.map((category) => (
                                                    <SelectItem
                                                        key={category.id}
                                                        value={String(category.id)}
                                                    >
                                                        {category.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}

                        <DialogFooter className="gap-2 sm:justify-start pt-2">
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting
                                    ? 'در حال ذخیره...'
                                    : isEditMode
                                        ? 'ذخیره تغییرات'
                                        : 'ثبت محصول'}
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