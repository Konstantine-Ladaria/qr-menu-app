import { TranslocoGlobalConfig } from '@jsverse/transloco-utils';

const config: TranslocoGlobalConfig = {
  // 1. CHOOSE ONE PATH (See Step 3 below)
  rootTranslationsPath: 'public/i18n/', 
  
  langs: ['en', 'ka', 'ru'],
  
  keysManager: {
    addMissingKeys: true,
    sort: true,
  }
};

export default config;