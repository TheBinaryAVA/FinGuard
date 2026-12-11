import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: { translation: {
    dashboard: "Dashboard", transactions: "Transactions", budgets: "Budgets",
    goals: "Goals", coach: "AI Coach", learn: "Learn", settings: "Settings",
    logTransaction: "Log transaction", search: "Search", overview: "Financial overview",
    income: "Income", expenses: "Expenses", netCashFlow: "Net cash flow",
    savingsRate: "Savings rate", recentTransactions: "Recent transactions",
    viewAll: "View all", noTransactions: "No transactions yet",
    addFirst: "Add your first transaction"
  } },
  es: { translation: {
    dashboard: "Panel", transactions: "Transacciones", budgets: "Presupuestos",
    goals: "Metas", coach: "Coach IA", learn: "Aprender", settings: "Configuración",
    logTransaction: "Registrar transacción", search: "Buscar", overview: "Resumen financiero",
    income: "Ingresos", expenses: "Gastos", netCashFlow: "Flujo neto",
    savingsRate: "Tasa de ahorro", recentTransactions: "Transacciones recientes",
    viewAll: "Ver todo", noTransactions: "Aún no hay transacciones",
    addFirst: "Añade tu primera transacción"
  } },
  hi: { translation: {
    dashboard: "डैशबोर्ड", transactions: "लेनदेन", budgets: "बजट",
    goals: "लक्ष्य", coach: "एआई कोच", learn: "सीखें", settings: "सेटिंग्स",
    logTransaction: "लेनदेन दर्ज करें", search: "खोजें", overview: "वित्तीय अवलोकन",
    income: "आय", expenses: "खर्च", netCashFlow: "शुद्ध नकदी प्रवाह",
    savingsRate: "बचत दर", recentTransactions: "हाल के लेनदेन",
    viewAll: "सभी देखें", noTransactions: "अभी कोई लेनदेन नहीं",
    addFirst: "अपना पहला लेनदेन जोड़ें"
  } },
  ta: { translation: {
    dashboard: "கட்டுப்பாட்டு மையம்", transactions: "பரிவர்த்தனைகள்", budgets: "பட்ஜெட்கள்",
    goals: "இலக்குகள்", coach: "AI ஆலோசகர்", learn: "கற்றல்", settings: "அமைப்புகள்",
    logTransaction: "பரிவர்த்தனையை பதிவு செய்", search: "தேடு", overview: "நிதி மேலோட்டம்",
    income: "வருமானம்", expenses: "செலவுகள்", netCashFlow: "நிகர பணப்புழக்கம்",
    savingsRate: "சேமிப்பு விகிதம்", recentTransactions: "சமீபத்திய பரிவர்த்தனைகள்",
    viewAll: "அனைத்தையும் காட்டு", noTransactions: "இன்னும் பரிவர்த்தனைகள் இல்லை",
    addFirst: "முதல் பரிவர்த்தனையைச் சேர்"
  } }
};

i18n.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false }
});

export default i18n;
