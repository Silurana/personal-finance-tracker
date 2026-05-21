import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { 
  User, 
  Moon, 
  Sun, 
  Globe, 
  Trash2, 
  Download,
  Shield,
  Bell,
  Camera
} from 'lucide-react';

const PRESET_AVATARS = [
  { id: 'indigo', label: 'Indigo', class: 'bg-gradient-to-tr from-indigo-500 to-purple-500 text-white' },
  { id: 'emerald', label: 'Emerald', class: 'bg-gradient-to-tr from-emerald-500 to-teal-500 text-white' },
  { id: 'amber', label: 'Amber', class: 'bg-gradient-to-tr from-amber-500 to-orange-500 text-white' },
  { id: 'rose', label: 'Rose', class: 'bg-gradient-to-tr from-rose-500 to-pink-500 text-white' },
  { id: 'cyan', label: 'Cyan', class: 'bg-gradient-to-tr from-cyan-500 to-blue-500 text-white' },
];

const Settings = () => {
  const { settings, setSettings, clearAllData, transactions } = useFinance();
  const { darkMode, toggleDarkMode } = useTheme();
  const { user, updateAvatar } = useAuth();
  const { addToast } = useToast();
  const [isEditingAvatar, setIsEditingAvatar] = useState(false);

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        addToast('Image size should be less than 2MB', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        updateAvatar(reader.result);
        addToast('Avatar updated successfully');
        setIsEditingAvatar(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCurrencyChange = (e) => {
    setSettings({ ...settings, currency: e.target.value });
    addToast(`Currency changed to ${e.target.value}`);
  };

  const handleExportData = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(transactions));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href",     dataStr);
      downloadAnchorNode.setAttribute("download", "finance_data.json");
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
      addToast('Data exported successfully!');
    } catch (error) {
      addToast('Export failed', 'error');
    }
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      clearAllData();
      addToast('All data has been cleared', 'success');
    }
  };

  const handleToggleDark = () => {
    toggleDarkMode();
    addToast(`${!darkMode ? 'Dark' : 'Light'} mode enabled`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-500">Manage your profile, preferences, and data.</p>
      </div>

      <div className="space-y-6">
        {/* Profile Section */}
        <div className="card">
          <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <User className="text-primary-600" size={20} />
            Profile Information
          </h2>
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-6">
              <div className={`w-20 h-20 rounded-full flex items-center justify-center border-2 border-slate-200 overflow-hidden shadow-sm ${
                user?.avatar && !user.avatar.startsWith('data:') ? user.avatar : 'bg-slate-100 text-slate-600'
              }`}>
                {user?.avatar && user.avatar.startsWith('data:') ? (
                  <img src={user.avatar} alt={user?.name} className="w-full h-full object-cover" />
                ) : user?.avatar ? (
                  <span className="text-2xl font-bold">{user?.name ? user.name[0].toUpperCase() : 'U'}</span>
                ) : (
                  <User size={36} className="text-slate-400" />
                )}
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">{user?.name}</h3>
                <p className="text-slate-500">{user?.email}</p>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setIsEditingAvatar(!isEditingAvatar)}
                    className="text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors"
                  >
                    {isEditingAvatar ? 'Cancel' : 'Change Avatar'}
                  </button>
                  {user?.avatar && (
                    <button 
                      onClick={() => {
                        updateAvatar(null);
                        addToast('Avatar removed successfully');
                      }}
                      className="text-sm font-semibold text-red-600 hover:text-red-700 transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            {isEditingAvatar && (
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/60 animate-fadeIn duration-200">
                <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                  {/* File Upload Button */}
                  <label className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg shadow-sm cursor-pointer hover:bg-slate-50 hover:border-slate-300 active:scale-95 transition-all text-sm font-medium text-slate-700">
                    <Camera size={16} />
                    <span>Upload New Photo</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                  </label>

                  {/* Preset Colors */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs text-slate-500 font-semibold">Or select a preset color:</span>
                    <div className="flex gap-2">
                      {PRESET_AVATARS.map((preset) => (
                        <button
                          key={preset.id}
                          onClick={() => {
                            updateAvatar(preset.class);
                            addToast('Avatar updated successfully');
                            setIsEditingAvatar(false);
                          }}
                          className={`w-9 h-9 rounded-full border-2 transition-all hover:scale-110 active:scale-95 flex items-center justify-center ${preset.class} ${
                            user?.avatar === preset.class ? 'border-primary-600 ring-2 ring-primary-500/20' : 'border-transparent'
                          }`}
                          title={preset.label}
                        >
                          <span className="text-[11px] font-bold">{user?.name ? user.name[0].toUpperCase() : 'U'}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Preferences Section */}
        <div className="card">
          <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Globe className="text-primary-600" size={20} />
            Preferences
          </h2>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-900">Dark Mode</p>
                <p className="text-sm text-slate-500">Toggle between light and dark theme.</p>
              </div>
              <button 
                onClick={handleToggleDark}
                className={`w-12 h-6 rounded-full transition-colors duration-200 relative ${darkMode ? 'bg-primary-600' : 'bg-slate-200'}`}
              >
                <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform duration-200 ${darkMode ? 'translate-x-6' : ''}`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-900">Currency</p>
                <p className="text-sm text-slate-500">Select your preferred currency symbol.</p>
              </div>
              <select 
                className="input w-32"
                value={settings.currency}
                onChange={handleCurrencyChange}
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="JPY">JPY (¥)</option>
                <option value="INR">INR (₹)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Data Management Section */}
        <div className="card">
          <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Shield className="text-primary-600" size={20} />
            Data & Privacy
          </h2>
          <div className="space-y-4">
            <button 
              onClick={handleExportData}
              className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-50 text-primary-600 rounded-lg flex items-center justify-center">
                  <Download size={20} />
                </div>
                <div className="text-left">
                  <p className="font-medium text-slate-900">Export All Data</p>
                  <p className="text-sm text-slate-500">Download your transactions as a JSON file.</p>
                </div>
              </div>
            </button>

            <button 
              onClick={handleClearData}
              className="w-full flex items-center justify-between p-4 rounded-xl border border-red-50 hover:bg-red-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-50 text-red-600 rounded-lg flex items-center justify-center">
                  <Trash2 size={20} />
                </div>
                <div className="text-left">
                  <p className="font-medium text-red-600">Clear All Data</p>
                  <p className="text-sm text-slate-500">Permanently delete all transactions and budgets.</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="text-center text-sm text-slate-400 py-4">
        FinanceTrack v1.0.0 • Developed for Personal Use
      </div>
    </div>
  );
};

export default Settings;
