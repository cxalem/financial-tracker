import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRightIcon, CreditCardIcon, TrendingUpIcon, BarChartIcon } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen">
      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4">Financial Tracker</h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
            Track and analyze your transactions across multiple banks
          </p>
          <Link href="/dashboard">
            <Button size="lg" className="gap-2">
              View Dashboard <ArrowRightIcon className="h-5 w-5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-5xl mx-auto">
          <Card>
            <CardHeader>
              <CreditCardIcon className="h-10 w-10 mb-2 text-primary" />
              <CardTitle>Multi-Bank Support</CardTitle>
              <CardDescription>
                Track transactions from BBVA and Revolut in one place
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Consolidated view of 828 transactions across all your accounts
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <TrendingUpIcon className="h-10 w-10 mb-2 text-primary" />
              <CardTitle>Income & Expense Tracking</CardTitle>
              <CardDescription>
                Monitor your cash flow with detailed breakdowns
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                €27,887.24 total income • €32,066.21 total expenses
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <BarChartIcon className="h-10 w-10 mb-2 text-primary" />
              <CardTitle>Smart Filtering</CardTitle>
              <CardDescription>
                Search, filter, and sort transactions with ease
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Filter by bank, type, date, or search by description
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-16 text-center">
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>Current Balance Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-center p-4">
                  <p className="text-sm text-muted-foreground mb-1">BBVA</p>
                  <p className="text-2xl font-bold">€1,939.37</p>
                </div>
                <div className="text-center p-4">
                  <p className="text-sm text-muted-foreground mb-1">Revolut</p>
                  <p className="text-2xl font-bold">€836.21</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t text-center">
                <p className="text-sm text-muted-foreground mb-1">Total Balance</p>
                <p className="text-3xl font-bold">€2,775.58</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}