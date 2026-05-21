import React, { useState } from 'react';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Wallet, 
  Plus,
  Search,
  Filter,
  MoreVertical,
  Calendar
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { format } from 'date-fns';
import { cn } from '../utils/cn';
import AddTransactionModal from '../components/AddTransactionModal';

const StatCard = ({ title, amount, type, icon: Icon }) => {
  const { currencySymbol } = useFinance();
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div className={cn(
          "w-10 h-10 rounded-lg flex items-center justify-center",
          type === 'income' ? "bg-success-50 text-success-600" : 
          type === 'expense' ? "bg-danger-50 text-danger-600" : 
          "bg-primary-50 text-primary-600"
        )}>
          <Icon size={20} />
        </div>
        <div className={cn(
          "flex items-center text-sm font-medium",
          type === 'income' ? "text-success-600" : 
          type === 'expense' ? "text-danger-600" : 
          "text-slate-600"
        )}>
          {type === 'income' ? <ArrowUpRight size={16} /> : 
           type === 'expense' ? <ArrowDownRight size={16} /> : null}
        </div>
      </div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900 mt-1">{currencySymbol}{amount.toLocaleString()}</h3>
    </div>
  );
};

const Dashboard = () => {
  const { totalBalance, totalIncome, totalExpenses, transactions, budgets, currencySymbol } = useFinance();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
          <p className="text-slate-500">Welcome back! Here's what's happening with your money.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-primary"
        >
          <Plus size={20} className="mr-2" />
          Add Transaction
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Balance" 
          amount={totalBalance} 
          icon={Wallet} 
        />
        <StatCard 
          title="Total Income" 
          amount={totalIncome} 
          type="income"
          icon={ArrowUpRight} 
        />
        <StatCard 
          title="Total Expenses" 
          amount={totalExpenses} 
          type="expense"
          icon={ArrowDownRight} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Transactions */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Recent Transactions</h2>
            <button className="text-sm font-medium text-primary-600 hover:text-primary-700">View All</button>
          </div>
          
          <div className="card p-0 overflow-hidden">
            {recentTransactions.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {recentTransactions.map((t) => (
                  <div key={t.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center",
                        t.type === 'income' ? "bg-success-50 text-success-600" : "bg-danger-50 text-danger-600"
                      )}>
                        {t.type === 'income' ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{t.title}</p>
                        <p className="text-xs text-slate-500">{t.category} • {format(new Date(t.date), 'MMM dd, yyyy')}</p>
                      </div>
                    </div>
                    <div className={cn(
                      "font-semibold",
                      t.type === 'income' ? "text-success-600" : "text-danger-600"
                    )}>
                      {t.type === 'income' ? '+' : '-'}{currencySymbol}{Number(t.amount).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                  <Search size={24} />
                </div>
                <h3 className="text-slate-900 font-medium">No transactions yet</h3>
                <p className="text-slate-500 text-sm mt-1">Start by adding your first income or expense.</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Insights Placeholder */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Quick Insights</h2>
          <div className="card space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-600">Monthly Budget</span>
                <span className="text-sm font-bold text-slate-900">{budgets.total > 0 ? Math.min(Math.round((totalExpenses / budgets.total) * 100), 100) : 0}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div className="bg-primary-600 h-2 rounded-full" style={{ width: `${budgets.total > 0 ? Math.min(Math.round((totalExpenses / budgets.total) * 100), 100) : 0}%` }}></div>
              </div>
              <p className="text-xs text-slate-500 mt-2">{currencySymbol}{totalExpenses.toLocaleString()} spent of {currencySymbol}{budgets.total.toLocaleString()}</p>
            </div>

            <div className="p-4 bg-primary-50 rounded-xl border border-primary-100">
              <h4 className="text-sm font-bold text-primary-900 flex items-center gap-2">
                <Calendar size={16} />
                Upcoming Bill
              </h4>
              <p className="text-xs text-primary-700 mt-1">Netflix Subscription due in 3 days.</p>
              <div className="flex items-center justify-between mt-3">
                <span className="text-sm font-bold text-primary-900">{currencySymbol}15.99</span>
                <button className="text-xs font-bold text-primary-700 hover:underline">Mark as paid</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AddTransactionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
};

export default Dashboard;
