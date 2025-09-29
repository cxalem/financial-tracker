import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

interface NewTransaction {
  date: string;
  description: string;
  amount: number;
  bank: 'BBVA' | 'Revolut';
  type: 'income' | 'expense';
}

export async function POST(request: NextRequest) {
  try {
    const body: NewTransaction = await request.json();
    
    // Validate required fields
    if (!body.date || !body.description || body.amount === undefined || !body.bank) {
      return NextResponse.json(
        { error: 'Missing required fields', success: false },
        { status: 400 }
      );
    }

    // Format the date to DD/MM/YYYY
    const [year, month, day] = body.date.split('-');
    const formattedDate = `${day}/${month}/${year}`;
    
    // Determine the correct file paths based on bank
    let transactionsPath: string;
    let summaryPath: string;
    
    if (body.bank === 'BBVA') {
      transactionsPath = path.join(process.cwd(), 'bank_data', 'spanish_banks', 'transactions.json');
      summaryPath = path.join(process.cwd(), 'bank_data', 'spanish_banks', 'summary.json');
    } else {
      transactionsPath = path.join(process.cwd(), 'bank_data', 'revolut', 'transactions.json');
      summaryPath = path.join(process.cwd(), 'bank_data', 'revolut', 'summary.json');
    }
    
    // Read existing transactions
    const transactionsContent = await fs.readFile(transactionsPath, 'utf8');
    const transactions = JSON.parse(transactionsContent);
    
    // Get the latest balance for the bank
    let latestBalance = 0;
    if (transactions.length > 0) {
      // Find the most recent transaction by date
      const sortedTransactions = [...transactions].sort((a, b) => {
        const dateA = new Date(a.date.split('/').reverse().join('-'));
        const dateB = new Date(b.date.split('/').reverse().join('-'));
        return dateB.getTime() - dateA.getTime();
      });
      latestBalance = sortedTransactions[0].balance;
    }
    
    // Calculate new balance
    const transactionAmount = body.type === 'expense' ? -Math.abs(body.amount) : Math.abs(body.amount);
    const newBalance = latestBalance + transactionAmount;
    
    // Create new transaction object
    const newTransaction = {
      date: formattedDate,
      description: body.description,
      amount: transactionAmount,
      balance: Math.round(newBalance * 100) / 100, // Round to 2 decimal places
      source_file: 'manual_entry',
      bank: body.bank === 'BBVA' ? 'Spanish Bank' : 'Revolut'
    };
    
    // Add to transactions array
    transactions.push(newTransaction);
    
    // Sort transactions by date (newest first)
    transactions.sort((a: any, b: any) => {
      const dateA = new Date(a.date.split('/').reverse().join('-'));
      const dateB = new Date(b.date.split('/').reverse().join('-'));
      return dateB.getTime() - dateA.getTime();
    });
    
    // Save updated transactions
    await fs.writeFile(transactionsPath, JSON.stringify(transactions, null, 2));
    
    // Update summary
    const summaryContent = await fs.readFile(summaryPath, 'utf8');
    const summary = JSON.parse(summaryContent);
    
    if (body.bank === 'BBVA') {
      summary.total_transactions = transactions.length;
      if (transactionAmount > 0) {
        summary.financial_summary.total_income += transactionAmount;
      } else {
        summary.financial_summary.total_expenses += transactionAmount;
      }
      summary.financial_summary.net_flow = summary.financial_summary.total_income + summary.financial_summary.total_expenses;
      summary.financial_summary.expected_final_balance = summary.financial_summary.total_initial_balance + summary.financial_summary.net_flow;
    } else {
      // For Revolut, we update the transaction count but keep the header totals
      summary.total_transactions = transactions.length;
    }
    
    await fs.writeFile(summaryPath, JSON.stringify(summary, null, 2));
    
    // Also update combined transactions
    const combinedTransPath = path.join(process.cwd(), 'bank_data', 'combined', 'transactions.json');
    const combinedContent = await fs.readFile(combinedTransPath, 'utf8');
    const combinedTransactions = JSON.parse(combinedContent);
    
    // Add to combined with proper format
    combinedTransactions.push({
      date: formattedDate,
      description: body.description,
      amount: transactionAmount,
      balance: newTransaction.balance,
      bank: body.bank === 'BBVA' ? 'Spanish Bank' : 'Revolut',
      source: 'manual_entry'
    });
    
    // Sort combined transactions
    combinedTransactions.sort((a: any, b: any) => {
      const dateA = new Date(a.date.split('/').reverse().join('-'));
      const dateB = new Date(b.date.split('/').reverse().join('-'));
      return dateB.getTime() - dateA.getTime();
    });
    
    await fs.writeFile(combinedTransPath, JSON.stringify(combinedTransactions, null, 2));
    
    // Update combined summary
    const combinedSummaryPath = path.join(process.cwd(), 'bank_data', 'combined', 'summary.json');
    const combinedSummaryContent = await fs.readFile(combinedSummaryPath, 'utf8');
    const combinedSummary = JSON.parse(combinedSummaryContent);
    
    combinedSummary.combined_totals.total_transactions += 1;
    
    if (body.bank === 'BBVA') {
      combinedSummary.spanish_bank.transactions = summary.total_transactions;
      if (transactionAmount > 0) {
        combinedSummary.spanish_bank.income += transactionAmount;
        combinedSummary.combined_totals.total_income += transactionAmount;
      } else {
        combinedSummary.spanish_bank.expenses += transactionAmount;
        combinedSummary.combined_totals.total_expenses += transactionAmount;
      }
      combinedSummary.spanish_bank.net_flow = combinedSummary.spanish_bank.income + combinedSummary.spanish_bank.expenses;
    } else {
      combinedSummary.revolut.transactions = summary.total_transactions;
    }
    
    combinedSummary.combined_totals.net_flow = combinedSummary.combined_totals.total_income + combinedSummary.combined_totals.total_expenses;
    combinedSummary.combined_totals.expected_final_balance = combinedSummary.combined_totals.total_initial_balance + combinedSummary.combined_totals.net_flow;
    
    await fs.writeFile(combinedSummaryPath, JSON.stringify(combinedSummary, null, 2));
    
    return NextResponse.json({
      success: true,
      transaction: newTransaction,
      message: `Transaction added successfully to ${body.bank}`
    });
    
  } catch (error) {
    console.error('Error adding transaction:', error);
    return NextResponse.json(
      { error: 'Failed to add transaction', success: false },
      { status: 500 }
    );
  }
}

