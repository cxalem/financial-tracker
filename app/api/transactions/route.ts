import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export async function GET() {
  try {
    // Read the combined transactions file
    const dataPath = path.join(process.cwd(), 'bank_data', 'combined', 'transactions.json');
    const fileContents = await fs.readFile(dataPath, 'utf8');
    const transactions = JSON.parse(fileContents);
    
    // Read the categorized expenses to get category information
    const categorizedPath = path.join(process.cwd(), 'bank_data', 'combined', 'categorized_expenses.json');
    const categorizedContents = await fs.readFile(categorizedPath, 'utf8');
    const categorizedData = JSON.parse(categorizedContents);
    
    // Create a map for quick lookup
    const categoryMap = new Map();
    categorizedData.transactions.forEach((trans: any) => {
      const key = `${trans.date}-${trans.description}-${trans.amount}`;
      categoryMap.set(key, trans.category);
    });
    
    // Merge category information into transactions
    const transactionsWithCategories = transactions.map((trans: any) => {
      const key = `${trans.date}-${trans.description}-${trans.amount}`;
      return {
        ...trans,
        category: categoryMap.get(key) || 'Other'
      };
    });
    
    return NextResponse.json(transactionsWithCategories);
  } catch (error) {
    console.error('Error reading transaction data:', error);
    return NextResponse.json(
      { error: 'Failed to load transaction data' },
      { status: 500 }
    );
  }
}
