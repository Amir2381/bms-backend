import { useEffect, useMemo } from 'react'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Plus, Trash2 } from 'lucide-react'
import { useCreateSale } from '@/hooks/useSales'
import { useGetProducts } from '@/hooks/useProducts'
import { useGetCustomers } from '@/hooks/useCustomers'
import { useAuthStore } from '@/store/authStore'
import { getApiErrorMessage } from '@/utils/error'
import { formatCurrency, toNumber } from '@/utils/format'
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

const saleItemSchema = z.object({
    product_id: z
        .number({ message: 'انتخاب محصول الزامی است' })
        .int()
        .positive('لطفاً یک محصول انتخاب کنید'),
    quantity: z
        .number({ message: 'تعداد باید عدد معتبر باشد' })
        .int('تعداد باید عدد صحیح باشد')
        .min(1, 'تعداد باید حداقل ۱ باشد'),
})

const createSaleSchema = z.object({
    customer_id: z.number().nullable(),
    items: z
        .array(saleItemSchema)
        .min(1, 'حداقل یک کالا باید به فاکتور اضافه شود'),
})

type CreateSaleFormValues = z.infer<typeof createSaleSchema>

interface CreateSaleDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export const CreateSaleDialog = ({
    open,
    onOpenChange,
}: CreateSaleDialogProps) => {
    const user = useAuthStore((state) => state.user)
    const { data: productsData, isLoading: isProductsLoading } = useGetProducts({
        page: 1,
        size: 100,
    })
    const { data: customers = [], isLoading: isCustomersLoading } = useGetCustomers()
    const createSale = useCreateSale()

    const products = useMemo(() => productsData?.items ?? [], [productsData])
    const productsMap = useMemo(
        () => new Map(products.map((product) => [product.id, product])),
        [products]
    )

    const form = useForm<CreateSaleFormValues>({
        resolver: zodResolver(createSaleSchema),
        defaultValues: {
            customer_id: null,
            items: [{ product_id: 0, quantity: 1 }],
        },
    })

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: 'items',
    })

    const watchedItems = useWatch({
        control: form.control,
        name: 'items',
    })

    useEffect(() => {
        if (!open) return
        form.reset({
            customer_id: null,
            items: [{ product_id: 0, quantity: 1 }],
        })
    }, [open, form])

    const requestedQuantityByProduct = useMemo(() => {
        const totals = new Map<number, number>()
        for (const item of watchedItems ?? []) {
            if (
                !item ||
                item.product_id <= 0 ||
                !Number.isFinite(item.quantity) ||
                item.quantity <= 0
            ) {
                continue
            }
            totals.set(
                item.product_id,
                (totals.get(item.product_id) ?? 0) + item.quantity
            )
        }
        return totals
    }, [watchedItems])

    const totalAmount = useMemo(() => {
        return (watchedItems ?? []).reduce((sum, item) => {
            const product = productsMap.get(item.product_id)
            if (!product || !Number.isFinite(item.quantity) || item.quantity <= 0) {
                return sum
            }
            return sum + toNumber(product.price) * item.quantity
        }, 0)
    }, [watchedItems, productsMap])

    const onSubmit = async (values: CreateSaleFormValues) => {
        if (!user) {
            toast.error('اطلاعات کاربر یافت نشد. لطفاً مجدداً وارد شوید.')
            return
        }

        try {
            await createSale.mutateAsync({
                user_id: user.id,
                customer_id: values.customer_id,
                items: values.items,
            })
            toast.success('فاکتور فروش با موفقیت ثبت شد')
            onOpenChange(false)
        } catch (error) {
            toast.error(getApiErrorMessage(error, 'خطا در ثبت فاکتور فروش'))
        }
    }

    const itemsArrayError =
        form.formState.errors.items?.root?.message ??
        form.formState.errors.items?.message

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[680px]" dir="rtl">
                <DialogHeader className="text-right sm:text-right">
                    <DialogTitle>ثبت فاکتور فروش جدید</DialogTitle>
                    <DialogDescription>
                        کالاهای مورد نظر و تعداد هر یک را انتخاب کنید. مبلغ کل به‌صورت خودکار محاسبه می‌شود.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                        <FormField
                            control={form.control}
                            name="customer_id"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>مشتری (اختیاری)</FormLabel>
                                    <Select
                                        dir="rtl"
                                        disabled={isCustomersLoading}
                                        value={field.value === null ? 'none' : String(field.value)}
                                        onValueChange={(val) =>
                                            field.onChange(val === 'none' ? null : Number(val))
                                        }
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="انتخاب مشتری" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="none">
                                                مشتری حضوری (بدون ثبت مشتری)
                                            </SelectItem>
                                            {customers.map((customer) => (
                                                <SelectItem
                                                    key={customer.id}
                                                    value={String(customer.id)}
                                                >
                                                    {customer.full_name} ({customer.phone})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">اقلام فاکتور</span>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => append({ product_id: 0, quantity: 1 })}
                                >
                                    <Plus className="h-4 w-4" />
                                    افزودن ردیف کالا
                                </Button>
                            </div>

                            {itemsArrayError && (
                                <p className="text-sm font-medium text-destructive">
                                    {itemsArrayError}
                                </p>
                            )}

                            <div className="space-y-3">
                                {fields.map((fieldItem, index) => {
                                    const currentItem = watchedItems?.[index]
                                    const selectedProduct = currentItem
                                        ? productsMap.get(currentItem.product_id)
                                        : undefined
                                    const validQty =
                                        currentItem &&
                                            Number.isFinite(currentItem.quantity) &&
                                            currentItem.quantity > 0
                                            ? currentItem.quantity
                                            : 0
                                    const rowSubtotal = selectedProduct
                                        ? toNumber(selectedProduct.price) * validQty
                                        : 0
                                    const totalRequestedForProduct = selectedProduct
                                        ? requestedQuantityByProduct.get(selectedProduct.id) ?? 0
                                        : 0
                                    const isOverStock =
                                        Boolean(selectedProduct) &&
                                        totalRequestedForProduct > (selectedProduct?.stock ?? 0)

                                    return (
                                        <div
                                            key={fieldItem.id}
                                            className="rounded-lg border bg-slate-50/70 p-3 space-y-2"
                                        >
                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 items-start">
                                                <div className="sm:col-span-5">
                                                    <FormField
                                                        control={form.control}
                                                        name={`items.${index}.product_id`}
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel className="text-xs">
                                                                    محصول
                                                                </FormLabel>
                                                                <Select
                                                                    dir="rtl"
                                                                    disabled={isProductsLoading}
                                                                    value={
                                                                        field.value > 0
                                                                            ? String(field.value)
                                                                            : ''
                                                                    }
                                                                    onValueChange={(val) =>
                                                                        field.onChange(Number(val))
                                                                    }
                                                                >
                                                                    <FormControl>
                                                                        <SelectTrigger className="bg-white">
                                                                            <SelectValue placeholder="انتخاب محصول..." />
                                                                        </SelectTrigger>
                                                                    </FormControl>
                                                                    <SelectContent>
                                                                        {products.map((product) => (
                                                                            <SelectItem
                                                                                key={product.id}
                                                                                value={String(product.id)}
                                                                            >
                                                                                {product.name} —{' '}
                                                                                {formatCurrency(product.price)}{' '}
                                                                                (موجودی: {product.stock})
                                                                            </SelectItem>
                                                                        ))}
                                                                    </SelectContent>
                                                                </Select>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                </div>

                                                <div className="sm:col-span-3">
                                                    <FormField
                                                        control={form.control}
                                                        name={`items.${index}.quantity`}
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel className="text-xs">
                                                                    تعداد
                                                                </FormLabel>
                                                                <FormControl>
                                                                    <Input
                                                                        type="number"
                                                                        min={1}
                                                                        step={1}
                                                                        dir="ltr"
                                                                        className="bg-white text-left"
                                                                        placeholder="مثلاً 1"
                                                                        onFocus={(e) => e.target.select()}
                                                                        value={
                                                                            Number.isNaN(field.value)
                                                                                ? ''
                                                                                : field.value
                                                                        }
                                                                        onChange={(e) =>
                                                                            field.onChange(
                                                                                e.target.value === ''
                                                                                    ? Number.NaN
                                                                                    : Number(
                                                                                        e.target
                                                                                            .value
                                                                                    )
                                                                            )
                                                                        }
                                                                    />
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                </div>

                                                <div className="sm:col-span-3">
                                                    <div className="space-y-2">
                                                        <span className="block text-xs font-medium leading-none pt-1">
                                                            جمع جزء
                                                        </span>
                                                        <div className="flex h-10 items-center text-sm font-semibold text-slate-700 tabular-nums">
                                                            {formatCurrency(rowSubtotal)}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="sm:col-span-1 flex sm:justify-end sm:pt-6">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-9 w-9 text-red-500 hover:text-red-700 hover:bg-red-50"
                                                        onClick={() => remove(index)}
                                                        disabled={fields.length === 1}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>

                                            {isOverStock && selectedProduct && (
                                                <p className="text-xs font-medium text-amber-600">
                                                    هشدار: مجموع تعداد درخواستی این کالا در فاکتور ({totalRequestedForProduct} عدد) بیشتر از موجودی انبار ({selectedProduct.stock} عدد) است.
                                                </p>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                        <div className="flex items-center justify-between rounded-lg border bg-primary/5 px-4 py-3">
                            <span className="text-sm font-semibold text-slate-700">
                                مبلغ کل فاکتور:
                            </span>
                            <span className="text-xl font-bold text-primary tabular-nums">
                                {formatCurrency(totalAmount)}
                            </span>
                        </div>

                        <DialogFooter className="gap-2 sm:justify-start pt-2">
                            <Button type="submit" disabled={createSale.isPending}>
                                {createSale.isPending ? 'در حال ثبت فاکتور...' : 'ثبت نهایی فروش'}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={createSale.isPending}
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