"use client";

import { Accordion, AccordionDetails, AccordionSummary, Box, Button, IconButton, Typography } from "@mui/material";
import React, { useEffect } from "react";
import * as F from 'tsui/Form';
import { InputFormField } from "../../tsui/Form/FormElements/FormFieldContext";
import * as Api from 'api';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useTranslation } from "react-i18next";
import * as GD from '@/data/global_dispatch';
import { usePermissions } from "../../api/auth";
import { estimateOtherExpensesItems, getEstimateOtherExpenseName } from "../../data/estimate_manual";
import { fixedNumber, fixedToThree } from "../../tslib/parse";
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import { confirmDialog } from "@/components/ConfirmationDialog";


interface Props {
    estimateId: string;
    viewOnly?: boolean;
}


export default function EstimateOtherExpensesAccordion(props: Props) {
    const { session, status, permissionsSet } = usePermissions();

    let form = F.useForm({ type: (session?.user && permissionsSet?.has?.('EST_EDT_OTHR_XPNS') && !props.viewOnly) ? 'update-fields' : 'displayonly' });


    const mounted = React.useRef(false);
    const [dataRequested, setDataRequested] = React.useState(false);
    const [progIndic, setProgIndic] = React.useState(false)
    const [data, setData] = React.useState<any | null>(null); //TODO change any to interface
    const [t] = useTranslation()

    useEffect(() => {
        const updateData = () => {
            setDataRequested(false);
        };

        GD.pubsub_.addListener(GD.estimateDataChangeId, updateData);

        return () => {
            GD.pubsub_.removeListener(GD.estimateDataChangeId, updateData);
        };
    }, []);

    useEffect(() => {
        setProgIndic(true)

        mounted.current = true;
        if (!dataRequested) {

            Api.requestSession<Api.ApiEstimates>({
                command: 'estimate/get',
                args: { estimateId: props.estimateId }
            })
                .then(myEstimatesList => {
                    if (mounted.current) {
                        console.log(myEstimatesList)

                        setData(myEstimatesList)
                    }
                    setProgIndic(false)

                })

            setDataRequested(true);
            return;
        }
        return () => { mounted.current = false }
    }, [dataRequested]);




    const onRemove = React.useCallback(
        (otherExpensesKey: string) => {
            confirmDialog(t('Are you sure?')).then((result) => {
                if (result.isConfirmed) {

                    Api.requestSession<any>({
                        command: 'estimate/remove_other_expenses',
                        args: { estimateId: props.estimateId, otherExpensesKey: otherExpensesKey },
                    }).then(() => {
                        setDataRequested(false)
                    });
                }
            });
        },
        [data]
    );

    const handleChange = async (e: InputFormField) => {
        let myEstimatesList;

        if (e.fieldType === "select") {
            const getOriginalKey = e.origValue;
            const getNewKey = e.value;

            const expenses = Array.isArray(data?.otherExpenses) ? data.otherExpenses : [];
            const keyAlreadyExists = expenses.some(expense => Object.keys(expense).includes(getNewKey));

            if (keyAlreadyExists) {
                return; 
            }

            myEstimatesList = await Api.requestSession<any>({
                command: "estimate/update_other_expenses_key",
                args: {
                    estimateId: props.estimateId,
                    originalKey: getOriginalKey,
                    newKey: getNewKey,
                },
            });
        } else if (e.fieldType === "text") {
            const getFieldKey = e.id;
            const getFieldValue = e.value;

            myEstimatesList = await Api.requestSession<any>({
                command: "estimate/update_other_expenses_value",
                args: {
                    estimateId: props.estimateId,
                    fieldKey: getFieldKey,
                    fieldValue: getFieldValue,
                },
            });

            GD.pubsub_.dispatch(GD.estimateDataChangeId);
        }


        setData(myEstimatesList);
        setDataRequested(false);
        setProgIndic(false);
    };



    const handleAddExpense = async () => {
        const expenses = Array.isArray(data?.otherExpenses) ? data.otherExpenses : [];
        const exists = expenses.some((expense) =>
            Object.keys(expense).includes("typeOfCost")
        );

        const myEstimatesList = await Api.requestSession<any>({
            command: "estimate/add_item_in_other_expenses",
            args: {
                estimateId: props.estimateId,
            },
        });
        setData(myEstimatesList);
    };


    return (
        <Box sx={{ mt: 10, width: '100%' }}>
            <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography>{t('Other Expenses')}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                    {(Array.isArray(data?.otherExpenses) ? data.otherExpenses : []).map((expense, index) => {
                        const expenseKey = Object.keys(expense)[0];
                        const expenseValue = expense[expenseKey];

                        if ((session?.user && (!permissionsSet?.has?.('EST_EDT_OTHR_XPNS') || props.viewOnly)) && expenseKey === 'typeOfCost' && expenseValue === 0) {
                            return null;
                        }

                        console.log("expense", expense, expenseValue);

                        const usedExpenseKeys = (data?.otherExpenses || []).map(exp => Object.keys(exp)[0]);
                        const filteredExpenseItems = estimateOtherExpensesItems.filter(item =>
                            item.id === expenseKey || !usedExpenseKeys.includes(item.id)
                        );


                        let percentagePriceCalc = 0;
                        if (expenseValue && data?.totalCost) {
                            percentagePriceCalc = expenseValue * data?.totalCost / 100;
                        }

                        return (
                            <F.PageForm
                                key={index}
                                form={form}
                                size="xl"
                                onFieldUpdate={handleChange}
                            >
                                {(session?.user && permissionsSet?.has?.('EST_EDT_OTHR_XPNS') && !props.viewOnly)
                                    ?
                                    <F.SelectField
                                        form={form}
                                        xs={7}
                                        id={`${expenseKey}-${index}`}
                                        items={filteredExpenseItems}
                                        value={t(expenseKey) ?? "typeOfCost"}
                                        label="Type of cost"
                                    />
                                    :
                                    <F.InputText
                                        form={form}
                                        xs={7}
                                        id={`${expenseKey}-${index}`}
                                        value={t(expenseKey === 'typeOfCost' ? "" : t(getEstimateOtherExpenseName(expenseKey)))}
                                        label={expenseKey === 'typeOfCost' ? "" : t(getEstimateOtherExpenseName(expenseKey))}
                                        placeholder={expenseKey === 'typeOfCost' ? "" : t(getEstimateOtherExpenseName(expenseKey))}
                                    />
                                }
                                <F.InputText
                                    form={form}
                                    xs={2}
                                    id={expenseKey}
                                    value={expenseValue === 0 ? "0" : expenseValue}
                                    label="Percentage(%)"
                                    placeholder="Percentage(%)"
                                    validate='double-number'
                                />

                                <F.InputText
                                    isThousandsSeparator={true}
                                    readonly
                                    form={form}
                                    xs={2}
                                    xsHalf
                                    id={'percentagePrice'}
                                    value={fixedNumber(percentagePriceCalc)}
                                    label="Price"
                                    placeholder="Price"
                                    validate="positive-number"
                                />

                                {!props.viewOnly &&
                                    <IconButton
                                        component='div'
                                        onClick={(e) => {
                                            console.log('I am here')
                                            e.stopPropagation();
                                            onRemove(expenseKey);
                                        }}
                                    >
                                        <DeleteForeverIcon />
                                    </IconButton>
                                }
                            </F.PageForm>

                        );
                    })}

                    {(session?.user && permissionsSet?.has?.('EST_EDT_OTHR_XPNS') && !props.viewOnly) &&
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                            <Button onClick={handleAddExpense} variant="contained" sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                {t("Add expense type")}
                            </Button>
                        </Box>
                    }
                </AccordionDetails>
            </Accordion>
        </Box>
    );

}
