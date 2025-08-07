import React, { createContext, useContext, useEffect } from 'react';
import { useTransactions } from '@/hooks/useTransactions';

const TransactionContext = createContext();

export const useTransactionContext = () => {
  return useContext(TransactionContext);
};

export const TransactionProvider = ({ children }) => {
  const transactionHandler = useTransactions();

  useEffect(() => {
    transactionHandler.loadTransactions();
  }, []);

  return (
    <TransactionContext.Provider value={transactionHandler}>
      {children}
    </TransactionContext.Provider>
  );
};
