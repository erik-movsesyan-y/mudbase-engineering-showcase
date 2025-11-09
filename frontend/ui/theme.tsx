'use client';

import {Global, css} from '@emotion/react';
import {createTheme, CSSInterpolation, SxProps, Theme} from '@mui/material/styles';
import type {} from '@mui/x-data-grid-pro/themeAugmentation';
import {Mode} from '@mui/system/cssVars/useCurrentColorScheme';

import {TsUiTheme} from '@/tsui/ThemeBase';

declare module '@mui/material/styles' {
    interface Theme {
        tsui: TsUiTheme;
    }
    interface ThemeOptions {
        tsui?: TsUiTheme;
    }
}

import '@fontsource-variable/noto-sans-armenian';
import '@fontsource/roboto';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';


export type ColorThemeMode = 'light' | 'dark';

export const defaultThemeMode: ColorThemeMode = 'light';

export const toolpadTextFieldSx: SxProps<Theme> = {
    pt: 1,
    pb: 2,
};

export const mainNavigationDrawerWidth = 280;

export const mainBackgroundColor = '#F5F9F9';
export const dialogPaperBorder = '2px solid #00ABBE';
export const mainPrimaryColor = '#00ABBE';
export const mainIconColor = '#1CA461';
export const accordionBorderColor = '#D9D9D9';
export const aboutCompanyBottomDividerColor = '#F5F9F9'; 

export const materialIconHeight = 23;
export const accordionSummaryHeight = 50;
export const filtersSelecteWidth = 250;
export const actionColumnWidth3 = 110;


const globalFonts = ['Noto Sans Armenian Variable', 'Roboto', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Oxygen', 'Helvetica', 'Arial', 'sans-serif'];

const codeFonts = ['source-code-pro', 'Menlo', 'Monaco', 'Consolas', 'Courier New', 'monospace'];

export const globalStyles = {
    '*': {
        draggable: false,
    },

    body: {
        margin: 0,
        padding: 0,
        fontFamily: globalFonts.join(','),

        fontSmooth: 'auto',
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',

        backgroundColor: defaultThemeMode === 'light' ? '#fafafa' : '#121212',


    },

    code: {
        fontFamily: codeFonts.join(','),
    },

    '.swal2-container': {
        zIndex: 2000,
    },
};

export function GlobalStyles() {
    return <Global styles={css(globalStyles)} />;
}

export var theme: Theme;

export function createAppTheme(mode: Mode | string) {


    theme = createTheme({
        typography: {
            fontFamily: globalFonts.join(','),
        },

        cssVariables: {
            colorSchemeSelector: 'data-toolpad-color-scheme',
        },


        palette: {
            mode: mode === 'dark' ? 'dark' : 'light',
            text: {
                primary: mode === 'dark' ? '#ffffff' : '#000000',
                secondary: mode === 'dark' ? '#ffffff' : '#000000',
            },
            primary: {
                main: mode === 'dark' ? '#90caf9' : mainPrimaryColor,
            },
            background: {
                default: mode === 'dark' ? '#121212' : mainBackgroundColor,
                paper: mode === 'dark' ? '#1e1e1e' : '#ffffff',
            },
        },

        components: {
            MuiButton: {
                styleOverrides: {
                    contained: {
                        color: mode === 'dark' ? 'black' : 'white',
                    },
                },
            },

            MuiDialog: {
                styleOverrides: {
                    paper: {
                        border: dialogPaperBorder,
                    },
                },
            },

            MuiDialogTitle: {
                styleOverrides: {
                    root: {
                        textAlign: 'center',
                    },
                },
            },

            MuiDataGrid: {
                styleOverrides: {
                  columnHeader: {
                    '& .MuiDataGrid-columnHeaderTitleContainer': {
                      justifyContent: 'center',
                    },
                  },
                },
              },
        },

        tsui: {
            table: {
                oddRowColor: mode === 'dark' ? '#181818' : '#f0f0f0',
                rowHoverColor: mode === 'dark' ? '#101010' : '#e0e0e0',
            },
            form: {
                textFieldDisplayBorder: 'none',
            },

        },
    });

    return theme;
}

