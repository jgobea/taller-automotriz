import { jwtDecode } from "jwt-decode";

const TOKEN_KEY = "authToken";

export const saveToken = (token) => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export const getUserFromToken = () => {
  const token = getToken();
  if (!token) return null;
  try {
    const decoded = jwtDecode(token);
    // common JWT payload fields: id, name/nombre, sub
    return decoded;
  } catch (e) {
    return null;
  }
};
