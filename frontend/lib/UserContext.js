// UserContext.js
import React, { createContext, useContext, useState } from 'react';

const UserContext = createContext();

export const useUser = () => {
  return useContext(UserContext);
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [webimage , setWebimage] = useState(null);

  const login = (userData) => {
    setUser(userData);
  };

  const setwebimage = (image) => {
    setWebimage(image);
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, login, logout , setwebimage , webimage }}>
      {children}
    </UserContext.Provider>
  );
};