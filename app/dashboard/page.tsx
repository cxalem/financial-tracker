'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AddTransactionForm } from '@/components/add-transaction-form';
import { Toaster } from '@/components/ui/sonner';
import { 
  ArrowUpIcon, 
  ArrowDownIcon, 
  BanknoteIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  CalendarIcon,
  SearchIcon,
  PlusIcon,
  PieChartIcon,
  BarChartIcon
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line
} from 'recharts';

interface Transaction {
  date: string;
  description: string;
  amount: number;
  balance: number;
  bank: string;
  source: string;
  category?: string;
}

interface Summary {
  combined_totals: {
    total_transactions: number;
    total_initial_balance: number;
    total_income: number;
    total_expenses: number;
    net_flow: number;
    expected_final_balance: number;
    adjusted_income?: number;
    adjusted_expenses?: number;
    adjusted_net_flow?: number;
    internal_transfers_total?: number;
    internal_transfers_count?: number;
  };
  spanish_bank: {
    transactions: number;
    income: number;
    expenses: number;
    net_flow: number;
    adjusted_income?: number;
    adjusted_expenses?: number;
    adjusted_net_flow?: number;
    internal_transfers?: number;
    internal_transfer_count?: number;
  };
  revolut: {
    transactions: number;
    money_in: number;
    money_out: number;
    net_flow: number;
    adjusted_money_in?: number;
    adjusted_money_out?: number;
    adjusted_net_flow?: number;
    internal_transfers?: number;
    internal_transfer_count?: number;
  };
}

interface ExpenseCategory {
  name: string;
  amount: number;
  count: number;
  percentage: string;
}

interface ExpenseData {
  summary: {
    totalExpenses: number;
    totalTransactions: number;
    internalTransfers: number;
    internalTransferCount: number;
    potentialDuplicates: number;
  };
  categories: ExpenseCategory[];
  monthlyData: any[];
  topCategories: ExpenseCategory[];
}

interface CategoryTransaction {
  date: string;
  description: string;
  amount: number;
  bank: string;
  balance: number;
  category?: string;
}

// Color palette for charts
const COLORS = [
  '#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8',
  '#82CA9D', '#FFC658', '#8DD1E1', '#A4DE6C', '#FFD93D',
  '#FB8B24', '#E63946', '#A8DADC', '#457B9D', '#1D3557'
];

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [expenseData, setExpenseData] = useState<ExpenseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [bankFilter, setBankFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isAddTransactionOpen, setIsAddTransactionOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [categoryTransactions, setCategoryTransactions] = useState<CategoryTransaction[]>([]);
  const [loadingCategoryTransactions, setLoadingCategoryTransactions] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<number | null>(null);
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showNewCategoryInput, setShowNewCategoryInput] = useState<number | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [transRes, summaryRes, expenseRes] = await Promise.all([
        fetch('/api/transactions'),
        fetch('/api/transactions/summary'),
        fetch('/api/expenses/categorized')
      ]);
      
      const transData = await transRes.json();
      const summaryData = await summaryRes.json();
      const expenseData = await expenseRes.json();
      
      setTransactions(transData);
      setSummary(summaryData);
      setExpenseData(expenseData);
      
      // Set available categories - include all standard categories plus custom ones
      const standardCategories = [
        'Groceries', 'Eating Out', 'Transportation', 'Entertainment', 
        'Health & Medical', 'Shopping', 'Utilities & Services', 
        'Software & Subscriptions', 'Government & Taxes', 'Transfers to Others',
        'Internal', 'Internal Transfers', 'Cash & ATM', 'Savings & Investments',
        'Fees & Commissions', 'Travel', 'Work Equipment', 'Education', 'Other'
      ];
      
      // Get custom categories from the expense data
      const expenseCategories = expenseData?.categories?.map((cat: ExpenseCategory) => cat.name) || [];
      
      // Merge and deduplicate
      const allCategories = [...new Set([...standardCategories, ...expenseCategories])].sort();
      setAvailableCategories(allCategories);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTransactionAdded = () => {
    fetchData();
    setIsAddTransactionOpen(false);
  };

  const fetchCategoryTransactions = async (category: string) => {
    setLoadingCategoryTransactions(true);
    try {
      const res = await fetch(`/api/expenses/categorized?category=${encodeURIComponent(category)}`);
      const data = await res.json();
      // Add the current category to each transaction
      const transactionsWithCategory = data.transactions.map((t: CategoryTransaction) => ({
        ...t,
        category: category
      }));
      setCategoryTransactions(transactionsWithCategory);
      setSelectedCategory(category);
    } catch (error) {
      console.error('Error fetching category transactions:', error);
    } finally {
      setLoadingCategoryTransactions(false);
    }
  };

  const updateTransactionCategory = async (transactionIndex: number, newCategory: string) => {
    const transaction = categoryTransactions[transactionIndex];
    
    try {
      const res = await fetch('/api/expenses/categorized/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transactionIndex,
          newCategory,
          transactionDescription: transaction.description,
          transactionDate: transaction.date,
          transactionAmount: transaction.amount,
          transactionBalance: transaction.balance
        }),
      });

      if (res.ok) {
        const result = await res.json();
        
        // Update the local state
        const updatedTransactions = [...categoryTransactions];
        updatedTransactions[transactionIndex] = {
          ...updatedTransactions[transactionIndex],
          category: newCategory
        };
        setCategoryTransactions(updatedTransactions);
        
        // If it's a new category, add it to available categories
        if (!availableCategories.includes(newCategory)) {
          setAvailableCategories([...availableCategories, newCategory]);
        }
        
        // Refresh data to update totals
        fetchData();
        
        // Close editing
        setEditingTransaction(null);
        setShowNewCategoryInput(null);
        setNewCategoryName('');
      }
    } catch (error) {
      console.error('Error updating category:', error);
    }
  };

  const handleCreateNewCategory = (transactionIndex: number) => {
    if (newCategoryName.trim()) {
      updateTransactionCategory(transactionIndex, newCategoryName.trim());
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    const [day, month, year] = dateStr.split('/');
    return `${day}/${month}/${year}`;
  };

  const getTransactionIcon = (amount: number) => {
    return amount >= 0 ? (
      <ArrowDownIcon className="w-4 h-4 text-green-600" />
    ) : (
      <ArrowUpIcon className="w-4 h-4 text-red-600" />
    );
  };

  const getTransactionColor = (amount: number) => {
    return amount >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = transaction.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBank = bankFilter === 'all' || transaction.bank === bankFilter;
    const matchesType = typeFilter === 'all' || 
      (typeFilter === 'income' && transaction.amount > 0) ||
      (typeFilter === 'expense' && transaction.amount < 0);
    const matchesCategory = categoryFilter === 'all' || transaction.category === categoryFilter;
    
    let matchesDate = true;
    if (dateFilter !== 'all') {
      const [day, month, year] = transaction.date.split('/');
      const transactionMonth = `${year}-${month}`;
      matchesDate = transactionMonth === dateFilter;
    }
    
    return matchesSearch && matchesBank && matchesType && matchesDate && matchesCategory;
  });

  const uniqueMonths = [...new Set(transactions.map(t => {
    const [day, month, year] = t.date.split('/');
    return `${year}-${month}`;
  }))].sort().reverse();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Financial Dashboard</h1>
        <Button onClick={() => setIsAddTransactionOpen(true)}>
          <PlusIcon className="mr-2 h-4 w-4" />
          Add Transaction
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="expenses">Expense Analysis</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Summary Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
                <BanknoteIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summary && formatCurrency(summary.combined_totals.expected_final_balance)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Initial: {summary && formatCurrency(summary.combined_totals.total_initial_balance)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Income</CardTitle>
                <TrendingUpIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {summary && formatCurrency(summary.combined_totals.adjusted_income || summary.combined_totals.total_income)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {summary && summary.combined_totals.total_transactions} transactions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                <TrendingDownIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  {summary && formatCurrency(summary.combined_totals.adjusted_expenses || summary.combined_totals.total_expenses)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Excluding €{summary && formatCurrency(summary.combined_totals.internal_transfers_total || 0)} internal
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Net Flow</CardTitle>
                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${summary && (summary.combined_totals.adjusted_net_flow || summary.combined_totals.net_flow) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {summary && formatCurrency(summary.combined_totals.adjusted_net_flow || summary.combined_totals.net_flow)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Real cash flow (excl. internal)
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Internal Transfers</CardTitle>
                <ArrowUpIcon className="h-4 w-4 text-muted-foreground rotate-90" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {summary && formatCurrency(summary.combined_totals.internal_transfers_total || 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {summary && summary.combined_totals.internal_transfers_count || 0} transfers
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Bank Breakdown */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Spanish Banks</CardTitle>
                <CardDescription>Multiple accounts overview</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Transactions:</span>
                  <span className="font-medium">{summary?.spanish_bank.transactions}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Income:</span>
                  <span className="font-medium text-green-600">{summary && formatCurrency(summary.spanish_bank.adjusted_income || summary.spanish_bank.income)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Expenses:</span>
                  <span className="font-medium text-red-600">{summary && formatCurrency(summary.spanish_bank.adjusted_expenses || summary.spanish_bank.expenses)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Internal Transfers:</span>
                  <span className="font-medium text-blue-600">{summary && formatCurrency(summary.spanish_bank.internal_transfers || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Net Flow (excl. internal):</span>
                  <span className={`font-medium ${summary && (summary.spanish_bank.adjusted_net_flow || summary.spanish_bank.net_flow) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {summary && formatCurrency(summary.spanish_bank.adjusted_net_flow || summary.spanish_bank.net_flow)}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Revolut</CardTitle>
                <CardDescription>Digital bank account</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Transactions:</span>
                  <span className="font-medium">{summary?.revolut.transactions}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Money In:</span>
                  <span className="font-medium text-green-600">{summary && formatCurrency(summary.revolut.adjusted_money_in || summary.revolut.money_in)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Money Out:</span>
                  <span className="font-medium text-red-600">{summary && formatCurrency(summary.revolut.adjusted_money_out || summary.revolut.money_out)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Internal Transfers:</span>
                  <span className="font-medium text-blue-600">{summary && formatCurrency(summary.revolut.internal_transfers || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Net Flow (excl. internal):</span>
                  <span className={`font-medium ${summary && (summary.revolut.adjusted_net_flow || summary.revolut.net_flow) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {summary && formatCurrency(summary.revolut.adjusted_net_flow || summary.revolut.net_flow)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          {expenseData && (
            <>
              {/* Expense Summary Cards */}
              <div className="grid gap-4 md:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Real Expenses</CardTitle>
                    <PieChartIcon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-red-600">
                      {formatCurrency(expenseData.summary.totalExpenses)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Excluding internal transfers
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Categories</CardTitle>
                    <BarChartIcon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{expenseData.categories.length}</div>
                    <p className="text-xs text-muted-foreground">
                      Different expense types
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Internal Transfers</CardTitle>
                    <ArrowUpIcon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {formatCurrency(expenseData.summary.internalTransfers)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {expenseData.summary.internalTransferCount} transactions
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Avg per Category</CardTitle>
                    <TrendingDownIcon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {formatCurrency(expenseData.summary.totalExpenses / expenseData.categories.length)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Average expense per category
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Charts */}
              <div className="grid gap-4 md:grid-cols-2">
                {/* Pie Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle>Expense Distribution</CardTitle>
                    <CardDescription>Breakdown by category</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                      <PieChart>
                        <Pie
                          data={expenseData.topCategories.map(cat => ({
                            name: cat.name,
                            value: cat.amount,
                            percentage: cat.percentage
                          }))}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percentage }) => `${name}: ${percentage}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {expenseData.topCategories.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => formatCurrency(value)} />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Bar Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle>Top Categories</CardTitle>
                    <CardDescription>Highest expense categories</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                      <BarChart data={expenseData.topCategories}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                        <YAxis />
                        <Tooltip formatter={(value: number) => formatCurrency(value)} />
                        <Bar dataKey="amount" fill="#8884d8">
                          {expenseData.topCategories.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Monthly Trend */}
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Expense Trend</CardTitle>
                  <CardDescription>Total expenses by month</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={expenseData.monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value: number) => formatCurrency(value)} />
                      <Line type="monotone" dataKey="amount" stroke="#8884d8" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Monthly Spending by Category */}
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Spending by Category</CardTitle>
                  <CardDescription>Track your spending patterns across categories from May to September 2025</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={expenseData.monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="month" 
                        tickFormatter={(value) => {
                          const [year, month] = value.split('-');
                          const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                          return monthNames[parseInt(month) - 1];
                        }}
                      />
                      <YAxis />
                      <Tooltip 
                        formatter={(value: number) => formatCurrency(value)}
                        labelFormatter={(label) => {
                          const [year, month] = label.split('-');
                          const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                          return `${monthNames[parseInt(month) - 1]} ${year}`;
                        }}
                      />
                      <Legend />
                      {expenseData.categories.slice(0, 8).map((category, index) => (
                        <Bar 
                          key={category.name}
                          dataKey={category.name} 
                          stackId="a"
                          fill={COLORS[index % COLORS.length]} 
                        />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Category Spending Trends */}
              <Card>
                <CardHeader>
                  <CardTitle>Category Spending Trends</CardTitle>
                  <CardDescription>Track how your spending in each category changes over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <LineChart data={expenseData.monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="month"
                        tickFormatter={(value) => {
                          const [year, month] = value.split('-');
                          const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                          return monthNames[parseInt(month) - 1];
                        }}
                      />
                      <YAxis />
                      <Tooltip 
                        formatter={(value: number) => formatCurrency(value)}
                        labelFormatter={(label) => {
                          const [year, month] = label.split('-');
                          const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                          return `${monthNames[parseInt(month) - 1]} ${year}`;
                        }}
                      />
                      <Legend />
                      {expenseData.categories.slice(0, 5).map((category, index) => (
                        <Line 
                          key={category.name}
                          type="monotone" 
                          dataKey={category.name} 
                          stroke={COLORS[index % COLORS.length]} 
                          strokeWidth={2}
                          dot={{ r: 4 }}
                          activeDot={{ r: 6 }}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                  
                  {/* Monthly Category Breakdown Table */}
                  <div className="mt-6">
                    <h4 className="text-sm font-medium mb-3">Detailed Monthly Breakdown</h4>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Category</TableHead>
                            <TableHead className="text-right">May</TableHead>
                            <TableHead className="text-right">June</TableHead>
                            <TableHead className="text-right">July</TableHead>
                            <TableHead className="text-right">August</TableHead>
                            <TableHead className="text-right">September</TableHead>
                            <TableHead className="text-right font-bold">Total</TableHead>
                            <TableHead className="text-right">Avg/Month</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {expenseData.categories.map((category) => {
                            const monthlyAmounts = {
                              '2025-05': 0,
                              '2025-06': 0,
                              '2025-07': 0,
                              '2025-08': 0,
                              '2025-09': 0
                            };
                            
                            // Calculate monthly amounts for this category
                            expenseData.monthlyData.forEach((monthData: any) => {
                              if (monthData[category.name]) {
                                monthlyAmounts[monthData.month as keyof typeof monthlyAmounts] = monthData[category.name];
                              }
                            });
                            
                            const total = Object.values(monthlyAmounts).reduce((sum, amount) => sum + amount, 0);
                            const average = total / 5; // 5 months of data
                            
                            return (
                              <TableRow key={category.name}>
                                <TableCell className="font-medium">{category.name}</TableCell>
                                <TableCell className="text-right">
                                  {monthlyAmounts['2025-05'] > 0 ? formatCurrency(monthlyAmounts['2025-05']) : '-'}
                                </TableCell>
                                <TableCell className="text-right">
                                  {monthlyAmounts['2025-06'] > 0 ? formatCurrency(monthlyAmounts['2025-06']) : '-'}
                                </TableCell>
                                <TableCell className="text-right">
                                  {monthlyAmounts['2025-07'] > 0 ? formatCurrency(monthlyAmounts['2025-07']) : '-'}
                                </TableCell>
                                <TableCell className="text-right">
                                  {monthlyAmounts['2025-08'] > 0 ? formatCurrency(monthlyAmounts['2025-08']) : '-'}
                                </TableCell>
                                <TableCell className="text-right">
                                  {monthlyAmounts['2025-09'] > 0 ? formatCurrency(monthlyAmounts['2025-09']) : '-'}
                                </TableCell>
                                <TableCell className="text-right font-bold">
                                  {formatCurrency(total)}
                                </TableCell>
                                <TableCell className="text-right text-muted-foreground">
                                  {formatCurrency(average)}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Category Table */}
              <Card>
                <CardHeader>
                  <CardTitle>All Categories</CardTitle>
                  <CardDescription>Complete breakdown of expenses - click any category to see transactions</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead className="text-right">Transactions</TableHead>
                        <TableHead className="text-right">Percentage</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {expenseData.categories.map((category) => (
                        <TableRow 
                          key={category.name}
                          className="cursor-pointer hover:bg-gray-50"
                          onClick={() => fetchCategoryTransactions(category.name)}
                        >
                          <TableCell className="font-medium">{category.name}</TableCell>
                          <TableCell className="text-right">{formatCurrency(category.amount)}</TableCell>
                          <TableCell className="text-right">{category.count}</TableCell>
                          <TableCell className="text-right">
                            <Badge variant="outline">{category.percentage}%</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Filters</CardTitle>
              {(searchTerm || bankFilter !== 'all' || typeFilter !== 'all' || categoryFilter !== 'all' || dateFilter !== 'all') && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearchTerm('');
                    setBankFilter('all');
                    setTypeFilter('all');
                    setCategoryFilter('all');
                    setDateFilter('all');
                  }}
                >
                  Clear filters
                </Button>
              )}
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-5">
                <div className="relative">
                  <SearchIcon className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search transactions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
                
                <Select value={bankFilter} onValueChange={setBankFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All banks" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All banks</SelectItem>
                    <SelectItem value="Spanish Bank">Spanish Bank</SelectItem>
                    <SelectItem value="Revolut">Revolut</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All types</SelectItem>
                    <SelectItem value="income">Income</SelectItem>
                    <SelectItem value="expense">Expenses</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All categories</SelectItem>
                    {availableCategories.map(category => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={dateFilter} onValueChange={setDateFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All dates" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All dates</SelectItem>
                    {uniqueMonths.map(month => (
                      <SelectItem key={month} value={month}>{month}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Transactions Table */}
          <Card>
            <CardHeader>
              <CardTitle>Transaction History</CardTitle>
              <CardDescription>
                Showing {filteredTransactions.length} of {transactions.length} transactions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Bank</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="text-right">Balance</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTransactions.map((transaction, index) => (
                      <TableRow key={index}>
                        <TableCell>{formatDate(transaction.date)}</TableCell>
                        <TableCell className="max-w-[300px] truncate">
                          <div className="flex items-center gap-2">
                            {getTransactionIcon(transaction.amount)}
                            <span>{transaction.description}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={
                              transaction.category === 'Internal' || transaction.category === 'Internal Transfers' 
                                ? 'outline' 
                                : 'default'
                            }
                            className={
                              transaction.category === 'Internal' || transaction.category === 'Internal Transfers'
                                ? 'text-blue-600 border-blue-600'
                                : ''
                            }
                          >
                            {transaction.category || 'Other'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={transaction.bank === 'Revolut' ? 'default' : 'secondary'}>
                            {transaction.bank}
                          </Badge>
                        </TableCell>
                        <TableCell className={`text-right font-medium ${getTransactionColor(transaction.amount)}`}>
                          {formatCurrency(transaction.amount)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(transaction.balance)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isAddTransactionOpen} onOpenChange={setIsAddTransactionOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Transaction</DialogTitle>
            <DialogDescription>
              Enter the details of your new transaction.
            </DialogDescription>
          </DialogHeader>
          <AddTransactionForm onSuccess={handleTransactionAdded} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedCategory} onOpenChange={(open) => !open && setSelectedCategory(null)}>
        <DialogContent className="max-w-[95vw] w-full lg:max-w-7xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle className="text-2xl font-semibold">{selectedCategory} Transactions</DialogTitle>
            <DialogDescription className="text-base">
              Showing all {categoryTransactions.length} transactions in this category
            </DialogDescription>
            {selectedCategory === 'Other' && (
              <div className="mt-2 p-3 bg-blue-50 rounded-md">
                <p className="text-sm text-blue-800">
                  💡 <strong>Tip:</strong> Click the blue "Click to select" button in the Category column to recategorize any transaction. 
                  You can choose an existing category or create a new one.
                </p>
              </div>
            )}
          </DialogHeader>
          
          <div className="flex-1 overflow-hidden px-6">
            {loadingCategoryTransactions ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
              </div>
            ) : (
              <ScrollArea className="h-[calc(90vh-200px)] w-full">
                <div className="min-w-[900px]">
                  <Table>
                    <TableHeader className="sticky top-0 bg-white z-10">
                      <TableRow>
                        <TableHead className="w-[100px]">Date</TableHead>
                        <TableHead className="min-w-[250px]">Description</TableHead>
                        <TableHead className="w-[100px]">Bank</TableHead>
                        <TableHead className="text-right w-[100px]">Amount</TableHead>
                        <TableHead className="w-[180px]">Category</TableHead>
                      </TableRow>
                    </TableHeader>
                  <TableBody>
                    {categoryTransactions.map((transaction, index) => (
                      <TableRow key={index} className="hover:bg-gray-50">
                        <TableCell className="font-medium">{formatDate(transaction.date)}</TableCell>
                        <TableCell>
                          <div className="break-words whitespace-normal" title={transaction.description}>
                            {transaction.description}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={transaction.bank === 'Revolut' ? 'default' : 'secondary'}>
                            {transaction.bank}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium text-red-600">
                          {formatCurrency(transaction.amount)}
                        </TableCell>
                        <TableCell>
                          {editingTransaction === index ? (
                            <div className="flex gap-1">
                              {showNewCategoryInput === index ? (
                                <div className="flex gap-1">
                                  <Input
                                    value={newCategoryName}
                                    onChange={(e) => setNewCategoryName(e.target.value)}
                                    placeholder="New category"
                                    className="h-8 text-sm"
                                    onKeyPress={(e) => {
                                      if (e.key === 'Enter') {
                                        handleCreateNewCategory(index);
                                      }
                                    }}
                                    autoFocus
                                  />
                                  <Button
                                    size="sm"
                                    onClick={() => handleCreateNewCategory(index)}
                                    className="h-8 px-2"
                                  >
                                    ✓
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => {
                                      setShowNewCategoryInput(null);
                                      setNewCategoryName('');
                                    }}
                                    className="h-8 px-2"
                                  >
                                    ✕
                                  </Button>
                                </div>
                              ) : (
                                <Select
                                  value={transaction.category || selectedCategory || ''}
                                  onValueChange={(value) => {
                                    if (value === 'new') {
                                      setShowNewCategoryInput(index);
                                    } else {
                                      updateTransactionCategory(index, value);
                                    }
                                  }}
                                >
                                  <SelectTrigger className="h-8 text-sm">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {availableCategories.map((cat) => (
                                      <SelectItem key={cat} value={cat}>
                                        {cat}
                                      </SelectItem>
                                    ))}
                                    <SelectItem value="new">
                                      <span className="text-blue-600">+ Create New Category</span>
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              )}
                            </div>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingTransaction(index)}
                              className="h-8 w-full justify-start hover:bg-blue-50 hover:border-blue-300"
                            >
                              <span className={transaction.category === selectedCategory ? '' : 'text-blue-600'}>
                                {transaction.category || selectedCategory || 'Click to select'}
                              </span>
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  </Table>
                </div>
              </ScrollArea>
            )}
          </div>
          
          {categoryTransactions.length > 0 && !loadingCategoryTransactions && (
            <div className="border-t px-6 py-4 bg-gray-50/50">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Total transactions: <span className="font-semibold text-foreground">{categoryTransactions.length}</span>
                </span>
                <div className="text-right">
                  <span className="text-sm text-muted-foreground">Total amount: </span>
                  <span className="text-lg font-semibold text-red-600">
                    {formatCurrency(categoryTransactions.reduce((sum, t) => sum + t.amount, 0))}
                  </span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Toaster />
    </div>
  );
}