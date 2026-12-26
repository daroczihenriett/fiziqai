import {aiModel} from './ai';
import {workerUrl} from './worker';

/** Settings that everyone can change for themselves in the editor */
const defaultPreferences = {
  locale: 'hu',
  // Stay in the lesson after saving it
  closeOnSave: false,
  defaultAssistantService: `customendpoint:Claude@${workerUrl}`,
  defaultAssistantModel: aiModel,
};

const preferencesKey = 'sveltia-cms.prefs';
const preferences = JSON.parse(localStorage.getItem(preferencesKey) ?? '{}');
localStorage.setItem(preferencesKey, JSON.stringify({...defaultPreferences, ...preferences}));

// The CMS reads the settings as soon as it is loaded
void import('./start');
