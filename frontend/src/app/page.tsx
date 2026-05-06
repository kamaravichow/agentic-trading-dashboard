"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const API_BASE = "http://localhost:8000";

export default function Dashboard() {
  const [holdings, setHoldings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [analyzing, setAnalyzing] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  useEffect(() => {
    fetchHoldings();
  }, []);

  const fetchHoldings = async () => {
    try {
      const res = await fetch(`${API_BASE}/portfolio/holdings`);
      if (res.ok) {
        const data = await res.json();
        setHoldings(data);
        setLoggedIn(true);
      } else {
        setLoggedIn(false);
      }
    } catch (e) {
      setLoggedIn(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    const res = await fetch(`${API_BASE}/auth/url`);
    const { url } = await res.json();
    window.location.href = url;
  };

  const analyzeStock = async (symbol: string) => {
    setAnalyzing(symbol);
    setAnalysisResult(null);
    try {
      const res = await fetch(`${API_BASE}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol: `${symbol}.NS` }), // Assuming NSE for now
      });
      if (res.ok) {
        const data = await res.json();
        setAnalysisResult(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzing(null);
    }
  };

  if (loading) {
    return <div className="p-8"><Skeleton className="h-12 w-full mb-4" /><Skeleton className="h-64 w-full" /></div>;
  }

  if (!loggedIn) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-slate-50">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl text-center">Trading Dashboard</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-slate-600 text-center">Connect your Zerodha Kite account to manage your portfolio with agentic analysis.</p>
            <Button onClick={handleLogin} className="w-full">Login with Kite</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Your Portfolio</h1>
        <Button variant="outline" onClick={() => window.location.reload()}>Refresh</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Holdings</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Symbol</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Avg. Price</TableHead>
                    <TableHead>LTP</TableHead>
                    <TableHead>P&L</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {holdings.map((stock) => (
                    <TableRow key={stock.tradingsymbol}>
                      <TableCell className="font-medium">{stock.tradingsymbol}</TableCell>
                      <TableCell>{stock.quantity}</TableCell>
                      <TableCell>₹{stock.average_price.toFixed(2)}</TableCell>
                      <TableCell>₹{stock.last_price.toFixed(2)}</TableCell>
                      <TableCell className={stock.pnl >= 0 ? "text-green-600" : "text-red-600"}>
                        ₹{stock.pnl.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Button 
                          size="sm" 
                          onClick={() => analyzeStock(stock.tradingsymbol)}
                          disabled={analyzing === stock.tradingsymbol}
                        >
                          {analyzing === stock.tradingsymbol ? "Analyzing..." : "Analyze"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="sticky top-8">
            <CardHeader>
              <CardTitle>Agentic Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              {!analysisResult && !analyzing && (
                <div className="text-slate-500 text-center py-12">
                  Select a stock to run DeepSeek-powered agentic analysis.
                </div>
              )}
              {analyzing && (
                <div className="space-y-4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-5/6" />
                  <p className="text-sm text-center text-slate-500">TradingAgents are collaborating...</p>
                </div>
              )}
              {analysisResult && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-lg">{analysisResult.symbol}</h3>
                    <Badge variant="outline">{analysisResult.date}</Badge>
                  </div>
                  <div className="prose prose-sm max-h-[600px] overflow-y-auto bg-slate-50 p-4 rounded-md border text-sm whitespace-pre-wrap font-mono">
                    {analysisResult.analysis}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
