
"use client";

import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { subDays, format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { CartesianGrid, Line, LineChart, XAxis, YAxis, Tooltip } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from 'react-i18next';

interface BookingData {
    date: string;
    bookings: number;
}

export default function StatisticsPage() {
    const [chartData, setChartData] = useState<BookingData[]>([]);
    const [loading, setLoading] = useState(true);
    const { t } = useTranslation();

    useEffect(() => {
        const fetchBookingStats = async () => {
            setLoading(true);
            try {
                const sevenDaysAgo = Timestamp.fromDate(subDays(new Date(), 7));
                const bookingsQuery = query(
                    collection(db, "bookings"),
                    where("createdAt", ">=", sevenDaysAgo)
                );

                const querySnapshot = await getDocs(bookingsQuery);
                const bookingsByDay = new Map<string, number>();

                // Initialize map for the last 7 days with 0 bookings
                for (let i = 6; i >= 0; i--) {
                    const date = subDays(new Date(), i);
                    const formattedDate = format(date, 'MMM d');
                    bookingsByDay.set(formattedDate, 0);
                }

                // Populate map with actual booking counts
                querySnapshot.docs.forEach(doc => {
                    const bookingData = doc.data();
                    if (bookingData.createdAt) {
                        const bookingDate = bookingData.createdAt.toDate();
                        const formattedDate = format(bookingDate, 'MMM d');
                        if (bookingsByDay.has(formattedDate)) {
                            bookingsByDay.set(formattedDate, (bookingsByDay.get(formattedDate) ?? 0) + 1);
                        }
                    }
                });

                const dataForChart = Array.from(bookingsByDay, ([date, bookings]) => ({ date, bookings }));
                setChartData(dataForChart);

            } catch (error) {
                console.error("Error fetching booking statistics:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBookingStats();
    }, []);

    const chartConfig = {
        bookings: {
            label: 'Bookings',
            color: 'hsl(var(--primary))',
        },
    } satisfies ChartConfig;

    return (
        <div className="flex flex-col gap-8">
            <div>
                <h1 className="text-lg font-semibold md:text-2xl font-headline">
                    {t('StatisticsPage.title')}
                </h1>
                <p className="text-muted-foreground">
                    {t('StatisticsPage.description')}
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Weekly Bookings</CardTitle>
                    <CardDescription>Number of houses booked per day in the last week.</CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <Skeleton className="h-[350px] w-full" />
                    ) : chartData.length > 0 ? (
                        <div className="h-[350px]">
                        <ChartContainer config={chartConfig}>
                            <LineChart
                                data={chartData}
                                margin={{ top: 5, right: 20, left: -10, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis
                                    dataKey="date"
                                    tickLine={false}
                                    axisLine={false}
                                    tickMargin={8}
                                />
                                <YAxis
                                    tickLine={false}
                                    axisLine={false}
                                    tickMargin={8}
                                    allowDecimals={false}
                                />
                                <Tooltip content={<ChartTooltipContent />} />
                                <Line
                                    type="monotone"
                                    dataKey="bookings"
                                    stroke="var(--color-bookings)"
                                    strokeWidth={2}
                                    dot={true}
                                />
                            </LineChart>
                        </ChartContainer>
                        </div>
                    ) : (
                       <div className="flex items-center justify-center h-[350px]">
                            <p className="text-muted-foreground">No booking data available for the last 7 days.</p>
                       </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
