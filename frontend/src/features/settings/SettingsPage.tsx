import { useState } from 'react'
import { Activity, KeyRound, Settings, Webhook } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SystemHealthTab } from './SystemHealthTab'
import { ApiKeysTab } from './ApiKeysTab'
import { WebhooksTab } from './WebhooksTab'

type SettingsTab = 'health' | 'api-keys' | 'webhooks'

export const SettingsPage = () => {
    const [activeTab, setActiveTab] = useState<SettingsTab>('health')

    return (
        <div className="space-y-6">
            <div>
                <div className="flex items-center gap-2">
                    <Settings className="h-6 w-6 text-primary" />
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                        تنظیمات و سلامت سیستم
                    </h2>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                    پایش وضعیت سرویس‌های زیرساخت، مدیریت کلیدهای API و پیکربندی وب‌هوک‌های یکپارچه‌سازی
                </p>
            </div>

            <Tabs
                dir="rtl"
                value={activeTab}
                onValueChange={(value) => setActiveTab(value as SettingsTab)}
                className="space-y-6"
            >
                <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 bg-slate-200/70 p-1 sm:w-fit">
                    <TabsTrigger value="health" className="gap-2">
                        <Activity className="h-4 w-4" />
                        سلامت سرویس‌ها
                    </TabsTrigger>

                    <TabsTrigger value="api-keys" className="gap-2">
                        <KeyRound className="h-4 w-4" />
                        کلیدهای API
                    </TabsTrigger>

                    <TabsTrigger value="webhooks" className="gap-2">
                        <Webhook className="h-4 w-4" />
                        وب‌هوک‌ها
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="health" className="mt-0">
                    <SystemHealthTab isActive={activeTab === 'health'} />
                </TabsContent>

                <TabsContent value="api-keys" className="mt-0">
                    <ApiKeysTab isActive={activeTab === 'api-keys'} />
                </TabsContent>

                <TabsContent value="webhooks" className="mt-0">
                    <WebhooksTab isActive={activeTab === 'webhooks'} />
                </TabsContent>
            </Tabs>
        </div>
    )
}