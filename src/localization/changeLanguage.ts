import { Alert, I18nManager } from 'react-native';
import RNRestart from 'react-native-restart';

import i18n from './i18n';
import { storage } from '../share/storage/mmkv';
import {
  AppLanguage,
  LANGUAGE_STORAGE_KEY,
  isRTLLanguage,
} from './supportLang';   // match the actual filename casing

/** i18next may report 'en-US'; we only care about the base code. */
const currentLanguage = (): string => i18n.language?.split('-')[0] ?? '';

const needsDirectionChange = (lang: AppLanguage): boolean =>
  I18nManager.isRTL !== isRTLLanguage(lang);

const triggerRestart = (): void => {
  const restartFn =
    RNRestart?.restart ??
    (RNRestart as any)?.Restart ??
    (RNRestart as any)?.default?.restart ??
    (RNRestart as any)?.default?.Restart;

  if (typeof restartFn === 'function') {
    restartFn();
  } else {
    throw new Error('RNRestart method not found');
  }
};

export const changeLanguage = async (lang: AppLanguage): Promise<void> => {
  if (lang === currentLanguage()) return;

  try {
    storage.set(LANGUAGE_STORAGE_KEY, lang);
    await i18n.changeLanguage(lang);

    const shouldRTL = isRTLLanguage(lang);
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(shouldRTL);

    // Give storage and native I18nManager preferences time to persist to disk,
    // and wait for in-flight UI transitions to settle before restarting.
    // Delaying prevents the Android Activity from closing/killing prematurely.
    await new Promise<void>((resolve) => {
      setTimeout(() => {
        try {
          triggerRestart();
        } catch (error) {
          if (__DEV__) console.warn('[changeLanguage] restart failed', error);
          Alert.alert(
            i18n.t('language.switchTitle'),
            i18n.t('language.restartManually'),
          );
        }
        resolve();
      }, 400);
    });
  } catch (error) {
    if (__DEV__) console.warn('[changeLanguage] changeLanguage failed', error);
    Alert.alert(
      i18n.t('language.switchTitle'),
      i18n.t('language.restartManually'),
    );
  }
};

export const changeLanguageWithPrompt = (lang: AppLanguage): void => {
  if (lang === currentLanguage()) return;

  if (!needsDirectionChange(lang)) {
    void changeLanguage(lang);
    return;
  }

  Alert.alert(
    i18n.t('language.switchTitle'),
    i18n.t('language.switchMessage'),
    [
      { text: i18n.t('common.cancel'), style: 'cancel' },
      { text: i18n.t('language.switchConfirm'), onPress: () => void changeLanguage(lang) },
    ],
  );
};