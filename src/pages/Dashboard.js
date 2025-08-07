import React, { useState, useMemo } from "react";
import { useTransactionContext } from "@/context/TransactionContext";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Plus, ArrowUpCircle, ArrowDownCircle, TrendingUp, Wallet, Edit } from "lucide-react";
import { format } from "date-fns";

import StatsCard from "../components/dashboard/StatsCard";
import TransactionItem from "../components/dashboard/TransactionItem";
import AddTransactionModal from "../components/dashboard/AddTransactionModal";
import FinancialOverviewBar from "../components/dashboard/FinancialOverviewBar";

export default function Dashboard() {
  const {
    transactions,
    isLoading,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useTransactionContext();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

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

  // Calculate financial data
  const { income, expenses, balance } = useMemo(() => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    return { income, expenses, balance: income - expenses };
  }, [transactions]);

  // Recent transactions (last 5)
  const recentTransactions = useMemo(() => transactions.slice(0, 5), [transactions]);

  if (isLoading && transactions.length === 0) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '50vh',
        color: 'var(--text-primary)'
      }}>
        Loading...
      </div>
    );
  }

  return (
    <>
      <style>
        {`
          .dashboard-container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
          }

          .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
          }

          .transactions-card {
            background: var(--card-bg);
            border-radius: 15px;
            padding: 20px;
            box-shadow: var(--shadow);
            backdrop-filter: blur(10px);
            border: 1px solid var(--border);
            margin-bottom: 30px;
          }

          .transactions-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
          }

          .transactions-title {
            font-size: 1.1rem;
            font-weight: bold;
            color: var(--text-primary);
          }

          .view-all {
            font-size: 0.9rem;
            color: #4facfe;
            cursor: pointer;
            transition: color 0.3s ease;
            text-decoration: none;
          }

          .view-all:hover {
            color: #00f2fe;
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
            box-shadow: 0 5px 15px rgba(79, 172, 254, 0.4);
            cursor: pointer;
            transition: all 0.3s ease;
            z-index: 99;
          }

          .add-transaction-btn:hover {
            transform: scale(1.1);
            box-shadow: 0 8px 20px rgba(79, 172, 254, 0.6);
          }

          .empty-state {
            text-align: center;
            padding: 40px 20px;
            color: var(--text-secondary);
          }

          .empty-state svg {
            width: 64px;
            height: 64px;
            margin-bottom: 16px;
            opacity: 0.5;
          }

          @media (max-width: 768px) {
            .stats-grid {
              grid-template-columns: 1fr;
            }

            .dashboard-container {
              padding: 0 15px;
            }
          }
        `}
      </style>

      <div className="dashboard-container">
        {/* Financial Overview Bar */}
        <FinancialOverviewBar
          income={income}
          expenses={expenses}
          balance={balance}
        />

        {/* Stats Grid */}
        <div className="stats-grid">
          <StatsCard
            title="Income"
            amount={income}
            icon={ArrowDownCircle}
            gradient="var(--income-gradient)"
            type="income"
          />
          <StatsCard
            title="Expenses"
            amount={expenses}
            icon={ArrowUpCircle}
            gradient="var(--expense-gradient)"
            type="expense"
          />
          <StatsCard
            title="Balance"
            amount={balance}
            icon={Wallet}
            gradient="var(--balance-gradient)"
            type="balance"
          />
        </div>

        {/* Recent Transactions */}
        <div className="transactions-card">
          <div className="transactions-header">
            <div className="transactions-title">Recent Transactions</div>
            <Link to={createPageUrl("Transactions")} className="view-all">
              View All
            </Link>
          </div>

          {recentTransactions.length > 0 ? (
            <div>
              {recentTransactions.map(transaction => (
                <TransactionItem
                  key={transaction.id}
                  transaction={transaction}
                  onEdit={() => openEditModal(transaction)}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <TrendingUp />
              <p>No transactions yet. Add your first transaction to get started!</p>
            </div>
          )}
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
