import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Localization from "expo-localization";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import i18n, { SupportedLanguage } from "../i18n";

const LANGUAGE_STORAGE_KEY = "app_language";

const SUPPORTED: SupportedLanguage[] = ["en", "ja", "zh"];

function detectDeviceLanguage(): SupportedLanguage {
  const locales = Localization.getLocales();
  const tag = locales[0]?.languageTag ?? "en";
  const code = tag.split("-")[0].toLowerCase();
  if (SUPPORTED.includes(code as SupportedLanguage)) {
    return code as SupportedLanguage;
  }
  return "en";
}

interface LanguageContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => Promise<void>;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: "en",
  setLanguage: async () => {},
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguage>("en");

  useEffect(() => {
    (async () => {
      const stored = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (stored && SUPPORTED.includes(stored as SupportedLanguage)) {
        const lang = stored as SupportedLanguage;
        setLanguageState(lang);
        await i18n.changeLanguage(lang);
      } else {
        const detected = detectDeviceLanguage();
        setLanguageState(detected);
        await i18n.changeLanguage(detected);
      }
    })();
  }, []);

  const setLanguage = useCallback(async (lang: SupportedLanguage) => {
    setLanguageState(lang);
    await i18n.changeLanguage(lang);
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  }, []);

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
