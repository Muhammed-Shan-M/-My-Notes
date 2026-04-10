import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootState, RootAction } from './types';
import { rootReducer, initialState } from './reducers';

interface StoreContextType {
  state: RootState;
  dispatch: React.Dispatch<RootAction>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const STORAGE_KEY = '@linksaver_offline_state';

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(rootReducer, initialState);

  // Hydrate Cache
  useEffect(() => {
    const loadState = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          dispatch({ type: 'HYDRATE_STATE', payload: parsed });
        }
      } catch (e) {
        console.error("Failed to load state from AsyncStorage", e);
      }
    };
    loadState();
  }, []);

  // Sync to Cache on update
  useEffect(() => {
    if (state !== initialState) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(console.error);
    }
  }, [state]);

  return (
    <StoreContext.Provider value={{ state, dispatch }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useAppStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useAppStore must be used within a StoreProvider');
  }
  return context;
};
