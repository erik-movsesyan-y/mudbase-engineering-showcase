'use client';

import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Link, TextField, Typography } from '@mui/material';
import React from 'react';
import * as F from 'tsui/Form';
import { InputFormField } from '../../tsui/Form/FormElements/FormFieldContext';
import * as Api from 'api';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useTranslation } from 'react-i18next';
import * as GD from '@/data/global_dispatch';
import { usePermissions } from '../../api/auth';
import ProgressIndicator from '../../tsui/ProgressIndicator';
import { fixedNumber, fixedToThree } from '../../tslib/parse';

interface Props {
    estimateId: string;
    onDataUpdated?: (updated: boolean) => void;

}


const constrData = [
    {
        id: 'currentRenovation',
        label: 'Current Renovation',
    },
    {
        id: 'renovation',
        label: 'Renovation',
    },
    {
        id: 'majorRepairs',
        label: 'Major repairs',
    },
    {
        id: 'reconstruction',
        label: 'Reconstruction',
    },
    {
        id: 'reinforcement',
        label: 'Reinforcement',
    },
    {
        id: 'restorationWork',
        label: 'Restoration Work',
    },
    {
        id: 'construction',
        label: 'Construction',
    },
];

export default function EstimateInfoAccordionContent(props: Props) {
    const { session, status, permissionsSet } = usePermissions();

    let form = F.useForm({
        type: session?.user && permissionsSet?.has?.('EST_EDT_INFO') ? 'update-fields' : 'readonly',
    });

    const mounted = React.useRef(false);
    const [dataRequested, setDataRequested] = React.useState(false);
    const [progIndic, setProgIndic] = React.useState(false);
    const [loading, setLoading] = React.useState(false);
    const [data, setData] = React.useState<any | null>(null);
    const [t] = useTranslation();


    React.useEffect(() => {
        const updateData = () => {
            setDataRequested(false);
        };

        GD.pubsub_.addListener('estimateMaterialDataChange', updateData);

        return () => {
            GD.pubsub_.removeListener('estimateMaterialDataChange', updateData);
        };
    }, []);

    React.useEffect(() => {
        setProgIndic(true);

        mounted.current = true;
        if (!dataRequested) {
            Api.requestSession<any>({
                command: 'estimate/get',
                args: { estimateId: props.estimateId },
            }).then((myEstimatesList) => {
                if (mounted.current) {
                    setData(myEstimatesList);
                }
                setProgIndic(false);
            });

            setDataRequested(true);
            return;
        }
        return () => {
            mounted.current = false;
        };
    }, [dataRequested]);


    const handleChange = async (e: InputFormField) => {
        const getFieldKey = e.id;
        const getFieldValue = e.value;
        if (getFieldKey && getFieldValue) {
            let myEstimatesList = await Api.requestSession<any>({
                command: 'estimate/rename',
                args: {
                    estimateId: props.estimateId,
                    fieldKey: getFieldKey,
                    fieldValue: getFieldValue,
                }, //TODO: remove this _id hardCode
            });

            console.log(myEstimatesList);
            setData(myEstimatesList);
            setDataRequested(false);
            setProgIndic(false);

            props.onDataUpdated?.(true);
        }
    };

    
    if (loading) {
        return <ProgressIndicator show={loading} background='backdrop' />;
    }

    return (
        <>
          
            <Accordion defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography>{t('Information')}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <F.PageForm form={form} size='xl' onFieldUpdate={handleChange}>
                        <F.InputText xsHalf id='name' value={data?.name} label='Title' placeholder='Title' />
                        <F.InputText xsHalf id='address' value={data?.address} label='Address' placeholder='Address' />

                        <F.InputText
                            isThousandsSeparator={true}
                            readonly
                            xsQuarter
                            id='totalCost'
                            value={fixedNumber(data?.totalCost) ?? '0'}
                            label='Total Cost AMD'
                            placeholder='Total Cost AMD'
                        />

                        <F.InputText
                            isThousandsSeparator={true}
                            readonly
                            xsQuarter
                            id='totalCostWithOtherExpenses'
                            value={fixedNumber(data?.totalCostWithOtherExpenses) ?? '0'}
                            label='Total Cost With Other Expenses AMD'
                            placeholder='Total Cost With Other Expenses AMD'
                        />
                        <F.SelectField
                            xsQuarter
                            id='constructionType'
                            items={constrData}
                            value={data?.constructionType}
                            label={data?.constructionType ?? 'Type of construction'}
                        />
                      
                        <F.InputText
                            xsQuarter
                            id='constructionSurface'
                            value={data?.constructionSurface}
                            label={data?.constructionSurface ?? 'Construction surface'}
                            placeholder={data?.constructionSurface ?? 'Construction surface'}
                        />
                    </F.PageForm>
                </AccordionDetails>
            </Accordion>
        </>
    );
}
