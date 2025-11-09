import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';

import {i18n as nextI18NextConfig} from 'next-i18next';


import enTranslation from '@/locales/en/translation.json';
import amTranslation from '@/locales/am/translation.json';
import { i18nextLngId } from './data/global_dispatch';

export function getUserStoredLanguage() {
    if (typeof window === 'undefined')
        return 'en';

    let storedLang = localStorage.getItem(i18nextLngId);
    if (storedLang) return storedLang;

    return 'am';


}



export const i18nEnabled = true;

i18n
    .use(initReactI18next) 
    .init({
        ...nextI18NextConfig,
        lng: getUserStoredLanguage(),
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false, 
        },
        resources: {
            en: {translation: enTranslation},
            am: {translation: amTranslation},
        },
    });

export default i18n;

