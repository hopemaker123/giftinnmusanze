
"use client";

import { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useUser } from '@/hooks/use-user';
import { useRouter } from 'next/navigation';
import { subDays, format, startOfDay } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from 'react-i18next';
import { DollarSign, ShoppingCart } from 'lucide-react';

interface DataPoint {
    date: string;
    amount: number;
}

const RWF_EXCHANGE_RATE = 1300;

export default function WalletPage() {
    const { user, userData, loading: userLoading } = useUser();
    const router = useRouter();
    const [chartData, setChartData] = useState<DataPoint[]>([]);
    const [totalAmount, setTotalAmount] = useState(0);
    const [loading, setLoading] = useState(true);
    const { t } = useTranslation();
    const isAdmin = userData?.role === 'admin';

    useEffect(() => {
        if (userLoading) return;
        if (!user) {
            router.push('/login');
            return;
        }

        const fetchWalletData = async () => {
            setLoading(true);
            try {
                let bookingsQuery;
                if (isAdmin) {
                    // Admin sees earnings from all confirmed bookings
                     bookingsQuery = query(
                        collection(db, "bookings"),
                        where("status", "==", "Confirmed")
                    );
                } else {
                    // User sees their own spending on all their bookings (pending or confirmed)
                    bookingsQuery = query(
                        collection(db, "bookings"),
                        where("userId", "==", user.uid)
                    );
                }

                const querySnapshot = await getDocs(bookingsQuery);

                const amountByDay = new Map<string, number>();
                let total = 0;

                // Initialize map for the last 7 days with 0 amount
                for (let i = 6; i >= 0; i--) {
                    const date = subDays(new Date(), i);
                    const formattedDate = format(date, 'MMM d');
                    amountByDay.set(formattedDate, 0);
                }

                querySnapshot.docs.forEach(doc => {
                    const bookingData = doc.data();
                    total += bookingData.price || 0;

                    if (bookingData.createdAt) {
                        const bookingDate = bookingData.createdAt.toDate();
                        if (bookingDate >= startOfDay(subDays(new Date(), 6))) {
                             const formattedDate = format(bookingDate, 'MMM d');
                             if (amountByDay.has(formattedDate)) {
                                amountByDay.set(formattedDate, (amountByDay.get(formattedDate) ?? 0) + (bookingData.price || 0));
                            }
                        }
                    }
                });

                const dataForChart = Array.from(amountByDay, ([date, amount]) => ({ date, amount }));
                
                setChartData(dataForChart);
                setTotalAmount(total);

            } catch (error) {
                console.error("Error fetching wallet data:", error);
            } finally {
                setLoading(false);
            }
        };
        
        fetchWalletData();
    }, [user, userData, isAdmin, router, userLoading]);

    const chartConfig = {
        amount: {
            label: isAdmin ? t('WalletPage.earningsLabel') : t('WalletPage.spendingLabel'),
            color: isAdmin ? 'hsl(var(--primary))' : 'hsl(var(--destructive))',
        },
    } satisfies ChartConfig;

    if (userLoading || loading) {
         return (
            <div className="space-y-6">
                <div>
                    <Skeleton className="h-8 w-48 mb-2" />
                    <Skeleton className="h-4 w-72" />
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium"><Skeleton className="h-4 w-24" /></CardTitle>
                             <Skeleton className="h-6 w-6 rounded-full" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-8 w-40 mt-1" />
                            <Skeleton className="h-4 w-32 mt-2" />
                        </CardContent>
                    </Card>
                </div>
                <Card>
                    <CardHeader>
                        <Skeleton className="h-6 w-52" />
                        <Skeleton className="h-4 w-64 mt-1" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-[350px] w-full" />
                    </CardContent>
                </Card>
            </div>
        );
    }
    
    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-lg font-semibold md:text-2xl font-headline">
                    {isAdmin ? t('WalletPage.adminTitle') : t('WalletPage.userTitle')}
                </h1>
                <p className="text-muted-foreground">
                    {isAdmin ? t('WalletPage.adminDescription') : t('WalletPage.userDescription')}
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            {isAdmin ? t('WalletPage.totalEarnings') : t('WalletPage.totalSpending')}
                        </CardTitle>
                        {isAdmin ? <DollarSign className="h-4 w-4 text-muted-foreground" /> : <ShoppingCart className="h-4 w-4 text-muted-foreground" />}
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${totalAmount.toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground">
                           Approx. {(totalAmount * RWF_EXCHANGE_RATE).toLocaleString('fr-RW')} RWF
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>{isAdmin ? t('WalletPage.earningsChartTitle') : t('WalletPage.spendingChartTitle')}</CardTitle>
                    <CardDescription>{isAdmin ? t('WalletPage.earningsChartDescription') : t('WalletPage.spendingChartDescription')}</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-[350px]">
                        <ChartContainer config={chartConfig}>
                            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                <CartesianGrid vertical={false} />
                                <XAxis
                                    dataKey="date"
                                    tickLine={false}
                                    tickMargin={10}
                                    axisLine={false}
                                />
                                <YAxis
                                    tickLine={false}
                                    axisLine={false}
                                    tickMargin={10}
                                    tickFormatter={(value) => `$${value}`}
                                    domain={[0, 'dataMax + 20']}
                                />
                                <ChartTooltip
                                    cursor={false}
                                    content={<ChartTooltipContent indicator="dot" />}
                                />
                                <Bar
                                    dataKey="amount"
                                    fill="var(--color-amount)"
                                    radius={4}
                                />
                            </BarChart>
                        </ChartContainer>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
