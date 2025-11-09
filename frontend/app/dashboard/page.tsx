'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Box, Card, CardContent, Stack, Typography, useTheme, Grid } from '@mui/material';
import PageContents from '@/components/PageContents';
import * as Api from 'api';
import { useTranslation } from 'react-i18next';
import { Textfit } from 'react-textfit';


export default function DashboardPage() {
    const mounted = useRef(false);
    const [dashboardData, setDashboardData] = useState<any | null>(null);
    const [dataRequested, setDataRequested] = useState(false);
    const { t } = useTranslation();

    useEffect(() => {
        mounted.current = true;

        if (!dataRequested) {
            Api.requestSession<any>({
                command: 'dashboard/fetch_data',
            })
                .then((data) => {
                    if (mounted.current) {
                        console.log('Dashboard data:', data);
                        setDashboardData(data);
                    }
                })


            setDataRequested(true);
            return;
        }
        return () => {
            mounted.current = false;
        };
    }, [dataRequested]);



    return (
        <PageContents requiredPermission='DASH_USE'>
            <Typography variant='h4' sx={{ mb: 2, fontWeight: 'bold' }}>
                {t("Dashboard")}
            </Typography>


            <Grid container spacing={4} sx={{ mb: 2 }}>
                {dashboardData ? (
                    dashboardData.dashboard.map((field, index) => (
                        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }} sx={{ display: 'flex', width: '100%' }} key={index}>
                            <StatCard {...field} />
                        </Grid>
                    ))
                ) : (
                    <Typography variant='h6'>{t('Loading...')}</Typography>
                )}
            </Grid>

        </PageContents>
    );
}

function StatCard({ title, count, hasPending = false }: StatCardProps) {
    const theme = useTheme();

    const { t } = useTranslation();
    const translatedTitle = t(title);

    useEffect(() => {
        window.dispatchEvent(new Event('resize'));
    }, [translatedTitle]);

    return (
        <Card
            variant='outlined'
            sx={{
                width: '100%',
                p: 3,
                borderRadius: 3,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                alignItems: 'center',
                textAlign: 'center',
            }}
        >
            <CardContent sx={{ width: '100%' }}>
                <Typography variant="h5" fontWeight="bold" color="textSecondary" gutterBottom>
                    <Textfit key={translatedTitle} min={12} max={24}>
                        {translatedTitle}
                    </Textfit>
                </Typography>
                <Stack direction="row" justifyContent="center" alignItems="center">
                    <Typography
                        variant="h4"
                        sx={{
                            color: hasPending ? 'red' : 'inherit',
                            fontWeight: 'bold',
                        }}
                    >
                        {count}
                    </Typography>
                </Stack>
            </CardContent>
        </Card>
    );
}

export type StatCardProps = {
    title: string;
    count: string;
    hasPending?: boolean;
};
