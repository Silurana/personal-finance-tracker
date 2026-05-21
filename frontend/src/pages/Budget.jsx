import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { 
  Plus, 
  Trash2, 
  AlertCircle, 
  CheckCircle2,
  TrendingDown,
  Target
} from 'lucide-react';
import { cn } from '../utils/cn';

const ProgressBar = ({ current, limit, currencySymbol }) => {
  const percentage = Math.min(Math.round((current / limit) * 100), 100);
  const isOver = current > limit;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className={cn(
          "font-medium",
          isOver ? "text-danger-600" : "text-slate-600"
        )}>
          {isOver ? 'Exceeded' : 'Remaining'}: {currencySymbol}{Math.max(limit - current, 0).toLocaleString()}
        </span>
        <span className="font-bold text-slate-900">{percentage}%</span>
      </div>
      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
        <div 
          className={cn(
            "h-full rounded-full transition-all duration-500",
            isOver ? "bg-danger-500" : percentage > 85 ? "bg-orange-500" : "bg-primary-500"
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

const Budget = () => {
  const { budgets, setTotalBudget, transactions, totalExpenses, currencySymbol } = useFinance();
  const [newBudget, setNewBudget] = useState(budgets.total || '');

  const handleUpdateBudget = (e) => {
    e.preventDefault();
    setTotalBudget(Number(newBudget));
  };

  const categories = ['Food', 'Transport', 'Entertainment', 'Shopping', 'Utilities', 'Rent', 'Health'];
  
  const categoryExpenses = categories.reduce((acc, cat) => {
    acc[cat] = transactions
      .filter(t => t.type === 'expense' && t.category === cat)
      .reduce((sum, t) => sum + Number(t.amount), 0);
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Budget Management</h1>
        <p className="text-slate-500">Set and track your monthly spending limits.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Main Budget Progress */}
          <div className="card">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Target className="text-primary-600" size={20} />
              Overall Monthly Budget
            </h2>
            
            {budgets.total > 0 ? (
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Current Spending</p>
                    <h3 className="text-3xl font-bold text-slate-900">{currencySymbol}{totalExpenses.toLocaleString()}</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-500">Monthly Limit</p>
                    <p className="text-xl font-bold text-slate-900">{currencySymbol}{budgets.total.toLocaleString()}</p>
                  </div>
                </div>

                <ProgressBar current={totalExpenses} limit={budgets.total} currencySymbol={currencySymbol} />

                {totalExpenses > budgets.total && (
                  <div className="bg-danger-50 border border-danger-100 p-4 rounded-xl flex items-start gap-3">
                    <AlertCircle className="text-danger-600 shrink-0" size={20} />
                    <div>
                      <h4 className="text-sm font-bold text-danger-900">Budget Exceeded</h4>
                      <p className="text-sm text-danger-700 mt-1">
                        You've spent {currencySymbol}{(totalExpenses - budgets.total).toLocaleString()} more than your planned budget this month.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                  <TrendingDown size={24} />
                </div>
                <h3 className="text-slate-900 font-medium">No budget set yet</h3>
                <p className="text-slate-500 text-sm mt-1">Set a monthly limit to start tracking your spending habits.</p>
              </div>
            )}
          </div>

          {/* Category Breakdown */}
          <div className="card">
            <h2 className="text-lg font-bold text-slate-900 mb-6">Category Spending</h2>
            <div className="space-y-6">
              {categories.map(cat => (
                <div key={cat} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-700">{cat}</span>
                    <span className="font-semibold text-slate-900">{currencySymbol}{categoryExpenses[cat].toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div 
                      className="bg-slate-300 h-full rounded-full"
                      style={{ 
                        width: `${Math.min((categoryExpenses[cat] / (totalExpenses || 1)) * 100, 100)}%` 
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Set Budget Sidebar */}
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Update Budget</h2>
            <form onSubmit={handleUpdateBudget} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Monthly Limit ({currencySymbol})</label>
                <input
                  type="number"
                  placeholder="0.00"
                  className="input"
                  value={newBudget}
                  onChange={(e) => setNewBudget(e.target.value)}
                  required
                  min="0"
                />
              </div>
              <button type="submit" className="btn-primary w-full">
                Set Budget
              </button>
            </form>
          </div>

          <div className="bg-primary-600 rounded-2xl p-6 text-white shadow-lg shadow-primary-200">
            <h3 className="font-bold text-lg mb-2">Smart Saving Tip</h3>
            <p className="text-primary-100 text-sm leading-relaxed">
              Setting a budget is the first step toward financial freedom. Try the 50/30/20 rule: 50% for needs, 30% for wants, and 20% for savings.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Budget;
