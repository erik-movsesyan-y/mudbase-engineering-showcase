import React, {useRef, useState} from 'react';
import {
    Accordion,
    AccordionSummary,
    AccordionDetails,
    CircularProgress,
    Typography,
    IconButton,
    Button,
    MenuItem,
    Menu,
    Box,
    Stack,
    Tooltip,
} from '@mui/material';

import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ArchitectureIcon from '@mui/icons-material/Architecture';
import SouthWestIcon from '@mui/icons-material/SouthWest';
import NorthEastIcon from '@mui/icons-material/NorthEast';
import VerticalAlignCenterIcon from '@mui/icons-material/VerticalAlignCenter';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';

import * as Api from 'api';
import * as EstimateApi from '@/api/estimate';
import * as EstimateItemsApi from 'api/estimate_items';
import {EstimateSubsectionsDisplayData} from '../../data/estimate_subsections_display_data';
import UserPageAddEstimateItemDialog from '../../app/offers/UserPageAddEstimateItemDIalog';
import {EstimateLaborItemDisplayData} from '../../data/estimate_items_data';
import EstimateSubsectionButtonDialog from './EstimateAddSubsectionDialog';
import {EstimateLaborEditDialog} from './EstimateLaborEditDialog';
import {EstimateMaterialsListDialog} from './EstimateMaterialsListDialog';

import * as EstimateSectionsApi from '@/api/estimate';
import {EstimateSectionsDisplayData} from '../../data/estimate_sections_display_data';
import ProgressIndicator from '../../tsui/ProgressIndicator';
import EstimateSectionButtonDialog from './EstimateAddSectionDialog';
import {EstimateRenameDialog} from './EstimateRenameDIalog';
import {EstimateLaborDeleteDialog} from './EstimateLaborDeleteDIalog';
import EstimatedItemPresesntViewDialog from './EstimatedItemPresesntViewDialog';
import {useSession} from 'next-auth/react';
import {useTranslation} from 'react-i18next';
import {validateDoubleInteger, validatePositiveDoubleInteger, validatePositiveInteger} from '../../tslib/validate';
import {usePermissions} from '../../api/auth';
import {confirmDialog} from '../ConfirmationDialog';
import DataTableComponent from '../DataTableComponent';
import {mainIconColor, materialIconHeight} from '../../theme';
import ImgElement from '../../tsui/DomElements/ImgElement';

import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import {normalizeArmenianDecimalPoint, parseThousandsSeparator, roundNumber, roundToThree} from '../../tslib/parse';
import {PageButton} from '@/tsui/Buttons/PageButton';
import {formatCurrency, formatCurrencyRoundedSymbol} from '@/lib/format_currency';
import {EstimateRootAccordion, EstimateRootAccordionDetails, EstimateRootAccordionSummary} from '@/components/AccordionComponent';
import MaterialsTwoPartDialog from '@/app/offers/MaterialsTwoPartDialog';
import {makeMultilineTableCell} from '@/lib/format_date';

interface AccardionItem {
    _id: string;
    label: string;
    totalCost: number;
    isLoading?: boolean;
    children?: AccardionItem[];
    fullCode?: string;
    itemName?: string;
    itemChangableName?: string;
    itemMeasurementUnit?: string;
    itemFullCode?: string;
    companyNameMadeOffer?: string;
    presentItemOfferAveragePrice?: number;
    itemLaborHours?: number;
    quantity?: number;
    itemChangableAveragePrice?: number;
    itemAveragePrice?: number;
    itemUnitPrice?: number;
    itemTotalCost?: number;
    itemWithoutMaterial?: number;
    materialUnitPrice?: number;
    materialTotalCost?: number;
    materialQuantity?: number;
    priceWithMaterial?: number;
    unitPrice?: number;
}

const fetchData = async (parentId: string, level: number) => {
    return new Promise<any[]>((resolve) => {
        if (level === 2) {
            Api.requestSession<EstimateApi.ApiEstimateSubsection[]>({
                command: `estimate/fetch_subsections`,
                args: {estimateSectionId: parentId},
            })
                .then((estimateSubsectionsList) => {
                    let estimateSubsectionsData: EstimateSubsectionsDisplayData[] = [];
                    for (let estimateSubsection of estimateSubsectionsList) {
                        estimateSubsectionsData.push(new EstimateSubsectionsDisplayData(estimateSubsection));
                    }
                    resolve(estimateSubsectionsData);
                })
                .catch();
        } else if (level === 3) {
            Api.requestSession<EstimateItemsApi.ApiEstimateLaborItem[]>({
                command: 'estimate/fetch_labor_items',
                args: {estimateSubsectionId: parentId},
            })
                .then((estimateLaborItemsResData) => {
                    let estimateLaborItemsData: EstimateLaborItemDisplayData[] = [];
                    for (let estimateLaborItem of estimateLaborItemsResData) {
                        estimateLaborItemsData.push(new EstimateLaborItemDisplayData(estimateLaborItem));
                    }
                    resolve(estimateLaborItemsData);
                })
                .catch();
        }
    });
};

const updateNestedChildren = (items: AccardionItem[], parentId: string, newChildren: AccardionItem[], isLoading: boolean): AccardionItem[] => {
    return items.map((item) => {
        if (item._id === parentId) {
            return {...item, children: isLoading ? undefined : newChildren, isLoading};
        } else if (item.children) {
            return {...item, children: updateNestedChildren(item.children, parentId, newChildren, isLoading)};
        }
        return item;
    });
};

interface Props {
    estimateId: string;
    isOnlyEstInfo?: boolean;
    onDataUpdated?: (updated: boolean) => void;
}

export default function EstimateThreeLevelNestedAccordion(props: Props) {
    const {session, status, permissionsSet} = usePermissions();
    const permAddFields = session?.user && permissionsSet?.has?.('EST_ADD_FLDS');
    const [openAddSubsectionDialog, setOpenAddSubsectionDialog] = React.useState(false);
    const [openAddSubsectionDialogCurrentSectionId, setOpenAddSubsectionDialogCurrentSectionId] = React.useState<string | null>(null);
    const [openAddSectionDialog, setOpenAddSectionDialog] = React.useState(false);
    let [estimateRenameId, setEstimateRenameId] = React.useState<string | null>(null);
    let [estimateRenameDialogLabel, setEstimateRenameDialogLabel] = React.useState<string | null>(null);
    const [estimateRenameDialogType, setEstimateRenameDialogType] = React.useState<'section' | 'subsection' | null>(null);
    let [estimatedLaborItemDetailsId, setEstimatedLaborItemDetailsId] = React.useState<string | null>(null);
    let [estimatedLaborItemName, setEstimatedLaborItemName] = React.useState<string | null>(null);
    let [editLaborEstimateLaborItemIdEditId, setEditLaborEstimateLaborItemId] = React.useState<string | null>(null);
    let [editMaterialsEstimateLaborItemId, setEditMaterialsEstimateLaborItemId] = React.useState<string | null>(null);
    let [removeLaborEstimateLaborItemId, setRemoveLaborEstimateLaborItemId] = React.useState<string | null>(null);
    const [openAddOfferDialogType, setOpenAddOfferDialogType] = React.useState<'labor' | 'material' | null>(null);
    const [openAddOfferDialogTypeWithouSubsection, setOpenAddOfferDialogTypeWithouSubsection] = React.useState<'labor' | 'material' | null>(null);
    const [selectedChildId, setSelectedChildId] = React.useState<string | null>(null);
    const [estimatedLaborOfferViewId, setEstimatedLaborOfferViewId] = React.useState<string | null>(null);
    const [estimatedLaborOfferViewChangableItemName, setEstimatedLaborOfferViewChangableItemName] = React.useState<string | null>(null);
    const [items, setItems] = useState<AccardionItem[]>([]);
    const [estimatedLaborItemId, setEstimatedLaborItemId] = React.useState<string | null>(null);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [expandedAccordions, setExpandedAccordions] = useState<string[]>([]);
    const mounted = React.useRef(false);
    const [dataRequested, setDataRequested] = React.useState(false);
    const [progIndic, setProgIndic] = React.useState(false);
    const [t] = useTranslation();
    const [currentSectionId, setCurrentSectionId] = useState<string | null>(null);
    const [currentSubsectionId, setCurrentSubsectionId] = useState<string | null>(null);

    const onCancelDialog = React.useCallback((event, reason) => {
        if (reason && (reason === 'backdropClick' || reason === 'escapeKeyDown')) return;
    }, []);

    React.useEffect(() => {
        setProgIndic(true);
        mounted.current = true;
        if (!dataRequested) {
            Api.requestSession<EstimateSectionsApi.ApiEstimateSecttion[]>({
                command: 'estimate/fetch_sections',
                args: {
                    estimateId: props.estimateId,
                },
            })
                .then((estimateSectionsList) => {
                    if (mounted.current) {
                        let estimateSectionsData: EstimateSectionsDisplayData[] = [];
                        for (let estimateSection of estimateSectionsList) {
                            estimateSectionsData.push(new EstimateSectionsDisplayData(estimateSection));
                        }
                        const accordionData = [] as any;
                        estimateSectionsData.forEach((chosenCategory) => {
                            accordionData.push({
                                _id: chosenCategory._id,
                                label: chosenCategory.name,
                                totalCost: chosenCategory.totalCost ? roundNumber(chosenCategory.totalCost) : 0,
                                children: [],
                            });
                        });
                        setItems(accordionData);
                    }
                    setProgIndic(false);
                })
                .catch();
            setDataRequested(true);
            return;
        }
        return () => {
            mounted.current = false;
        };
    }, [dataRequested]);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
        setAnchorEl(null);
    };
    const handleEditLabor = (currentOfferItemEditId: string) => {
        setEditLaborEstimateLaborItemId(currentOfferItemEditId);
        setAnchorEl(null);
    };
    const handleEditMaterials = (currentOfferItemEditId: string) => {
        setEditMaterialsEstimateLaborItemId(currentOfferItemEditId);
        setAnchorEl(null);
    };

    const handleRemoveLabor = (currentOfferItemEditId: string) => {
        setAnchorEl(null);
        confirmDialog(`Are you sure you want to remove ${estimatedLaborItemName}?`).then((result) => {
            if (result.isConfirmed) {
                Api.requestSession<any>({
                    command: 'estimate/remove_labor_item',
                    args: {
                        estimateLaborItemId: currentOfferItemEditId,
                    },
                })
                    .then(() => {
                        refreshEverything();
                    })
                    .finally(() => {
                        setRemoveLaborEstimateLaborItemId(null);
                        setEstimatedLaborItemName(null);
                    });
            }
        });
    };

    const onRemove = React.useCallback(
        (type: 'section' | 'subsection', id: string) => {
            confirmDialog(t('Are you sure?')).then((result) => {
                if (result.isConfirmed) {
                    if (type === 'section') {
                        Api.requestSession<any>({
                            command: 'estimate/remove_section',
                            args: {estimateSectionId: id},
                        }).then(() => {
                            refreshEverythingAfterRemovingSecOrSubsec(true);
                        });
                    } else if (type === 'subsection') {
                        Api.requestSession<any>({
                            command: 'estimate/remove_subsection',
                            args: {estimateSubsectionId: id},
                        }).then(() => {
                            refreshEverythingAfterRemovingSecOrSubsec(true);
                        });
                    }
                }
            });
        },
        [items]
    );

    const handleUpdateRow = async (newRow, oldRow) => {
        if (JSON.stringify(newRow) === JSON.stringify(oldRow)) {
            return oldRow;
        }

        if (!newRow || !newRow._id || !oldRow || !oldRow._id) {
            return oldRow;
        }

        const isPositiveInteger: boolean = validateDoubleInteger(newRow.quantity);
        const isPositiveIntegerPrice: boolean = validateDoubleInteger(newRow.itemChangableAveragePrice);
        const isPositiveIntegerLaborHours: boolean = validateDoubleInteger(newRow.itemLaborHours);
        if (
            (newRow.quantity && !isPositiveInteger) ||
            (newRow.itemChangableAveragePrice && !isPositiveIntegerPrice) ||
            (newRow.itemLaborHours && !isPositiveIntegerLaborHours)
        ) {
            return oldRow;
        }
        newRow.quantity = normalizeArmenianDecimalPoint(newRow.quantity);
        newRow.itemChangableAveragePrice = normalizeArmenianDecimalPoint(newRow.itemChangableAveragePrice);
        newRow.itemLaborHours = normalizeArmenianDecimalPoint(newRow.itemLaborHours);

        const response = await Api.requestSession<Api.ApiEstimateLaborItem>({
            command: `estimate/update_labor_item`,
            args: {estimatedLaborId: oldRow._id},
            json: newRow,
        });

        refreshEverything(true);

        return {...newRow};
    };

    const getDescendantIds = (item: AccardionItem): string[] => {
        let ids: string[] = [];
        if (item.children) {
            item.children.forEach((child) => {
                ids.push(child._id);
                ids = ids.concat(getDescendantIds(child));
            });
        }
        return ids;
    };

    const handleAccordionChange = (id: string, level: number) => async (_event: React.SyntheticEvent, isExpanded: boolean) => {
        if (isExpanded) {
            await fetchChildren(id, level);
            setExpandedAccordions((prev) => [...prev, id]);
        } else {
            if (level === 2) {
                const sectionItem = items.find((item) => item._id === id);
                if (sectionItem) {
                    const descendantIds = getDescendantIds(sectionItem);
                    setExpandedAccordions((prev) => prev.filter((accId) => accId !== id && !descendantIds.includes(accId)));
                } else {
                    setExpandedAccordions((prev) => prev.filter((accId) => accId !== id));
                }
            } else {
                setExpandedAccordions((prev) => prev.filter((accId) => accId !== id));
            }
        }
    };

    const mapLevelItem = (item: any): AccardionItem => {
        let itemArr: AccardionItem = {} as AccardionItem;
        itemArr._id = item._id;
        itemArr.label = item.name;
        itemArr.totalCost = roundNumber(item.totalCost);
        itemArr.children = [];
        itemArr.isLoading = false;
        itemArr.fullCode = item.fullCode;
        itemArr.itemName = item.itemName;
        itemArr.itemChangableName = item.itemChangableName;
        itemArr.itemFullCode = item.itemFullCode;
        itemArr.companyNameMadeOffer = item.accountName;
        itemArr.quantity = roundToThree(item.quantity);
        itemArr.itemChangableAveragePrice = roundToThree(item.itemChangableAveragePrice);
        itemArr.itemAveragePrice = item.itemAveragePrice;
        itemArr.itemMeasurementUnit = item.itemMeasurementUnit;
        itemArr.itemLaborHours = item.itemLaborHours;
        itemArr.presentItemOfferAveragePrice = roundToThree(item.presentItemOfferAveragePrice);
        if (item.itemUnitPrice) {
            itemArr.itemUnitPrice = roundToThree(item.itemUnitPrice);
            itemArr.itemTotalCost = roundNumber(item.quantity * item.itemUnitPrice);
        }
        if (item.quantity && item.itemChangableAveragePrice) {
            itemArr.itemWithoutMaterial = roundNumber(item.quantity * item.itemChangableAveragePrice);
        }
        itemArr.materialTotalCost = roundNumber(item.materialTotalCost ?? 0);
        if (itemArr.itemWithoutMaterial) {
            itemArr.priceWithMaterial = roundNumber((itemArr.itemWithoutMaterial ?? 0) + (item.materialTotalCost ?? 0));
            if (itemArr.itemLaborHours) {
                if (itemArr.itemLaborHours === 0) {
                    itemArr.unitPrice = 0;
                } else {
                    itemArr.unitPrice = roundNumber(itemArr.priceWithMaterial / item.quantity);
                }
            }
        }
        return itemArr;
    };

    const fetchChildren = async (parentId: string, level: number): Promise<void> => {
        setItems((prevItems) => prevItems.map((item) => (item._id === parentId ? {...item, isLoading: true} : item)));
        const fetchedData = await fetchData(parentId, level);

        if (level === 2 && fetchedData.length > 0) {
            const hasNamedSubsection = fetchedData.some((sub) => sub.name.trim() !== '');
            if (!hasNamedSubsection) {
                const emptySubsectionId = fetchedData[0]._id;
                const fetchedItems = await fetchData(emptySubsectionId, 3);
                const emptySubsection: AccardionItem = {
                    _id: emptySubsectionId,
                    label: '',
                    totalCost: 0,
                    children: fetchedItems.map((item) => {
                        const newItem: any = {
                            _id: item._id,
                            label: item.itemChangableName ?? 'Unnamed Item',
                            totalCost: item.totalCost ? roundNumber(item.totalCost) : 0,
                            isLoading: false,
                            fullCode: item.fullCode,
                            itemName: item.itemName,
                            itemChangableName: item.itemChangableName,
                            itemMeasurementUnit: item.itemMeasurementUnit,
                            itemFullCode: item.itemFullCode,
                            companyNameMadeOffer: item.accountName,
                            presentItemOfferAveragePrice: roundToThree(item.presentItemOfferAveragePrice),
                            itemLaborHours: item.itemLaborHours,
                            quantity: roundToThree(item.quantity),
                            itemChangableAveragePrice: roundToThree(item.itemChangableAveragePrice),
                            itemAveragePrice: roundToThree(item.itemAveragePrice),
                            materialUnitPrice: roundToThree(item.materialUnitPrice),
                            materialQuantity: item.materialQuantity,
                        };
                        if (item.itemUnitPrice) {
                            newItem.itemUnitPrice = roundToThree(item.itemUnitPrice);
                            newItem.itemTotalCost = roundNumber(item.quantity * item.itemUnitCost);
                        }
                        if (item.quantity && item.itemChangableAveragePrice) {
                            newItem.itemWithoutMaterial = roundNumber(item.quantity * item.itemChangableAveragePrice);
                        }
                        newItem.materialTotalCost = roundNumber(item.materialTotalCost ?? 0);
                        newItem.priceWithMaterial = roundNumber((newItem.itemWithoutMaterial ?? 0) + (item.materialTotalCost ?? 0));
                        if (newItem.itemLaborHours) {
                            if (newItem.itemLaborHours === 0) {
                                newItem.unitPrice = 0;
                            } else {
                                newItem.unitPrice = roundNumber(newItem.priceWithMaterial / item.quantity);
                            }
                        }
                        return newItem;
                    }),
                    isLoading: false,
                };
                setItems((prevItems) => updateNestedChildren(prevItems, parentId, [emptySubsection], false));
                return;
            }
        }

        const newData: AccardionItem[] = [] as AccardionItem[];
        fetchedData.forEach((item) => {
            let itemArr: AccardionItem = {} as AccardionItem;
            itemArr._id = item._id;
            itemArr.label = item.name;
            itemArr.totalCost = roundNumber(item.totalCost);
            itemArr.children = [];
            itemArr.isLoading = false;
            itemArr.fullCode = item.fullCode;
            itemArr.itemName = item.itemName;
            itemArr.itemChangableName = item.itemChangableName;
            itemArr.itemFullCode = item.itemFullCode;
            itemArr.companyNameMadeOffer = item.accountName;
            itemArr.quantity = roundToThree(item.quantity);
            itemArr.itemChangableAveragePrice = roundToThree(item.itemChangableAveragePrice);
            itemArr.itemAveragePrice = item.itemAveragePrice;
            itemArr.itemMeasurementUnit = item.itemMeasurementUnit;
            itemArr.itemLaborHours = item.itemLaborHours;
            itemArr.presentItemOfferAveragePrice = roundToThree(item.presentItemOfferAveragePrice);
            if (item.itemUnitPrice) {
                itemArr.itemUnitPrice = roundToThree(item.itemUnitPrice);
                itemArr.itemTotalCost = roundNumber(item.quantity * item.itemUnitPrice);
            }
            if (item.quantity && item.itemChangableAveragePrice) {
                itemArr.itemWithoutMaterial = roundNumber(item.quantity * item.itemChangableAveragePrice);
            }
            itemArr.materialTotalCost = roundNumber(item.materialTotalCost ?? 0);
            if (itemArr.itemWithoutMaterial) {
                itemArr.priceWithMaterial = roundNumber((itemArr.itemWithoutMaterial ?? 0) + (item.materialTotalCost ?? 0));
                if (itemArr.itemLaborHours) {
                    if (itemArr.itemLaborHours === 0) {
                        itemArr.unitPrice = 0;
                    } else {
                        itemArr.unitPrice = roundNumber(itemArr.priceWithMaterial / item.quantity);
                    }
                }
            }
            newData.push(itemArr);
        });
        setItems((prevItems) => updateNestedChildren(prevItems, parentId, newData, false));
    };

    const refreshAllAccordions = async () => {
        const itemsWithUpdatedLevel3 = await Promise.all(
            items.map(async (item) => {
                if (expandedAccordions.includes(item._id) && item.children) {
                    const updatedLevel2Children = await Promise.all(
                        item.children.map(async (subItem) => {
                            if (expandedAccordions.includes(subItem._id)) {
                                const fetchedLevel3Data = await fetchData(subItem._id, 3);
                                const level3Items: AccardionItem[] = [];
                                fetchedLevel3Data.forEach((level3Item) => {
                                    level3Items.push(mapLevelItem(level3Item));
                                });
                                return {...subItem, children: level3Items, isLoading: false};
                            }
                            return subItem;
                        })
                    );
                    return {...item, children: updatedLevel2Children, isLoading: false};
                }
                return item;
            })
        );

        const itemsWithUpdatedLevel2 = await Promise.all(
            itemsWithUpdatedLevel3.map(async (item) => {
                if (expandedAccordions.includes(item._id)) {
                    const fetchedLevel2Data = await fetchData(item._id, 2);
                    const newLevel2Items: AccardionItem[] = [];
                    fetchedLevel2Data.forEach((level2Item) => {
                        newLevel2Items.push(mapLevelItem(level2Item));
                    });
                    if (newLevel2Items.length > 0 && newLevel2Items[0].label.trim() === '') {
                        const emptySubsectionId = newLevel2Items[0]._id;
                        const fetchedLevel3Data = await fetchData(emptySubsectionId, 3);
                        const level3Items: AccardionItem[] = [];
                        fetchedLevel3Data.forEach((level3Item) => {
                            level3Items.push(mapLevelItem(level3Item));
                        });
                        newLevel2Items[0].children = level3Items;
                    } else {
                        const mergedLevel2Items = newLevel2Items.map((backendSub) => {
                            const existingSub = item.children?.find((sub) => sub._id === backendSub._id);
                            if (existingSub && existingSub.children && existingSub.children.length > 0) {
                                return {...backendSub, children: existingSub.children};
                            }
                            return backendSub;
                        });
                        newLevel2Items.splice(0, newLevel2Items.length, ...mergedLevel2Items);
                    }
                    return {...item, children: newLevel2Items, isLoading: false};
                }
                return item;
            })
        );
        setItems(itemsWithUpdatedLevel2);
    };

    const refreshSections = async () => {
        const fetchedSections = await Api.requestSession<EstimateSectionsApi.ApiEstimateSecttion[]>({
            command: 'estimate/fetch_sections',
            args: {estimateId: props.estimateId},
        });

        setItems((prevItems) =>
            fetchedSections.map((section) => {
                const existingSection = prevItems.find((s) => s._id === section._id);
                return {
                    _id: section._id,
                    label: section.name,
                    totalCost: section.totalCost ? roundNumber(section.totalCost) : 0,
                    children: existingSection ? existingSection.children : [],
                };
            })
        );
    };

    const refreshEverything = async (showProgIndic: boolean = true) => {
        if (showProgIndic) {
            setProgIndic(true);
        }
        await refreshAllAccordions();
        await refreshSections();
        if (props.onDataUpdated) {
            props.onDataUpdated(true);
        }
        if (showProgIndic) {
            setProgIndic(false);
        }
    };

    const refreshEverythingAfterRemovingSecOrSubsec = async (showProgIndic: boolean = true) => {
        if (showProgIndic) {
            setProgIndic(true);
        }
        const fetchedSections = await Api.requestSession<EstimateSectionsApi.ApiEstimateSecttion[]>({
            command: 'estimate/fetch_sections',
            args: {estimateId: props.estimateId},
        });
        const newItems: AccardionItem[] = fetchedSections.map((section) => ({
            _id: section._id,
            label: section.name,
            totalCost: section.totalCost ? roundNumber(section.totalCost) : 0,
            children: [],
        }));
        await Promise.all(
            newItems.map(async (section) => {
                if (expandedAccordions.includes(section._id)) {
                    const subsData = await fetchData(section._id, 2);
                    const mappedSubs: AccardionItem[] = subsData.map((sub) => mapLevelItem(sub));
                    await Promise.all(
                        mappedSubs.map(async (sub) => {
                            const laborData = await fetchData(sub._id, 3);
                            const mappedLabor = laborData.map((laborItem) => mapLevelItem(laborItem));
                            sub.children = mappedLabor;
                        })
                    );
                    section.children = mappedSubs;
                }
            })
        );
        setItems(newItems);
        if (props.onDataUpdated) {
            props.onDataUpdated(true);
        }
        setProgIndic(false);
    };

    if (!items) {
        return null;
    }

    return (
        <>
            {(permAddFields || !props.isOnlyEstInfo) && (
                <Box sx={{display: 'flex', justifyContent: 'flex-end'}}>
                    <PageButton variant='contained' onClick={() => setOpenAddSectionDialog(true)} label='Add Section' />
                </Box>
            )}

            <Stack direction='column' spacing={0} sx={{mt: 1}}>
                {items.map((item) => (
                    <EstimateRootAccordion key={item._id} expanded={expandedAccordions.includes(item._id)} onChange={handleAccordionChange(item._id, 2)}>
                        <EstimateRootAccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Stack direction='row' width='100%' alignItems='center'>
                                <Typography>{item.label}</Typography>
                                <Box flex={2}>&nbsp;</Box>
                                <Tooltip title={t('Total Cost')} arrow placement='top'>
                                    <Typography sx={{whiteSpace: 'nowrap'}}>{formatCurrencyRoundedSymbol(item.totalCost)}</Typography>
                                </Tooltip>
                                {session?.user && permissionsSet?.has?.('EST_EDT_INFO') && (
                                    <>
                                        <IconButton
                                            component='div'
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setEstimateRenameId(item._id);
                                                setEstimateRenameDialogLabel(item.label);
                                                setEstimateRenameDialogType('section');
                                            }}
                                        >
                                            <EditOutlinedIcon />
                                        </IconButton>
                                        <IconButton
                                            component='div'
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onRemove('section', item._id);
                                            }}
                                        >
                                            <DeleteForeverIcon />
                                        </IconButton>
                                    </>
                                )}
                            </Stack>
                        </EstimateRootAccordionSummary>

                        <EstimateRootAccordionDetails>
                            {item.isLoading ? (
                                <CircularProgress size={24} />
                            ) : item.children && item.children.length > 0 ? (
                                item.children[0]?.label === '' ? (
                                    <>
                                        <DataTableComponent
                                            sx={{
                                                width: '100%',
                                                mt: 2,
                                                '& .editableCell': {
                                                    border: '1px solid #00BFFF	',
                                                    borderRadius: '5px',
                                                },
                                                '& .editableCell:focus-within': {},
                                                '& .multilineCell': {
                                                    whiteSpace: 'normal',
                                                    wordWrap: 'break-word',
                                                    lineHeight: '1.4',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    paddingTop: '8px',
                                                    paddingBottom: '8px',
                                                },
                                            }}
                                            columns={[
                                                {
                                                    field: 'itemFullCode',
                                                    type: 'actions',
                                                    headerName: 'ID',
                                                    headerAlign: 'center',
                                                    align: 'center',
                                                    width: 90,
                                                    renderCell: (params) => {
                                                        return (
                                                            <Button
                                                                onClick={() => {
                                                                    setEstimatedLaborOfferViewId(params.row._id as string);
                                                                    setEstimatedLaborOfferViewChangableItemName(params.row.itemName as string);
                                                                }}
                                                            >
                                                                {params.value}
                                                            </Button>
                                                        );
                                                    },
                                                    disableColumnMenu: true,
                                                },
                                                {
                                                    field: 'itemChangableName',
                                                    headerName: t('Labor'),
                                                    headerAlign: 'center',
                                                    flex: 1,
                                                    disableColumnMenu: true,
                                                    editable: true,
                                                    cellClassName: 'multilineCell',
                                                },
                                                {
                                                    field: 'itemLaborHours',
                                                    headerName: t('Work per hour'),
                                                    align: 'center',
                                                    width: 120,
                                                    editable: true,
                                                    disableColumnMenu: true,
                                                },
                                                {
                                                    field: 'itemMeasurementUnit',
                                                    headerName: t('Unit'),
                                                    align: 'center',
                                                    width: 80,
                                                },
                                                {
                                                    field: 'quantity',
                                                    headerName: t('Quantity'),
                                                    align: 'center',
                                                    width: 120,
                                                    editable: true,
                                                    cellClassName: 'editableCell',
                                                    valueFormatter: (value) => formatCurrency(value),
                                                },
                                                {
                                                    field: 'itemChangableAveragePrice',
                                                    headerName: t('Price'),
                                                    align: 'center',
                                                    width: 120,
                                                    editable: true,
                                                    cellClassName: 'editableCell',
                                                    disableColumnMenu: true,
                                                    valueFormatter: (value) => formatCurrency(value),
                                                },
                                                {
                                                    field: 'itemWithoutMaterial',
                                                    headerName: t('Without material'),
                                                    headerAlign: 'center',
                                                    align: 'center',
                                                    width: 160,
                                                    disableColumnMenu: true,
                                                    valueFormatter: (value) => formatCurrency(value),
                                                },
                                                {
                                                    field: 'materialTotalCost',
                                                    headerName: t('Material Cost'),
                                                    align: 'center',
                                                    width: 160,
                                                    disableColumnMenu: true,
                                                    valueFormatter: (value) => formatCurrency(value),
                                                },
                                                {
                                                    field: 'priceWithMaterial',
                                                    headerName: t('Price with material'),
                                                    align: 'center',
                                                    width: 160,
                                                    disableColumnMenu: true,
                                                    valueFormatter: (value) => formatCurrency(value),
                                                },
                                                {
                                                    field: 'unitPrice',
                                                    headerName: t('Unit Price'),
                                                    headerAlign: 'center',
                                                    align: 'center',
                                                    width: 160,
                                                    disableColumnMenu: true,
                                                    valueFormatter: (value) => formatCurrency(value),
                                                },
                                                {
                                                    field: 'addMaterial',
                                                    type: 'actions',
                                                    headerName: t('Materials'),
                                                    width: 140,
                                                    renderCell: (cell) => {
                                                        return (
                                                            <>
                                                                <IconButton
                                                                    onClick={(event: React.MouseEvent<HTMLElement>) => {
                                                                        setEstimatedLaborItemId(cell.row._id);
                                                                        setOpenAddOfferDialogTypeWithouSubsection('material');
                                                                        setEstimatedLaborItemName(cell.row.itemChangableName);
                                                                    }}
                                                                >
                                                                    <ImgElement src='/images/icons/material.svg' sx={{height: materialIconHeight}} />
                                                                </IconButton>
                                                            </>
                                                        );
                                                    },
                                                },
                                                {
                                                    field: 'info',
                                                    type: 'actions',
                                                    width: 40,
                                                    renderCell: (cell) => {
                                                        return (
                                                            <>
                                                                <IconButton
                                                                    onClick={(event: React.MouseEvent<HTMLElement>) => {
                                                                        setEstimatedLaborItemName(cell.row.itemChangableName as string);
                                                                        setEstimatedLaborItemDetailsId(cell.row._id as string);
                                                                        handleClick(event);
                                                                    }}
                                                                >
                                                                    <MoreVertIcon />
                                                                </IconButton>
                                                            </>
                                                        );
                                                    },
                                                },
                                            ]}
                                            rows={item.children[0].children}
                                            getRowId={(row) => row?._id ?? crypto.randomUUID()}
                                            processRowUpdate={handleUpdateRow}
                                            onProcessRowUpdateError={(error) => {}}
                                            getRowHeight={({model}) => makeMultilineTableCell(model.itemChangableName as string)}
                                        />

                                        {(permAddFields || !props.isOnlyEstInfo) && (
                                            <Box sx={{display: 'flex', justifyContent: 'flex-end'}}>
                                                <Button
                                                    variant='contained'
                                                    sx={{ml: 1, mt: 2}}
                                                    onClick={() => {
                                                        setOpenAddOfferDialogTypeWithouSubsection('labor');
                                                        setCurrentSectionId(item._id);
                                                    }}
                                                >
                                                    {t('add labor')}
                                                </Button>
                                            </Box>
                                        )}

                                        {estimatedLaborItemDetailsId && (
                                            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
                                                <MenuItem
                                                    onClick={() => {
                                                        handleEditLabor(estimatedLaborItemDetailsId);
                                                    }}
                                                >
                                                    {t('Edit Labor')}
                                                </MenuItem>
                                                <MenuItem
                                                    onClick={() => {
                                                        handleRemoveLabor(estimatedLaborItemDetailsId);
                                                    }}
                                                >
                                                    {t('Remove')}
                                                </MenuItem>
                                            </Menu>
                                        )}
                                    </>
                                ) : (
                                    item.children.map((child) =>
                                        child.children ? (
                                            <Accordion
                                                key={child._id}
                                                expanded={expandedAccordions.includes(child._id)}
                                                onChange={handleAccordionChange(child._id, 3)}
                                            >
                                                <AccordionSummary
                                                    sx={{
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        width: '100%',
                                                        '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
                                                            transform: 'none',
                                                        },
                                                    }}
                                                    expandIcon={
                                                        <Box
                                                            sx={{
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: 1,
                                                                '& .MuiSvgIcon-root': {transform: 'none'},
                                                            }}
                                                        >
                                                            <Typography sx={{whiteSpace: 'nowrap'}}>
                                                                {t('Total Cost: ') + `${parseThousandsSeparator(child.totalCost) ?? 0}`}
                                                            </Typography>
                                                            <ExpandMoreIcon />
                                                        </Box>
                                                    }
                                                >
                                                    <Box sx={{display: 'flex', alignItems: 'center'}}>
                                                        <Typography>{child.label}</Typography>
                                                        {session?.user && permissionsSet?.has?.('EST_EDT_INFO') && (
                                                            <>
                                                                <IconButton
                                                                    component='div'
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setEstimateRenameId(child._id);
                                                                        setEstimateRenameDialogLabel(child.label);
                                                                        setEstimateRenameDialogType('subsection');
                                                                    }}
                                                                >
                                                                    <EditOutlinedIcon />
                                                                </IconButton>
                                                                <IconButton
                                                                    component='div'
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        onRemove('subsection', child._id);
                                                                    }}
                                                                >
                                                                    <DeleteForeverIcon />
                                                                </IconButton>
                                                            </>
                                                        )}
                                                    </Box>
                                                </AccordionSummary>

                                                <AccordionDetails>
                                                    {child.isLoading ? (
                                                        <CircularProgress size={24} />
                                                    ) : (
                                                        <>
                                                            <DataTableComponent
                                                                sx={{
                                                                    width: '100%',
                                                                    '& .editableCell': {
                                                                        border: '1px solid #00BFFF	',
                                                                        borderRadius: '5px',
                                                                    },
                                                                    '& .editableCell:focus-within': {},
                                                                    '& .multilineCell': {
                                                                        whiteSpace: 'normal',
                                                                        wordWrap: 'break-word',
                                                                        lineHeight: '1.4',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        paddingTop: '8px',
                                                                        paddingBottom: '8px',
                                                                    },
                                                                }}
                                                                columns={[
                                                                    {
                                                                        field: 'itemFullCode',
                                                                        type: 'actions',
                                                                        headerName: 'ID',
                                                                        headerAlign: 'left',
                                                                        width: 80,
                                                                        renderCell: (params) => {
                                                                            return (
                                                                                <Button
                                                                                    onClick={() => {
                                                                                        setEstimatedLaborOfferViewId(params.row._id as string);
                                                                                        setEstimatedLaborOfferViewChangableItemName(
                                                                                            params.row.itemChangableName as string
                                                                                        );
                                                                                    }}
                                                                                >
                                                                                    {params.value}
                                                                                </Button>
                                                                            );
                                                                        },
                                                                        disableColumnMenu: true,
                                                                    },
                                                                    {
                                                                        field: 'itemChangableName',
                                                                        headerName: t('Labor'),
                                                                        headerAlign: 'left',
                                                                        flex: 1,
                                                                        editable: true,
                                                                        disableColumnMenu: true,
                                                                        cellClassName: 'multilineCell',
                                                                    },
                                                                    {
                                                                        field: 'itemLaborHours',
                                                                        headerName: t('Work per hour'),
                                                                        headerAlign: 'left',
                                                                        width: 120,
                                                                        editable: true,
                                                                        disableColumnMenu: true,
                                                                    },
                                                                    {
                                                                        field: 'itemMeasurementUnit',
                                                                        headerName: t('Unit'),
                                                                        headerAlign: 'left',
                                                                        width: 80,
                                                                        disableColumnMenu: true,
                                                                    },
                                                                    {
                                                                        field: 'quantity',
                                                                        headerName: t('Quantity'),
                                                                        headerAlign: 'left',
                                                                        width: 120,
                                                                        editable: true,
                                                                        cellClassName: 'editableCell',
                                                                        disableColumnMenu: true,
                                                                        valueFormatter: (value) => formatCurrency(value),
                                                                    },
                                                                    {
                                                                        field: 'itemChangableAveragePrice',
                                                                        headerName: t('Price'),
                                                                        headerAlign: 'left',
                                                                        width: 120,
                                                                        editable: true,
                                                                        cellClassName: 'editableCell',
                                                                        disableColumnMenu: true,
                                                                        valueFormatter: (value) => formatCurrency(value),
                                                                    },
                                                                    {
                                                                        field: 'itemWithoutMaterial',
                                                                        headerName: t('Without material'),
                                                                        headerAlign: 'center',
                                                                        align: 'center',
                                                                        width: 160,
                                                                        disableColumnMenu: true,
                                                                        valueFormatter: (value) => formatCurrency(value),
                                                                    },
                                                                    {
                                                                        field: 'materialTotalCost',
                                                                        headerName: t('Material Cost'),
                                                                        headerAlign: 'center',
                                                                        align: 'center',
                                                                        width: 160,
                                                                        disableColumnMenu: true,
                                                                        valueFormatter: (value) => formatCurrency(value),
                                                                    },
                                                                    {
                                                                        field: 'priceWithMaterial',
                                                                        headerName: t('Price with material'),
                                                                        headerAlign: 'center',
                                                                        align: 'center',
                                                                        width: 160,
                                                                        disableColumnMenu: true,
                                                                        valueFormatter: (value) => formatCurrency(value),
                                                                    },
                                                                    {
                                                                        field: 'unitPrice',
                                                                        headerName: t('Unit Price'),
                                                                        headerAlign: 'center',
                                                                        align: 'center',
                                                                        width: 160,
                                                                        disableColumnMenu: true,
                                                                        valueFormatter: (value) => formatCurrency(value),
                                                                    },
                                                                    {
                                                                        field: 'addMaterial',
                                                                        type: 'actions',
                                                                        headerName: t('Materials'),
                                                                        width: 140,
                                                                        renderCell: (cell) => {
                                                                            return (
                                                                                <>
                                                                                    <IconButton
                                                                                        onClick={() => {
                                                                                            setSelectedChildId(child._id);
                                                                                            setEstimatedLaborItemId(cell.row._id as string);
                                                                                            setOpenAddOfferDialogType('material');
                                                                                            setEstimatedLaborItemName(cell.row.itemChangableName as string);
                                                                                        }}
                                                                                    >
                                                                                        <ImgElement
                                                                                            src='/images/icons/material.svg'
                                                                                            sx={{height: materialIconHeight}}
                                                                                        />
                                                                                    </IconButton>
                                                                                </>
                                                                            );
                                                                        },
                                                                    },
                                                                    {
                                                                        field: 'info',
                                                                        type: 'actions',
                                                                        width: 40,
                                                                        renderCell: (cell) => {
                                                                            return (
                                                                                <>
                                                                                    <IconButton
                                                                                        onClick={(event: React.MouseEvent<HTMLElement>) => {
                                                                                            setEstimatedLaborItemName(cell.row.itemChangableName as string);
                                                                                            setEstimatedLaborItemDetailsId(cell.row._id as string);
                                                                                            handleClick(event);
                                                                                        }}
                                                                                    >
                                                                                        <MoreVertIcon />
                                                                                    </IconButton>
                                                                                </>
                                                                            );
                                                                        },
                                                                    },
                                                                ]}
                                                                rows={child.children}
                                                                getRowId={(row) => row?._id ?? crypto.randomUUID()}
                                                                processRowUpdate={handleUpdateRow}
                                                                onProcessRowUpdateError={(error) => {}}
                                                                getRowHeight={({model}) => makeMultilineTableCell(model.itemChangableName as string)}
                                                            />
                                                            {(permAddFields || !props.isOnlyEstInfo) && (
                                                                <Box sx={{display: 'flex', justifyContent: 'flex-end'}}>
                                                                    <Button
                                                                        variant='contained'
                                                                        sx={{ml: 1, mt: 2}}
                                                                        onClick={() => {
                                                                            setOpenAddOfferDialogType('labor');
                                                                            setSelectedChildId(child._id);
                                                                            setCurrentSubsectionId(child._id);
                                                                        }}
                                                                    >
                                                                        {t('add labor')}
                                                                    </Button>
                                                                </Box>
                                                            )}

                                                            {estimatedLaborItemDetailsId && (
                                                                <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
                                                                    <MenuItem
                                                                        onClick={() => {
                                                                            handleEditLabor(estimatedLaborItemDetailsId);
                                                                        }}
                                                                    >
                                                                        {t('Edit Labor')}
                                                                    </MenuItem>
                                                                    <MenuItem
                                                                        onClick={() => {
                                                                            handleRemoveLabor(estimatedLaborItemDetailsId);
                                                                        }}
                                                                    >
                                                                        {t('Remove')}
                                                                    </MenuItem>
                                                                </Menu>
                                                            )}
                                                        </>
                                                    )}
                                                </AccordionDetails>
                                            </Accordion>
                                        ) : null
                                    )
                                )
                            ) : (
                                <>
                                    {(permAddFields || !props.isOnlyEstInfo) && (
                                        <Box sx={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center'}}>
                                            <Button
                                                fullWidth
                                                onClick={() => {
                                                    setOpenAddSubsectionDialog(true);
                                                    setOpenAddSubsectionDialogCurrentSectionId(item._id);
                                                }}
                                                sx={{
                                                    mt: 2,
                                                    width: 250,
                                                    height: 40,
                                                    border: `1px dashed ${mainIconColor}`,
                                                    color: mainIconColor,
                                                }}
                                            >
                                                {t('Add Subsection')}
                                            </Button>
                                            <Button
                                                variant='contained'
                                                sx={{ml: 1, mt: 2, height: 40}}
                                                onClick={() => {
                                                    setOpenAddOfferDialogTypeWithouSubsection('labor');
                                                    setCurrentSectionId(item._id);
                                                }}
                                            >
                                                {t('add labor')}
                                            </Button>
                                        </Box>
                                    )}
                                </>
                            )}

                            {(permAddFields || !props.isOnlyEstInfo) && item.children?.[0] && item.children[0].label !== '' && (
                                <Box sx={{display: 'flex', justifyContent: 'flex-end'}}>
                                    <Button
                                        fullWidth
                                        onClick={() => {
                                            setOpenAddSubsectionDialog(true);
                                            setOpenAddSubsectionDialogCurrentSectionId(item._id);
                                        }}
                                        sx={{
                                            mt: 2,
                                            width: 250,
                                            border: `1px dashed ${mainIconColor}`,
                                            color: mainIconColor,
                                        }}
                                    >
                                        {t('Add Subsection')}
                                    </Button>
                                </Box>
                            )}
                        </EstimateRootAccordionDetails>
                    </EstimateRootAccordion>
                ))}

                <ProgressIndicator show={progIndic} background='backdrop' />
            </Stack>

            {openAddOfferDialogType && (
                <>
                    {openAddOfferDialogType === 'material' ? (
                        <MaterialsTwoPartDialog
                            offerType={openAddOfferDialogType}
                            isEstimation={true}
                            estimatedLaborName={estimatedLaborItemName}
                            estimateSubsectionId={currentSubsectionId}
                            estimatedLaborId={estimatedLaborItemId}
                            onConfirm={() => {
                                refreshEverything(false);
                            }}
                            onClose={() => {
                                setOpenAddOfferDialogType(null);
                                setSelectedChildId(null);
                                setCurrentSubsectionId(null);
                                setCurrentSectionId(null);
                            }}
                        />
                    ) : (
                        <UserPageAddEstimateItemDialog
                            offerType={openAddOfferDialogType}
                            isEstimation={true}
                            estimateSubsectionId={currentSubsectionId}
                            estimatedLaborId={estimatedLaborItemId}
                            onConfirm={() => {
                                refreshEverything(false);
                            }}
                            onClose={() => {
                                setOpenAddOfferDialogType(null);
                                setSelectedChildId(null);
                                setCurrentSubsectionId(null);
                                setCurrentSectionId(null);
                            }}
                        />
                    )}
                </>
            )}

            {openAddOfferDialogTypeWithouSubsection && (
                <>
                    {openAddOfferDialogTypeWithouSubsection === 'material' ? (
                        <MaterialsTwoPartDialog
                            offerType={openAddOfferDialogTypeWithouSubsection}
                            isEstimation={true}
                            estimateSectionId={currentSectionId}
                            estimatedLaborId={estimatedLaborItemId}
                            estimatedLaborName={estimatedLaborItemName}
                            onConfirm={() => {
                                refreshEverything(false);
                            }}
                            onClose={() => {
                                setOpenAddOfferDialogTypeWithouSubsection(null);
                                setCurrentSectionId(null);
                                setCurrentSubsectionId(null);
                            }}
                        />
                    ) : (
                        <UserPageAddEstimateItemDialog
                            offerType={openAddOfferDialogTypeWithouSubsection}
                            isEstimation={true}
                            estimateSectionId={currentSectionId}
                            estimatedLaborId={estimatedLaborItemId}
                            onConfirm={() => {
                                refreshEverything(false);
                            }}
                            onClose={() => {
                                setOpenAddOfferDialogTypeWithouSubsection(null);
                                setCurrentSectionId(null);
                                setCurrentSubsectionId(null);
                            }}
                        />
                    )}
                </>
            )}

            {openAddSubsectionDialog && openAddSubsectionDialogCurrentSectionId && (
                <EstimateSubsectionButtonDialog
                    onConfirm={() => {
                        refreshEverything();
                        setOpenAddSubsectionDialog(false);
                    }}
                    estimateSectionId={openAddSubsectionDialogCurrentSectionId}
                    onClose={() => {
                        setOpenAddSubsectionDialog(false);
                    }}
                />
            )}

            {editLaborEstimateLaborItemIdEditId && estimatedLaborItemName && (
                <EstimateLaborEditDialog
                    onConfirm={() => {
                        refreshEverything();
                        setEditLaborEstimateLaborItemId(null);
                    }}
                    estimatedLaborName={estimatedLaborItemName}
                    estimatedLaborId={editLaborEstimateLaborItemIdEditId}
                    onClose={() => {
                        setEditLaborEstimateLaborItemId(null);
                    }}
                />
            )}

            {editMaterialsEstimateLaborItemId && estimatedLaborItemName && (
                <EstimateMaterialsListDialog
                    onConfirm={() => {
                        refreshEverything(false);
                    }}
                    estimatedLaborName={estimatedLaborItemName}
                    estimatedLaborId={editMaterialsEstimateLaborItemId}
                    onClose={() => {
                        setEditMaterialsEstimateLaborItemId(null);
                    }}
                />
            )}

            {openAddSectionDialog && (
                <EstimateSectionButtonDialog
                    estimateId={props.estimateId}
                    onConfirm={() => {
                        refreshEverything(true);
                        setOpenAddSectionDialog(false);
                    }}
                    onClose={() => {
                        setOpenAddSectionDialog(false);
                    }}
                />
            )}

            {estimateRenameId && estimateRenameDialogLabel && estimateRenameDialogType && (
                <EstimateRenameDialog
                    title='Rename'
                    label={estimateRenameDialogLabel}
                    dialogRenameType={estimateRenameDialogType}
                    labelId={estimateRenameId}
                    onConfirm={() => {
                        refreshEverything(false);
                        setEstimateRenameId(null);
                        setEstimateRenameDialogLabel(null);
                    }}
                    onClose={() => {
                        setEstimateRenameId(null);
                        setEstimateRenameDialogLabel(null);
                    }}
                />
            )}

            {estimatedLaborOfferViewId && estimatedLaborOfferViewChangableItemName && (
                <EstimatedItemPresesntViewDialog
                    itemType='labor'
                    changableItemCurrentName={estimatedLaborOfferViewChangableItemName}
                    itemId={estimatedLaborOfferViewId}
                    onClose={() => {
                        setEstimatedLaborOfferViewId(null);
                        setEstimatedLaborOfferViewChangableItemName(null);
                    }}
                />
            )}
        </>
    );
}
