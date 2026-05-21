import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const FinanceContext = createContext();

export const FinanceProvider = ({ children }) => {
  const { user } = useAuth();
  
  // Dynamic keys based on logged-in user to keep expenses separate per user
  const transactionsKey = user ? `finance_${user.id}_transactions` : 'finance_guest_transactions';
  const budgetsKey = user ? `finance_${user.id}_budgets` : 'finance_guest_budgets';
  const settingsKey = user ? `finance_${user.id}_settings` : 'finance_guest_settings';

  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState({ total: 0, categories: {} });
  const [settings, setSettings] = useState({ currency: 'INR', darkMode: false });

  // Sync state with localStorage whenever the active user changes
  useEffect(() => {
    try {
      const storedTx = localStorage.getItem(transactionsKey);
      setTransactions(storedTx ? JSON.parse(storedTx) : []);
    } catch (e) {
      setTransactions([]);
    }

    try {
      const storedBudgets = localStorage.getItem(budgetsKey);
      setBudgets(storedBudgets ? JSON.parse(storedBudgets) : { total: 0, categories: {} });
    } catch (e) {
      setBudgets({ total: 0, categories: {} });
    }

    try {
      const storedSettings = localStorage.getItem(settingsKey);
      setSettings(storedSettings ? JSON.parse(storedSettings) : { currency: 'INR', darkMode: false });
    } catch (e) {
      setSettings({ currency: 'INR', darkMode: false });
    }
  }, [transactionsKey, budgetsKey, settingsKey]);

  const addTransaction = (transaction) => {
    const newTransaction = {
      ...transaction,
      id: crypto.randomUUID(),
      date: transaction.date || new Date().toISOString(),
    };
    const updated = [newTransaction, ...transactions];
    setTransactions(updated);
    localStorage.setItem(transactionsKey, JSON.stringify(updated));
  };

  const updateTransaction = (id, updatedData) => {
    const updated = transactions.map(t => t.id === id ? { ...t, ...updatedData } : t);
    setTransactions(updated);
    localStorage.setItem(transactionsKey, JSON.stringify(updated));
  };

  const deleteTransaction = (id) => {
    const updated = transactions.filter(t => t.id !== id);
    setTransactions(updated);
    localStorage.setItem(transactionsKey, JSON.stringify(updated));
  };

  const setTotalBudget = (amount) => {
    const updated = { ...budgets, total: amount };
    setBudgets(updated);
    localStorage.setItem(budgetsKey, JSON.stringify(updated));
  };

  const setCategoryBudget = (category, amount) => {
    const updated = {
      ...budgets,
      categories: { ...budgets.categories, [category]: amount }
    };
    setBudgets(updated);
    localStorage.setItem(budgetsKey, JSON.stringify(updated));
  };

  const clearAllData = () => {
    setTransactions([]);
    setBudgets({ total: 0, categories: {} });
    localStorage.setItem(transactionsKey, JSON.stringify([]));
    localStorage.setItem(budgetsKey, JSON.stringify({ total: 0, categories: {} }));
  };

  const handleSetSettings = (newSettings) => {
    const resolvedSettings = typeof newSettings === 'function' ? newSettings(settings) : newSettings;
    setSettings(resolvedSettings);
    localStorage.setItem(settingsKey, JSON.stringify(resolvedSettings));
  };

  // Derived stats
  const totalBalance = transactions.reduce((acc, curr) => 
    curr.type === 'income' ? acc + Number(curr.amount) : acc - Number(curr.amount), 0
  );

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, curr) => acc + Number(curr.amount), 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, curr) => acc + Number(curr.amount), 0);

  const currencySymbol = (() => {
    switch (settings.currency) {
      case 'EUR': return '€';
      case 'GBP': return '£';
      case 'JPY': return '¥';
      case 'INR': return '₹';
      case 'USD':
      default:
        return '$';
    }
  })();

  return (
    <FinanceContext.Provider value={{
      transactions,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      budgets,
      setTotalBudget,
      setCategoryBudget,
      totalBalance,
      totalIncome,
      totalExpenses,
      settings,
      setSettings: handleSetSettings,
      clearAllData,
      currencySymbol
    }}>
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => useContext(FinanceContext);
