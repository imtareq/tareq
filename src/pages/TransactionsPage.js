import React, { useState, useMemo } from "react";
import { useTransactionContext } from "@/context/TransactionContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Filter } from "lucide-react";
import { format, startOfMonth, endOfMonth } from "date-fns";

import TransactionItem from "../components/dashboard/TransactionItem";
import AddTransactionModal from "../components/dashboard/AddTransactionModal";

export default function TransactionsPage() {
  const {
    transactions,
    isLoading,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useTransactionContext();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [dateFilter, setDateFilter] = useState({
    from: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
    to: format(endOfMonth(new Date()), 'yyyy-MM-dd')
  });

  const filteredTransactions = useMemo(() => {
    const fromDate = new Date(dateFilter.from);
    const toDate = new Date(dateFilter.to);

    return transactions.filter(transaction => {
      const transactionDate = new Date(transaction.date);
      return transactionDate >= fromDate && transactionDate <= toDate;
    });
  }, [transactions, dateFilter]);

  const handleAddTransaction = async (transactionData) => {
    try {
      await addTransaction(transactionData);
      setShowAddModal(false);
    } catch (error) {
      console.error('Error adding transaction:', error);
    }
  };

  const handleEditTransaction = async (transactionData) => {
    try {
      await updateTransaction(editingTransaction.id, transactionData);
      setEditingTransaction(null);
      setShowAddModal(false);
    } catch (error) {
      console.error('Error updating transaction:', error);
    }
  };

  const handleDeleteTransaction = async (transactionId) => {
    try {
      await deleteTransaction(transactionId);
      setEditingTransaction(null);
      setShowAddModal(false);
    } catch (error) {
      console.error('Error deleting transaction:', error);
    }
  };

  const openEditModal = (transaction) => {
    setEditingTransaction(transaction);
    setShowAddModal(true);
  };

  // Calculate summary for filtered transactions
  const { filteredIncome, filteredExpenses, filteredBalance } = useMemo(() => {
    const filteredIncome = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const filteredExpenses = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const filteredBalance = filteredIncome - filteredExpenses;

    return { filteredIncome, filteredExpenses, filteredBalance };
  }, [filteredTransactions]);

  return (
    <>
      <style>
        {`
          .transactions-container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
          }

          .transactions-page {
            background: var(--card-bg);
            border-radius: 15px;
            padding: 20px;
            box-shadow: var(--shadow);
            backdrop-filter: blur(10px);
            border: 1px solid var(--border);
            margin-bottom: 30px;
          }

          .date-filter {
            display: flex;
            gap: 15px;
            margin-bottom: 20px;
            flex-wrap: wrap;
            align-items: end;
          }

          .form-group {
            flex: 1;
            min-width: 150px;
          }

          .form-group label {
            display: block;
            margin-bottom: 5px;
            font-weight: 600;
            color: var(--text-primary);
            font-size: 0.9rem;
          }

          .transactions-summary {
            display: flex;
            justify-content: space-between;
            margin-bottom: 20px;
            padding: 15px;
            background: rgba(16, 185, 129, 0.15);
            border-radius: 10px;
            flex-wrap: wrap;
            gap: 10px;
          }

          .summary-item {
            text-align: center;
            flex: 1;
            min-width: 100px;
          }

          .summary-label {
            font-size: 0.9rem;
            color: var(--text-secondary);
            margin-bottom: 5px;
            font-weight: 600;
          }

          .summary-value {
            font-size: 1.2rem;
            font-weight: bold;
          }

          .summary-value.income {
            color: #10b981;
          }

          .summary-value.expense {
            color: #ef4444;
          }

          .summary-value.balance {
            color: var(--text-primary);
          }

          .all-transactions {
            max-height: 500px;
            overflow-y: auto;
          }

          .add-transaction-btn {
            position: fixed;
            bottom: 90px;
            right: 20px;
            width: 60px;
            height: 60px;
            border-radius: 50%;
            background: var(--income-gradient);
            color: white;
            border: none;
            font-size: 1.5rem;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 5px 15px rgba(16, 185, 129, 0.4);
            cursor: pointer;
            transition: all 0.3s ease;
            z-index: 99;
          }

          .add-transaction-btn:hover {
            transform: scale(1.1);
            box-shadow: 0 8px 20px rgba(16, 185, 129, 0.6);
          }

          .filter-btn {
            background: var(--income-gradient);
            color: white;
            border: none;
            border-radius: 8px;
            padding: 8px 16px;
            font-size: 0.9rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            gap: 5px;
          }

          .filter-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(16, 185, 129, 0.3);
          }

          @media (max-width: 768px) {
            .date-filter {
              flex-direction: column;
            }

            .transactions-summary {
              flex-direction: column;
              text-align: center;
            }

            .transactions-container {
              padding: 0 15px;
            }
          }
        `}
      </style>

      <div className="transactions-container">
        <div className="transactions-page">
          {/* Date Filter */}
          <div className="date-filter">
            <div className="form-group">
              <label>From:</label>
              <Input
                type="date"
                value={dateFilter.from}
                onChange={(e) => setDateFilter(prev => ({ ...prev, from: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>To:</label>
              <Input
                type="date"
                value={dateFilter.to}
                onChange={(e) => setDateFilter(prev => ({ ...prev, to: e.target.value }))}
              />
            </div>
            <button className="filter-btn" onClick={applyFilter}>
              <Filter size={16} />
              Apply Filter
            </button>
          </div>

          {/* Transactions Summary */}
          <div className="transactions-summary">
            <div className="summary-item">
              <div className="summary-label">Total Income</div>
              <div className="summary-value income">Tk.{filteredIncome.toFixed(2)}</div>
            </div>
            <div className="summary-item">
              <div className="summary-label">Total Expenses</div>
              <div className="summary-value expense">Tk.{filteredExpenses.toFixed(2)}</div>
            </div>
            <div className="summary-item">
              <div className="summary-label">Balance</div>
              <div className="summary-value balance">Tk.{filteredBalance.toFixed(2)}</div>
            </div>
          </div>

          {/* All Transactions List */}
          <div className="all-transactions">
            {isLoading ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                Loading transactions...
              </div>
            ) : filteredTransactions.length > 0 ? (
              filteredTransactions.map(transaction => (
                <TransactionItem
                  key={transaction.id}
                  transaction={transaction}
                  onEdit={() => openEditModal(transaction)}
                />
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-secondary)' }}>
                No transactions found in the selected date range.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Transaction Button */}
      <button
        className="add-transaction-btn"
        onClick={() => setShowAddModal(true)}
      >
        <Plus />
      </button>

      {/* Add/Edit Transaction Modal */}
      <AddTransactionModal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingTransaction(null);
        }}
        onSubmit={editingTransaction ? handleEditTransaction : handleAddTransaction}
        onDelete={editingTransaction ? handleDeleteTransaction : null}
        transaction={editingTransaction}
      />
    </>
  );
}
