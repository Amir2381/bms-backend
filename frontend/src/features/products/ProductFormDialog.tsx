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

const parseFiniteNumber = (value: string): number | null => {
    const trimmed = value.trim()
    if (!trimmed) return null
    const parsed = Number(trimmed)
    return Number.isFinite(parsed) ? parsed : null
}

const productFormSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, 'نام محصول باید حداقل ۳ کاراکتر باشد')
        .max(100, 'نام محصول نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد'),
    price: z
        .string()
        .trim()
        .min(1, 'وارد کردن قیمت فروش الزامی است')
        .refine((val) => {
            const parsed = parseFiniteNumber(val)
            return parsed !== null && parsed > 0
        }, 'قیمت فروش باید عدد معتبر و بیشتر از ۰ باشد'),
    cost_price: z
        .string()
        .trim()
        .refine((val) => {
            if (val === '') return true
            const parsed = parseFiniteNumber(val)
            return parsed !== null && parsed >= 0
        }, 'قیمت خرید باید عدد معتبر و غیرمنفی باشد'),
    stock: z
        .string()
        .trim()
        .min(1, 'وارد کردن موجودی انبار الزامی است')
        .refine((val) => {
            const parsed = parseFiniteNumber(val)
            return parsed !== null && Number.isInteger(parsed) && parsed >= 0
        }, 'موجودی انبار باید عدد صحیح و غیرمنفی باشد'),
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
            price: '',
            cost_price: '',
            stock: '',
            category_id: null,
        },
    })

    useEffect(() => {
        if (!open) return

        if (product) {
            form.reset({
                name: product.name,
                price: String(Number(product.price)),
                cost_price: String(Number(product.cost_price ?? 0)),
                stock: String(product.stock),
                category_id: product.category_id ?? product.category?.id ?? null,
            })
        } else {
            form.reset({
                name: '',
                price: '',
                cost_price: '',
                stock: '',
                category_id: null,
            })
        }
    }, [open, product, form])

    const isSubmitting = createProduct.isPending || updateProduct.isPending

    const onSubmit = async (values: ProductFormValues) => {
        const payload = {
            name: values.name,
            price: Number(values.price),
            cost_price: values.cost_price === '' ? 0 : Number(values.cost_price),
            stock: Number(values.stock),
            category_id: values.category_id,
        }

        try {
            if (isEditMode && product) {
                await updateProduct.mutateAsync({
                    id: product.id,
                    product: payload,
                })
                toast.success('محصول با موفقیت ویرایش شد')
            } else {
                await createProduct.mutateAsync(payload)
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
                                render={({ field }) => {
                                    const parsedPrice = parseFiniteNumber(field.value)

                                    return (
                                        <FormItem>
                                            <FormLabel>قیمت فروش (ریال)</FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="number"
                                                    step="any"
                                                    min={0}
                                                    dir="ltr"
                                                    className="text-left"
                                                    placeholder="مثلاً 250000000"
                                                    onFocus={(e) => e.target.select()}
                                                    {...field}
                                                />
                                            </FormControl>
                                            {parsedPrice !== null && parsedPrice > 0 && (
                                                <p className="text-xs text-muted-foreground tabular-nums leading-relaxed">
                                                    {formatCurrency(parsedPrice)} (
                                                    {formatReadableToman(parsedPrice)})
                                                </p>
                                            )}
                                            <FormMessage />
                                        </FormItem>
                                    )
                                }}
                            />

                            <FormField
                                control={form.control}
                                name="cost_price"
                                render={({ field }) => {
                                    const parsedCostPrice = parseFiniteNumber(field.value)

                                    return (
                                        <FormItem>
                                            <FormLabel>قیمت خرید (ریال)</FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="number"
                                                    step="any"
                                                    min={0}
                                                    dir="ltr"
                                                    className="text-left"
                                                    placeholder="0 (اختیاری)"
                                                    onFocus={(e) => e.target.select()}
                                                    {...field}
                                                />
                                            </FormControl>
                                            {parsedCostPrice !== null && parsedCostPrice > 0 && (
                                                <p className="text-xs text-muted-foreground tabular-nums leading-relaxed">
                                                    {formatCurrency(parsedCostPrice)} (
                                                    {formatReadableToman(parsedCostPrice)})
                                                </p>
                                            )}
                                            <FormMessage />
                                        </FormItem>
                                    )
                                }}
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
                                            placeholder="مثلاً 10"
                                            onFocus={(e) => e.target.select()}
                                            {...field}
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