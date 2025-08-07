import React, { useMemo } from "react";
import { useTransactionContext } from "@/context/TransactionContext";
import { Button } from "@/components/ui/button";
import { Download, FileText } from "lucide-react";
import { format } from "date-fns";

export default function ReportsPage() {
  const { transactions, isLoading } = useTransactionContext();

  const exportToCsv = () => {
    const headers = ['Date', 'Description', 'Amount', 'Type', 'Category'];
    const csvContent = [
      headers.join(','),
      ...transactions.map(t => [
        t.date,
        `"${t.description}"`,
        t.amount,
        t.type,
        `"${t.category}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportToJson = () => {
    const jsonContent = JSON.stringify(transactions, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions_${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Calculate category breakdown
  const sortedCategories = useMemo(() => {
    const categoryData = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {});

    return Object.entries(categoryData)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10);
  }, [transactions]);

  const { totalIncome, totalExpenses } = useMemo(() => {
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return { totalIncome, totalExpenses };
  }, [transactions]);

  return (
    <>
      <style>
        {`
          .reports-container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
          }

          .reports-card {
            background: var(--card-bg);
            border-radius: 15px;
            padding: 20px;
            box-shadow: var(--shadow);
            backdrop-filter: blur(10px);
            border: 1px solid var(--border);
            margin-bottom: 30px;
          }

          .reports-title {
            font-size: 1.3rem;
            font-weight: bold;
            margin-bottom: 15px;
            color: var(--text-primary);
            display: flex;
            align-items: center;
            gap: 10px;
          }

          .export-actions {
            display: flex;
            gap: 15px;
            margin-bottom: 30px;
            flex-wrap: wrap;
          }

          .export-btn {
            background: var(--income-gradient);
            color: white;
            border: none;
            border-radius: 8px;
            padding: 12px 20px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            gap: 8px;
          }

          .export-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(16, 185, 129, 0.3);
          }

          .summary-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
          }

          .summary-card {
            background: rgba(16, 185, 129, 0.15);
            border-radius: 10px;
            padding: 20px;
            text-align: center;
          }

          .summary-label {
            font-size: 0.9rem;
            color: var(--text-secondary);
            margin-bottom: 10px;
            font-weight: 600;
          }

          .summary-value {
            font-size: 1.5rem;
            font-weight: bold;
            color: var(--text-primary);
          }

          .summary-value.income {
            color: #10b981;
          }

          .summary-value.expense {
            color: #ef4444;
          }

          .category-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 10px 0;
            border-bottom: 1px solid var(--border);
          }

          .category-item:last-child {
            border-bottom: none;
          }

          .category-name {
            font-weight: 600;
            color: var(--text-primary);
          }

          .category-amount {
            font-weight: bold;
            color: #ef4444;
          }

          @media (max-width: 768px) {
            .reports-container {
              padding: 0 15px;
            }

            .export-actions {
              flex-direction: column;
            }

            .summary-grid {
              grid-template-columns: 1fr;
            }
          }
        `}
      </style>

      <div className="reports-container">
        {/* Export Section */}
        <div className="reports-card">
          <h2 className="reports-title">
            <FileText />
            Export Data
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
            Export your financial data for backup or analysis in external tools.
          </p>
          <div className="export-actions">
            <button className="export-btn" onClick={exportToCsv}>
              <Download />
              Export as CSV
            </button>
            <button className="export-btn" onClick={exportToJson}>
              <Download />
              Export as JSON
            </button>
          </div>
        </div>

        {/* Summary Section */}
        <div className="reports-card">
          <h2 className="reports-title">Financial Summary</h2>
          <div className="summary-grid">
            <div className="summary-card">
              <div className="summary-label">Total Income</div>
              <div className="summary-value income">Tk.{totalIncome.toFixed(2)}</div>
            </div>
            <div className="summary-card">
              <div className="summary-label">Total Expenses</div>
              <div className="summary-value expense">Tk.{totalExpenses.toFixed(2)}</div>
            </div>
            <div className="summary-card">
              <div className="summary-label">Net Balance</div>
              <div className="summary-value">Tk.{(totalIncome - totalExpenses).toFixed(2)}</div>
            </div>
            <div className="summary-card">
              <div className="summary-label">Total Transactions</div>
              <div className="summary-value">{transactions.length}</div>
            </div>
          </div>
        </div>

        {/* Top Categories */}
        <div className="reports-card">
          <h2 className="reports-title">Top Expense Categories</h2>
          {sortedCategories.length > 0 ? (
            <div>
              {sortedCategories.map(([category, amount]) => (
                <div key={category} className="category-item">
                  <span className="category-name">{category}</span>
                  <span className="category-amount">Tk.{amount.toFixed(2)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '20px' }}>
              No expense data available
            </p>
          )}
        </div>
      </div>
    </>
  );
}
