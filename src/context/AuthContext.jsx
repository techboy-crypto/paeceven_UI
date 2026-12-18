import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  apiClient,
  clearStoredTokens,
  extractApiError,
  getCartSessionToken,
  getStoredTokens,
  setCartSessionToken,
  setStoredTokens,
  unwrapData,
} from '../api/client';
import { mapAddressFromApi, mapOrderFromApi, mapUserFromApi } from '../api/mappers';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [isLoading, setIsLoading] = useState(() => Boolean(getStoredTokens()?.access));

  const hydrateAccountData = useCallback(async () => {
    const tokens = getStoredTokens();
    if (!tokens?.access) {
      setUser(null);
      setOrders([]);
      setAddresses([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const [profileRes, ordersRes, addressesRes] = await Promise.all([
        apiClient.get('/account/profile/'),
        apiClient.get('/orders/', { params: { page_size: 50 } }),
        apiClient.get('/account/addresses/'),
      ]);
      setUser(mapUserFromApi(unwrapData(profileRes)));
      const orderItems = unwrapData(ordersRes)?.items || [];
      setOrders(orderItems.map(mapOrderFromApi));
      const addrList = unwrapData(addressesRes) || [];
      setAddresses(addrList.map(mapAddressFromApi));
    } catch {
      clearStoredTokens();
      setUser(null);
      setOrders([]);
      setAddresses([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateAccountData();
  }, [hydrateAccountData]);

  useEffect(() => {
    const onAuthExpired = () => {
      setUser(null);
      setOrders([]);
      setAddresses([]);
      window.dispatchEvent(new CustomEvent('dukatech:session-changed'));
    };
    window.addEventListener('dukatech:auth-expired', onAuthExpired);
    return () => window.removeEventListener('dukatech:auth-expired', onAuthExpired);
  }, []);

  const persistAuthTokens = (data) => {
    const tokens = data?.tokens || data;
    setStoredTokens({
      access: tokens?.access,
      refresh: tokens?.refresh,
    });
  };

  const mergeGuestCartIfPresent = async () => {
    const guestSession = getCartSessionToken();
    const tokens = getStoredTokens();
    if (!guestSession || !tokens?.access) return;
    try {
      await apiClient.post('/cart/merge/', { session_token: guestSession });
      setCartSessionToken('');
    } catch {
      // ignore merge errors if guest cart already merged or empty
    }
  };

  const login = async ({ email, password }) => {
    const res = await apiClient.post('/auth/login/', {
      email: String(email || '').trim(),
      password,
    });
    const data = unwrapData(res);
    persistAuthTokens(data);
    await mergeGuestCartIfPresent();
    await hydrateAccountData();
    window.dispatchEvent(new CustomEvent('dukatech:session-changed'));
    return mapUserFromApi(data.user);
  };

  const register = async ({
    firstName,
    lastName,
    email,
    phone = '',
    company = '',
    password,
    confirmPassword,
  }) => {
    const res = await apiClient.post('/auth/register/', {
      first_name: String(firstName || '').trim(),
      last_name: String(lastName || '').trim(),
      email: String(email || '').trim(),
      phone: String(phone || '').trim(),
      company: String(company || '').trim(),
      password,
      confirm_password: confirmPassword ?? password,
    });
    const data = unwrapData(res);
    persistAuthTokens(data);
    await mergeGuestCartIfPresent();
    await hydrateAccountData();
    window.dispatchEvent(new CustomEvent('dukatech:session-changed'));
    return mapUserFromApi(data.user);
  };

  const updateProfile = async (updates) => {
    const res = await apiClient.patch('/account/profile/', {
      first_name: updates.firstName,
      last_name: updates.lastName,
      phone: updates.phone,
      company: updates.company,
    });
    const mapped = mapUserFromApi(unwrapData(res));
    setUser(mapped);
    return mapped;
  };

  const logout = async () => {
    const tokens = getStoredTokens();
    try {
      if (tokens?.refresh) {
        await apiClient.post('/auth/logout/', { refresh: tokens.refresh });
      }
    } catch {
      // ignore logout network/token errors
    } finally {
      clearStoredTokens();
      setUser(null);
      setOrders([]);
      setAddresses([]);
      window.dispatchEvent(new CustomEvent('dukatech:session-changed'));
    }
  };

  const refreshOrders = useCallback(async () => {
    if (!getStoredTokens()?.access) return [];
    const res = await apiClient.get('/orders/', { params: { page_size: 50 } });
    const mapped = (unwrapData(res)?.items || []).map(mapOrderFromApi);
    setOrders(mapped);
    return mapped;
  }, []);

  const addOrder = (order) => {
    setOrders((prev) => [order, ...prev.filter((o) => o.id !== order.id)]);
  };

  const cancelOrder = async (orderNumber) => {
    const res = await apiClient.post(`/orders/${orderNumber}/cancel/`);
    const mapped = mapOrderFromApi(unwrapData(res));
    setOrders((prev) => prev.map((o) => (o.orderNumber === orderNumber ? mapped : o)));
    return mapped;
  };

  const addAddress = async (addr) => {
    const res = await apiClient.post('/account/addresses/', {
      label: addr.label,
      full_name: addr.fullName,
      phone: addr.phone,
      street: addr.street,
      city: addr.city,
      country: addr.country || 'Kenya',
      postal_code: addr.postalCode || '',
      is_default: Boolean(addr.isDefault),
    });
    const listRes = await apiClient.get('/account/addresses/');
    setAddresses((unwrapData(listRes) || []).map(mapAddressFromApi));
    return mapAddressFromApi(unwrapData(res));
  };

  const removeAddress = async (id) => {
    await apiClient.delete(`/account/addresses/${id}/`);
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  const setDefaultAddress = async (id) => {
    await apiClient.post(`/account/addresses/${id}/set-default/`);
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        orders,
        addresses,
        login,
        register,
        updateProfile,
        logout,
        refreshOrders,
        addOrder,
        cancelOrder,
        addAddress,
        removeAddress,
        setDefaultAddress,
        hydrateAccountData,
        extractApiError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
