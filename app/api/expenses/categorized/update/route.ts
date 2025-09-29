import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { transactionIndex, newCategory, transactionDescription, transactionDate, transactionAmount, transactionBalance } = body;

    // Read the categorized expenses file
    const filePath = path.join(process.cwd(), 'bank_data', 'combined', 'categorized_expenses.json');
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const data = JSON.parse(fileContents);

    // Find the transaction to update
    let transactionFound = false;
    let oldCategory = '';
    
    for (let i = 0; i < data.transactions.length; i++) {
      const trans = data.transactions[i];
      // Match by description, date, and amount to ensure we get the right transaction
      // Compare amounts with tolerance for floating point precision
      const amountMatches = Math.abs(Math.abs(trans.amount) - Math.abs(transactionAmount)) < 0.01;
      
      // If balance is provided, use it for more precise matching
      const balanceMatches = transactionBalance === undefined || 
                           Math.abs(trans.balance - transactionBalance) < 0.01;
      
      if (trans.description === transactionDescription && 
          trans.date === transactionDate && 
          amountMatches &&
          balanceMatches) {
        oldCategory = trans.category;
        trans.category = newCategory;
        transactionFound = true;
        break;
      }
    }

    if (!transactionFound) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    // Update category summaries
    if (oldCategory !== newCategory) {
      // Decrease count and total for old category
      if (data.summary.categories[oldCategory]) {
        data.summary.categories[oldCategory].count -= 1;
        data.summary.categories[oldCategory].total -= transactionAmount;
        
        // Remove category if it has no transactions
        if (data.summary.categories[oldCategory].count === 0) {
          delete data.summary.categories[oldCategory];
        }
      }

      // Increase count and total for new category
      if (!data.summary.categories[newCategory]) {
        data.summary.categories[newCategory] = {
          count: 0,
          total: 0
        };
      }
      data.summary.categories[newCategory].count += 1;
      data.summary.categories[newCategory].total += transactionAmount;
    }

    // Save the updated file
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

    // Also update the custom categories file if it's a new category
    const customCategoriesPath = path.join(process.cwd(), 'bank_data', 'combined', 'custom_categories.json');
    let customCategories = [];
    
    try {
      const customCatContents = fs.readFileSync(customCategoriesPath, 'utf8');
      customCategories = JSON.parse(customCatContents);
    } catch (error) {
      // File doesn't exist yet, that's ok
    }

    if (!customCategories.includes(newCategory) && 
        !['Groceries', 'Eating Out', 'Transportation', 'Entertainment', 'Health & Medical', 
          'Shopping', 'Utilities & Services', 'Software & Subscriptions', 'Government & Taxes',
          'Transfers to Others', 'Internal Transfers', 'Cash & ATM', 'Savings & Investments',
          'Fees & Commissions', 'Other'].includes(newCategory)) {
      customCategories.push(newCategory);
      fs.writeFileSync(customCategoriesPath, JSON.stringify(customCategories, null, 2));
    }

    return NextResponse.json({ 
      success: true, 
      oldCategory, 
      newCategory,
      message: `Transaction recategorized from "${oldCategory}" to "${newCategory}"`
    });
  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json(
      { error: 'Failed to update category' },
      { status: 500 }
    );
  }
}
