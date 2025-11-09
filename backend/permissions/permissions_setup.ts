import { AccountActivity } from "./company_activities";

export const Permissions = {
    UsersFetch: "USR_FCH",
    UsersFetchAll: "USR_FCH_ALL",
    UsersFetchLocal: "USR_FCH_LOC",
    UserManageAccount: "USR_MNG_ACC",

    PendingUsersManage: "PND_USR_MNG",
    PendingUsersFetch: "PND_USR_FCH",

    InvitesFetch: "INV_FCH",
    InviteSendAnyone: "INV_SND_ANY",
    InviteSendLocal: "INV_SND_LOC",

    AccountsFetch: "ACC_FCH",
    AccountsFetchAll: "ACC_FCH_ALL",
    AccountsFetchAccount: "ACC_FCH_ACC",
    AccountsEditAccount: "ACC_EDT_ACC",


    OffersFetchAll: "OFF_FCH_ALL",
    OffersFetchAccount: "OFF_FCH_ACC",
    OfferCreateMaterial: "OFF_CRT_MTRL",
    OfferCreateLabor: "OFF_CRT_LBR",


    EstimateUse: "EST_USE",
    EstimatesFetchAll: "EST_FCH_ALL",
    EstimatesFetchOwn: "EST_FCH_OWN",
    EstimateGetShared: "EST_GET_SHRD",
    EstimateShareFromReciversView: "EST_SHR_VW_RCV",


    CatalogsEdit: "CAT_EDT",
    CatalogMaterialView: "CAT_MTRL_VW",
    CatalogLaborView: "CAT_LBR_VW",

    DashboardUse: "DASH_USE",


    AccountProfileEdit: "ACC_PROF_EDT",



    DevUse: "DEV_USE",

    All: "ALL",


} as const;



export type PermissionsId = 'estimates' | 'accountLaborOfferCatalog' | 'accountMaterialsOfferCatalog' | 'accountInfo';

export type PermissionsDisplay = 'Estimates' | 'Labor catalog' | 'Materials catalog' | 'Company profile';
export type RadioPermissionChoice = 'view' | 'edit';

export interface AllowedPage {
    id: PermissionsId;
    name: PermissionsDisplay;
    allowedPermission: PermissionLevel;
}

export type PermissionLevel = 'none' | 'viewOnly' | 'viewOrEdit';

export interface AccountData {
    accountActivity: AccountActivity[];
}


export type ChosenPermissionsMap = {
    [key in PermissionsId]?: RadioPermissionChoice;
};

export const pageDisplayNames: Record<PermissionsId, PermissionsDisplay> = {
    estimates: "Estimates",
    accountLaborOfferCatalog: "Labor catalog",
    accountMaterialsOfferCatalog: "Materials catalog",
    accountInfo: "Company profile",
};

const accountActivityToPagePermissions: Record<AccountActivity, Record<PermissionsId, PermissionLevel>> = {
    A: { // Architect
        estimates: 'viewOrEdit',
        accountLaborOfferCatalog: 'viewOnly',
        accountMaterialsOfferCatalog: 'viewOnly',
        accountInfo: 'viewOrEdit',
    },
    B: { // Builder
        estimates: 'viewOrEdit',
        accountLaborOfferCatalog: 'viewOrEdit',
        accountMaterialsOfferCatalog: 'viewOrEdit',
        accountInfo: 'viewOrEdit',
    },
    D: { // Developer
        estimates: 'viewOrEdit',
        accountLaborOfferCatalog: 'viewOnly',
        accountMaterialsOfferCatalog: 'viewOnly',
        accountInfo: 'viewOrEdit',
    },
    V: { // Vendor
        estimates: 'none',
        accountLaborOfferCatalog: 'none',
        accountMaterialsOfferCatalog: 'viewOrEdit',
        accountInfo: 'viewOrEdit',
    },
    F: { // Financial
        estimates: 'viewOrEdit', 
        accountLaborOfferCatalog: 'viewOnly',
        accountMaterialsOfferCatalog: 'viewOnly',
        accountInfo: 'viewOrEdit',
    },
    C: { // Credit (Added Key)
        estimates: 'viewOrEdit', 
        accountLaborOfferCatalog: 'viewOnly',
        accountMaterialsOfferCatalog: 'viewOnly',
        accountInfo: 'viewOrEdit',
    },
    I: { // Insurance (Added Key)
        estimates: 'viewOrEdit', 
        accountLaborOfferCatalog: 'viewOnly',
        accountMaterialsOfferCatalog: 'viewOnly',
        accountInfo: 'viewOrEdit',
    },
};

function permissionValue(level: PermissionLevel): number {
    switch (level) {
        case 'none': return 0;
        case 'viewOnly': return 1;
        case 'viewOrEdit': return 2;
    }
}

function mergePermissionLevels(a: PermissionLevel, b: PermissionLevel): PermissionLevel {
    return permissionValue(a) >= permissionValue(b) ? a : b;
}


export function getAllowedPagesByActivities(accountData: AccountData): AllowedPage[] {
    const activities = accountData.accountActivity;
    const allPageIds: PermissionsId[] = ['estimates', 'accountLaborOfferCatalog', 'accountMaterialsOfferCatalog', 'accountInfo'];

    return allPageIds.reduce<AllowedPage[]>((acc, pageId) => {
        let mergedPermission: PermissionLevel = 'none';
        activities.forEach((activity) => {
            const rolePermission = accountActivityToPagePermissions[activity][pageId];
            mergedPermission = mergePermissionLevels(mergedPermission, rolePermission);
        });
        if (mergedPermission !== 'none') {
            acc.push({
                id: pageId,
                name: pageDisplayNames[pageId],
                allowedPermission: mergedPermission,
            });
        }
        return acc;
    }, []);
}
