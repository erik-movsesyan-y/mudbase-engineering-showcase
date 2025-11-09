'use client';

import React from 'react';

import { Dialog, DialogContent, DialogTitle, IconButton } from '@mui/material';

import CloseIcon from '@mui/icons-material/Close';
import PrintIcon from '@mui/icons-material/Print';


import EstimateInfoAccordionContent from '../../components/estimate/EstimateInfoAccardionContent';
import EstimateThreeLevelNestedAccordion from '../../components/estimate/EstimateThreeLevelAccordion';


import * as F from 'tsui/Form';
import ProgressIndicator from '../../tsui/ProgressIndicator';
import EstimateOtherExpensesAccordion from '../../components/estimate/EstimateOtherExpensesAccardion';

import { runPrintEstimate } from '@/lib/print_estimate';
import { usePermissions } from '@/api/auth';


interface Props {
    estimateId: string;
    estimateTitle: string;
    onClose: () => void;
    onConfirm?: () => void;

    isOnlyEstInfo?: boolean;
}

export default function EstimatePageDialog(props: Props) {
    const { session, permissionsSet } = usePermissions();

    const [progIndic, setProgIndic] = React.useState(false);

    const handleDataUpdated = (updated: boolean) => {
        if (updated) {
            props.onConfirm?.();
        }
    };

    return (
        <Dialog
            fullScreen
            open={true}
            onClose={(event, reason) => {
                if (reason !== 'backdropClick') {
                    props.onClose();
                }
            }}

            slotProps={{
                paper: {
                    style: {
                        padding: 5,
                    },
                },
            }}
            sx={{
                '& .MuiDialog-container': {
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 5,
                },
            }}
        >
            <DialogTitle sx={{ m: 0, pt: 1, pb: 0 }} id='customized-dialog-title'>
                {props.estimateTitle}
            </DialogTitle>

            <IconButton
                aria-label='print'
                onClick={() => runPrintEstimate(props.estimateId)}
                sx={(theme) => ({
                    position: 'absolute',
                    right: 48,
                    top: 8,
                    color: theme.palette.grey[500],
                })}
            >
                <PrintIcon />
            </IconButton>


            <IconButton
                aria-label='close'
                onClick={props.onClose}
                sx={(theme) => ({
                    position: 'absolute',
                    right: 8,
                    top: 8,
                    color: theme.palette.grey[500],
                })}
            >
                <CloseIcon />
            </IconButton>

            <DialogContent>
                <ProgressIndicator show={progIndic} background='backdrop' />

                <EstimateInfoAccordionContent estimateId={props.estimateId} onDataUpdated={handleDataUpdated} />

                <EstimateThreeLevelNestedAccordion isOnlyEstInfo={props.isOnlyEstInfo} estimateId={props.estimateId} onDataUpdated={handleDataUpdated} />

                {session?.user && !permissionsSet?.has?.('EST_CRT_BY_BNK') &&
                    <EstimateOtherExpensesAccordion estimateId={props.estimateId} />
                }
            </DialogContent>
        </Dialog>
    );
}
