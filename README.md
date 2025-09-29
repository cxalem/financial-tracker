# Personal Expense Tracker

A modern web application for tracking personal finances by importing bank statements and visualizing spending patterns. Built with Next.js, TypeScript, and Python scripts for data processing.

## 🚀 Features

- **Bank Statement Import**: Extract transactions from PDF bank statements
- **Multi-Bank Support**: Combine transactions from multiple banks (Spanish banks, Revolut, etc.)
- **Automatic Categorization**: Smart categorization of expenses using AI/pattern matching
- **Manual Categorization**: Sometimes the automatic categorization doesn't get the right category. You can categorize your expenses manually by clicking the expense on the category list.
- **Interactive Dashboard**: Visualize spending with charts and detailed transaction lists
- **Manual Transaction Entry**: Add transactions manually through the UI
- **Real-time Updates**: Edit categories and see instant updates to summaries
- **Beautiful UI**: Modern, responsive design with dark mode support

## 📋 Prerequisites

- Node.js 18+ and npm
- Bank statements in CSV format (most banks provide this option) or PDF
- Basic knowledge of JSON format (or tools to convert CSV to JSON)

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/million-dollar-app.git
   cd million-dollar-app
   ```

2. **Install Node.js dependencies**
   ```bash
   npm install
   ```

3. **Create data directories**
   ```bash
   mkdir -p bank_data/combined
   ```

## 🚀 Quick Start with Sample Data

To test the application before adding your real data:

1. **Create sample data**
   ```bash
   mkdir -p bank_data/combined
   echo '[
     {
       "date": "15/03/2025",
       "description": "Sample Grocery Store",
       "amount": -45.32,
       "balance": 1234.56,
       "bank": "Sample Bank",
       "source": "sample_data",
       "category": "Food & Dining"
     },
     {
       "date": "14/03/2025",
       "description": "Sample Salary",
       "amount": 2500.00,
       "balance": 1279.88,
       "bank": "Sample Bank",
       "source": "sample_data"
     }
   ]' > bank_data/combined/transactions.json
   ```

2. **Run the application**
   ```bash
   npm run dev
   ```

3. **Open the dashboard** at [http://localhost:3000](http://localhost:3000)

## 📊 Adding Your Bank Data

Since the Python extraction scripts contain personal data and aren't included in the repository, you'll need to convert your bank statements to the required JSON format.

### Option 1: Manual Conversion from CSV

Most banks offer CSV exports. You can convert these to the required JSON format:

1. **Export your bank statements as CSV**
2. **Create the directory structure:**
   ```bash
   mkdir -p bank_data/combined
   ```

3. **Convert CSV to JSON** using a tool like:
   - Online converters (for non-sensitive test data only!)
   - Excel/Google Sheets with JSON export plugins
   - A simple script in your preferred language

### Option 2: Create Your Own Extraction Script

Here's a template for extracting data from PDFs or CSV files:

```python
import json
import csv
from datetime import datetime

# For CSV files
def csv_to_json(csv_file_path, output_path):
    transactions = []
    
    with open(csv_file_path, 'r', encoding='utf-8') as file:
        reader = csv.DictReader(file)
        
        for row in reader:
            transaction = {
                "date": row['Date'],  # Adjust field names to match your CSV
                "description": row['Description'],
                "amount": float(row['Amount']),
                "balance": float(row['Balance']),
                "bank": "Your Bank Name",
                "source": "manual_import"
            }
            transactions.append(transaction)
    
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(transactions, f, indent=2, ensure_ascii=False)

# Example usage
csv_to_json('your_statement.csv', 'bank_data/combined/transactions.json')
```

### Option 3: Direct JSON Creation

Create the JSON files manually with this structure:

1. **Create `bank_data/combined/transactions.json`:**
```json
[
  {
    "date": "15/03/2025",
    "description": "Grocery Store Purchase",
    "amount": -45.32,
    "balance": 1234.56,
    "bank": "Your Bank",
    "source": "manual_entry"
  },
  {
    "date": "14/03/2025",
    "description": "Salary Deposit",
    "amount": 2500.00,
    "balance": 1279.88,
    "bank": "Your Bank",
    "source": "manual_entry"
  }
]
```

2. **Create `bank_data/combined/summary.json`:**
```json
{
  "total_income": 2500.00,
  "total_expenses": -45.32,
  "net_flow": 2454.68,
  "transaction_count": 2,
  "date_range": {
    "start": "14/03/2025",
    "end": "15/03/2025"
  }
}
```

3. **Create `bank_data/combined/categorized_expenses.json`:**
```json
{
  "Food & Dining": {
    "total": -45.32,
    "count": 1,
    "transactions": [
      {
        "date": "15/03/2025",
        "description": "Grocery Store Purchase",
        "amount": -45.32,
        "bank": "Your Bank"
      }
    ]
  }
}
```

### Required Data Format

Ensure your JSON follows this structure for each transaction:
- **date**: DD/MM/YYYY format
- **description**: Transaction description (string)
- **amount**: Negative for expenses, positive for income (number)
- **balance**: Account balance after transaction (number)
- **bank**: Bank name (string)
- **source**: Data source identifier (string)

## 🚀 Running the Application

1. **Start the development server**
   ```bash
   npm run dev
   ```

2. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

3. **View your dashboard**
   Click on "Dashboard" to see your financial overview

## 📁 Data Structure

### Transaction Format
```json
{
  "date": "DD/MM/YYYY",
  "description": "Transaction description",
  "amount": -123.45,
  "balance": 1234.56,
  "bank": "Bank Name",
  "source": "source_identifier",
  "category": "Food & Dining"
}
```

### Categories
- **Housing**: Rent, utilities, home maintenance
- **Food & Dining**: Groceries, restaurants, delivery
- **Transport**: Public transport, taxi, fuel
- **Shopping**: Clothing, electronics, general retail
- **Entertainment**: Movies, games, subscriptions
- **Health**: Medical, pharmacy, fitness
- **Financial**: Bank fees, transfers, investments
- **Travel**: Flights, hotels, vacation expenses
- **Education**: Courses, books, training
- **Other**: Uncategorized expenses

## 🔧 Customization

### Manual Categorization

Since the automatic categorization scripts aren't included, you have several options:

1. **Use the Dashboard UI**: 
   - Click on any transaction in the dashboard
   - Select a new category from the dropdown
   - Changes are saved automatically

2. **Pre-categorize in your JSON**:
   Add a `category` field to each transaction:
   ```json
   {
     "date": "15/03/2025",
     "description": "Supermarket XYZ",
     "amount": -45.32,
     "balance": 1234.56,
     "bank": "Your Bank",
     "source": "manual_entry",
     "category": "Food & Dining"
   }
   ```

3. **Create categorization rules**:
   Create a simple script to categorize based on keywords:
   ```javascript
   const categoryRules = {
     'Food & Dining': ['supermarket', 'restaurant', 'cafe'],
     'Transport': ['uber', 'bus', 'metro', 'taxi'],
     'Shopping': ['amazon', 'store', 'shop'],
     // Add more rules
   };
   
   function categorizeTransaction(description) {
     const desc = description.toLowerCase();
     for (const [category, keywords] of Object.entries(categoryRules)) {
       if (keywords.some(keyword => desc.includes(keyword))) {
         return category;
       }
     }
     return 'Other';
   }
   ```

## 🛡️ Privacy & Security

- All data is processed locally on your machine
- No bank data is sent to external servers
- The repository is configured to ignore sensitive data files
- Add your data files to `.gitignore` before committing

### Important `.gitignore` entries:
```
/bank-statements/
/bank_data/spanish_banks/
/bank_data/revolut/
/bank_data/combined/
*.pdf
```

## 📈 API Endpoints

The application provides several API endpoints:

- `GET /api/transactions` - Fetch all transactions
- `GET /api/transactions/summary` - Get financial summary
- `POST /api/transactions/add` - Add new transaction
- `GET /api/expenses/categorized` - Get categorized expenses
- `PUT /api/expenses/categorized/update` - Update transaction category

## 🐛 Troubleshooting

### PDF Extraction Issues
- Ensure PDFs are not password-protected
- Check PDF format matches expected bank format
- Review extraction scripts for pattern matching

### Missing Transactions
- Check date formats in PDFs
- Verify all PDFs are in the correct directory
- Look at script output for parsing errors

### Categorization Problems
- Review `transactions_fixes_log.json` for manual fixes
- Add custom rules for specific merchants
- Use the UI to manually update categories

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Charts powered by [Recharts](https://recharts.org/)
- PDF processing with [PyPDF2](https://pypdf2.readthedocs.io/)
