import { useState, useCallback } from "react";
import { base44 } from "@/api/base44Client";

export const useTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadTransactions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await base44.entities.Transaction.list("-date");
      setTransactions(data);
    } catch (err) {
      console.error('Error loading transactions:', err);
      setError(err);
    }
    setIsLoading(false);
  }, []);

  const addTransaction = useCallback(async (transactionData) => {
    try {
      await base44.entities.Transaction.create(transactionData);
      await loadTransactions();
    } catch (err) {
      console.error('Error adding transaction:', err);
      setError(err);
      throw err;
    }
  }, [loadTransactions]);

  const updateTransaction = useCallback(async (id, transactionData) => {
    try {
      await base44.entities.Transaction.update(id, transactionData);
      await loadTransactions();
    } catch (err) {
      console.error('Error updating transaction:', err);
      setError(err);
      throw err;
    }
  }, [loadTransactions]);

  const deleteTransaction = useCallback(async (id) => {
    try {
      await base44.entities.Transaction.delete(id);
      await loadTransactions();
    } catch (err) {
      console.error('Error deleting transaction:', err);
      setError(err);
      throw err;
    }
  }, [loadTransactions]);

  return {
    transactions,
    isLoading,
    error,
    loadTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  };
};
