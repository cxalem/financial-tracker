import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'bank_data', 'combined', 'summary.json');
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const summary = JSON.parse(fileContents);
    
    return NextResponse.json(summary);
  } catch (error) {
    console.error('Error reading summary:', error);
    return NextResponse.json(
      { error: 'Failed to load summary data' },
      { status: 500 }
    );
  }
}
