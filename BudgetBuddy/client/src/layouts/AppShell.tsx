import { useState, type ReactNode } from "react";
import {
  BarChart3, BookOpen, Bot, ChevronLeft, CircleDollarSign, Goal,
  Languages, LayoutDashboard, Menu, Plus, Search, Settings, Wallet
} from "lucide-react";
import { useTranslation } from "react-i18next";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Button } from "../components/ui";

type Page = "dashboard" | "transactions" | "budgets" | "goals" | "coach" | "learn" | "settings";

const navItems = [
  { id: "dashboard", icon: LayoutDashboard },
  { id: "transactions", icon: Wallet },
  { id: "budgets", icon: CircleDollarSign },
  { id: "goals", icon: Goal },
  { id: "coach", icon: Bot },
  { id: "learn", icon: BookOpen },
  { id: "settings", icon: Settings }
] as const;

export function AppShell({
  page,
  setPage,
  onLogTransaction,
  children
}: {
  page: Page;
  setPage: (page: Page) => void;
  onLogTransaction: () => void;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const { t, i18n } = useTranslation();

  return (
    <div className={`app-shell ${collapsed ? "is-collapsed" : ""}`}>
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark"><BarChart3 size={18} /></span>
          <span className="brand-name">BudgetBuddy</span>
        </div>
        <nav aria-label="Primary">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${page === item.id ? "active" : ""}`}
                onClick={() => setPage(item.id)}
                title={t(item.id)}
              >
                <Icon size={19} />
                <span>{t(item.id)}</span>
              </button>
            );
          })}
        </nav>
        <button className="collapse-button" onClick={() => setCollapsed((value) => !value)}>
          <ChevronLeft size={18} />
          <span>Collapse</span>
        </button>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="mobile-brand"><Menu size={20} /><strong>BudgetBuddy</strong></div>
          <div className="breadcrumb">{t(page)}</div>
          <label className="global-search">
            <Search size={17} />
            <input aria-label={t("search")} placeholder={t("search")} />
          </label>
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button className="icon-button" aria-label="Language"><Languages size={19} /></button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content className="dropdown-menu" sideOffset={8}>
                {["en", "es", "hi", "ta"].map((locale) => (
                  <DropdownMenu.Item key={locale} onSelect={() => i18n.changeLanguage(locale)}>
                    {locale === "en" ? "English" : locale === "es" ? "Español" : locale === "hi" ? "हिन्दी" : "தமிழ்"}
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
          <Button onClick={onLogTransaction}><Plus size={17} />{t("logTransaction")}</Button>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
