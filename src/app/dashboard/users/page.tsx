
"use client";

import { UserTable } from "@/components/dashboard/user-table";
import { useTranslation } from "react-i18next";

export default function UsersPage() {
    const { t } = useTranslation();
    return (
        <div className="flex flex-col gap-4">
            <div>
                <h1 className="text-lg font-semibold md:text-2xl font-headline">
                    {t('UsersPage.title')}
                </h1>
                <p className="text-muted-foreground">
                    {t('UsersPage.description')}
                </p>
            </div>
            <UserTable />
        </div>
    )
}
