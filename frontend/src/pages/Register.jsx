import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Camera, User } from 'lucide-react';

const PRESET_AVATARS = [
  { id: 'indigo', label: 'Indigo', class: 'bg-gradient-to-tr from-indigo-500 to-purple-500 text-white' },
  { id: 'emerald', label: 'Emerald', class: 'bg-gradient-to-tr from-emerald-500 to-teal-500 text-white' },
  { id: 'amber', label: 'Amber', class: 'bg-gradient-to-tr from-amber-500 to-orange-500 text-white' },
  { id: 'rose', label: 'Rose', class: 'bg-gradient-to-tr from-rose-500 to-pink-500 text-white' },
  { id: 'cyan', label: 'Cyan', class: 'bg-gradient-to-tr from-cyan-500 to-blue-500 text-white' },
];

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [avatar, setAvatar] = useState(null);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError('Image size should be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const result = register({ ...formData, avatar });
    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <img src="/unnamed.png" alt="FinanceTrack Logo" className="w-16 h-16 mx-auto object-contain mb-4 rounded-xl" />
          <h1 className="text-2xl font-bold text-slate-900">Create an account</h1>
          <p className="text-slate-500 mt-2">Start managing your personal finances today</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100">
                {error}
              </div>
            )}

            {/* Avatar Selector */}
            <div className="flex flex-col items-center justify-center py-2 mb-2">
              <label className="block text-sm font-medium text-slate-700 mb-3">Profile Picture</label>
              <div className="flex items-center gap-5">
                {/* Preview Circle */}
                <div className="relative group">
                  <div className={`w-20 h-20 rounded-full overflow-hidden flex items-center justify-center border-2 border-slate-200 shadow-sm transition-all duration-200 group-hover:border-primary-500 ${avatar ? (avatar.startsWith('data:') ? '' : avatar) : 'bg-slate-100 text-slate-600'
                    }`}>
                    {avatar ? (
                      avatar.startsWith('data:') ? (
                        <img src={avatar} alt="Profile preview" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-2xl font-bold">{formData.name ? formData.name[0].toUpperCase() : 'F'}</span>
                      )
                    ) : (
                      <User size={36} className="text-slate-400" />
                    )}
                  </div>
                  <label className="absolute bottom-0 right-0 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center cursor-pointer shadow-md hover:bg-primary-700 transition-colors">
                    <Camera size={14} />
                    <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                  </label>
                </div>

                {/* Preset Choices */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs text-slate-500 font-medium">Or pick a theme:</span>
                  <div className="flex gap-1.5">
                    {PRESET_AVATARS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setAvatar(preset.class)}
                        className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 active:scale-95 flex items-center justify-center ${preset.class} ${avatar === preset.class ? 'border-primary-600 ring-2 ring-primary-500/20' : 'border-transparent'
                          }`}
                        title={preset.label}
                      >
                        <span className="text-[10px] font-bold">{formData.name ? formData.name[0].toUpperCase() : 'F'}</span>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setAvatar(null)}
                    className="text-left text-xs text-slate-500 hover:text-slate-700 font-semibold underline"
                  >
                    Clear selection
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                name="name"
                required
                className="input"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email address</label>
              <input
                type="email"
                name="email"
                required
                className="input"
                placeholder="Enter Your Email"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input
                type="password"
                name="password"
                required
                className="input"
                placeholder="Enter Your Password"
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="btn-primary w-full py-2.5">
              Get Started
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-600">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 font-semibold hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-slate-400">
          <p>&copy; 2026 FinanceTrack. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default Register;
