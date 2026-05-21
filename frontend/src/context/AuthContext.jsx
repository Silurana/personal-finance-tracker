import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('finance_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = (userData) => {
    // Simple mock auth: check if user exists in localStorage
    const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
    const foundUser = users.find(u => u.email === userData.email && u.password === userData.password);
    
    if (foundUser) {
      const { password, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword);
      localStorage.setItem('finance_user', JSON.stringify(userWithoutPassword));
      return { success: true };
    }
    return { success: false, message: 'Invalid email or password' };
  };

  const register = (userData) => {
    const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
    if (users.find(u => u.email === userData.email)) {
      return { success: false, message: 'User already exists' };
    }
    const newUser = { ...userData, id: crypto.randomUUID() };
    users.push(newUser);
    localStorage.setItem('registered_users', JSON.stringify(users));
    
    // Auto login after register
    const { password, ...userWithoutPassword } = newUser;
    setUser(userWithoutPassword);
    localStorage.setItem('finance_user', JSON.stringify(userWithoutPassword));
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('finance_user');
  };

  const updateAvatar = (avatarUrl) => {
    if (!user) return { success: false, message: 'No active session' };
    
    // Update active user in state
    const updatedUser = { ...user, avatar: avatarUrl };
    setUser(updatedUser);
    localStorage.setItem('finance_user', JSON.stringify(updatedUser));
    
    // Update user in registered_users database
    const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
    const updatedUsers = users.map(u => u.email === user.email ? { ...u, avatar: avatarUrl } : u);
    localStorage.setItem('registered_users', JSON.stringify(updatedUsers));
    
    return { success: true };
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateAvatar, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
