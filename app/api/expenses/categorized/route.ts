import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    
    // Read the categorized expenses JSON file
    const filePath = path.join(process.cwd(), 'bank_data', 'combined', 'categorized_expenses.json');
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const data = JSON.parse(fileContents);

    // If a specific category is requested, return transactions for that category
    if (category) {
      const categoryTransactions = data.transactions
        .filter((t: any) => t.category === category && t.amount < 0)
        .map((t: any) => ({
          date: t.date,
          description: t.description,
          amount: Math.abs(t.amount),
          bank: t.bank,
          balance: t.balance
        }))
        .sort((a: any, b: any) => {
          // Sort by date (newest first)
          const [dayA, monthA, yearA] = a.date.split('/');
          const [dayB, monthB, yearB] = b.date.split('/');
          const dateA = new Date(parseInt(yearA), parseInt(monthA) - 1, parseInt(dayA));
          const dateB = new Date(parseInt(yearB), parseInt(monthB) - 1, parseInt(dayB));
          return dateB.getTime() - dateA.getTime();
        });
      
      return NextResponse.json({
        category,
        transactions: categoryTransactions,
        total: categoryTransactions.reduce((sum: number, t: any) => sum + t.amount, 0),
        count: categoryTransactions.length
      });
    }

    // Prepare data for the dashboard
    const { summary, potential_duplicates } = data;
    
    // Get categories excluding internal transfers
    const categories = Object.entries(summary.categories)
      .filter(([category]) => category !== 'Internal Transfers' && category !== 'Internal')
      .map(([name, data]: [string, any]) => ({
        name,
        amount: data.total,
        count: data.count,
        percentage: ((data.total / (summary.total_real_expenses || 1)) * 100).toFixed(1)
      }))
      .sort((a, b) => b.amount - a.amount);

    // Get monthly breakdown
    const monthlyExpenses: { [key: string]: number } = {};
    const monthlyByCategory: { [key: string]: { [category: string]: number } } = {};
    
    data.transactions.forEach((transaction: any) => {
      // Only include actual expenses (negative amounts) and exclude internal transfers
      if (transaction.category !== 'Internal Transfers' && transaction.category !== 'Internal' && transaction.amount < 0) {
        // Parse date and get month
        const [day, month, year] = transaction.date.split('/');
        const monthKey = `${year}-${month}`;
        
        // Add to monthly total
        monthlyExpenses[monthKey] = (monthlyExpenses[monthKey] || 0) + Math.abs(transaction.amount);
        
        // Add to monthly by category
        if (!monthlyByCategory[monthKey]) {
          monthlyByCategory[monthKey] = {};
        }
        monthlyByCategory[monthKey][transaction.category] = 
          (monthlyByCategory[monthKey][transaction.category] || 0) + Math.abs(transaction.amount);
      }
    });

    // Convert monthly data to array format for charts
    const monthlyData = Object.entries(monthlyExpenses)
      .map(([month, amount]) => ({
        month,
        amount,
        ...monthlyByCategory[month]
      }))
      .sort((a, b) => a.month.localeCompare(b.month));

    const response = {
      summary: {
        totalExpenses: summary.total_real_expenses,
        totalTransactions: summary.total_transactions - summary.internal_transfer_count,
        internalTransfers: summary.total_internal_transfers,
        internalTransferCount: summary.internal_transfer_count,
        potentialDuplicates: summary.potential_duplicate_count
      },
      categories,
      monthlyData,
      topCategories: categories.slice(0, 5),
      duplicates: potential_duplicates
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error reading categorized expenses:', error);
    return NextResponse.json(
      { error: 'Failed to load expense data' },
      { status: 500 }
    );
  }
}
