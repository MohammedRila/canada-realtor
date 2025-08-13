import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, TrendingDown, BarChart3, Activity } from 'lucide-react';
import type { PriceAnalysis } from '@shared/schema';

interface PriceAnalysisProps {
  className?: string;
}

declare global {
  interface Window {
    Chart: any;
  }
}

export default function PriceAnalysisComponent({ className = "" }: PriceAnalysisProps) {
  const [selectedPostalCode, setSelectedPostalCode] = useState('M5V');
  const [selectedPropertyType, setSelectedPropertyType] = useState('condo');
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<any>(null);

  const { data: analysis, isLoading } = useQuery<PriceAnalysis>({
    queryKey: ['/api/analysis', selectedPostalCode, selectedPropertyType],
    enabled: !!selectedPostalCode && !!selectedPropertyType,
  });

  useEffect(() => {
    // Load Chart.js if not already loaded
    if (!window.Chart) {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
      script.onload = () => {
        if (analysis) {
          createChart();
        }
      };
      document.body.appendChild(script);
    } else if (analysis) {
      createChart();
    }

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }
    };
  }, [analysis]);

  const createChart = () => {
    if (!chartRef.current || !analysis || !window.Chart) return;

    // Destroy existing chart
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const ctx = chartRef.current.getContext('2d');
    chartInstance.current = new window.Chart(ctx, {
      type: 'line',
      data: {
        labels: analysis.trend.map(point => point.month),
        datasets: [{
          label: 'Median Price',
          data: analysis.trend.map(point => point.price),
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#3b82f6',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: 4,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: false,
            ticks: {
              callback: function(value: any) {
                return '$' + (value / 1000) + 'k';
              }
            }
          }
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            callbacks: {
              label: function(context: any) {
                return 'Median Price: $' + context.parsed.y.toLocaleString();
              }
            }
          }
        }
      }
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value}%`;
  };

  const handleAnalyze = () => {
    // Trigger refetch of data - this happens automatically when query key changes
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <CardTitle className="text-3xl font-bold text-slate-900 mb-2 flex items-center">
              <BarChart3 className="w-8 h-8 mr-3" />
              AI Price Analysis
            </CardTitle>
            <p className="text-slate-600">Market insights powered by GTA real estate data</p>
          </div>
          <div className="flex items-center space-x-2 mt-4 md:mt-0">
            <Select value={selectedPostalCode} onValueChange={setSelectedPostalCode}>
              <SelectTrigger className="w-40" data-testid="select-postal-code">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="M5V">M5V (King West)</SelectItem>
                <SelectItem value="M4E">M4E (The Beaches)</SelectItem>
                <SelectItem value="M6G">M6G (Christie Pits)</SelectItem>
                <SelectItem value="M5T">M5T (Kensington)</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedPropertyType} onValueChange={setSelectedPropertyType}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="condo">Condo</SelectItem>
                <SelectItem value="house">House</SelectItem>
                <SelectItem value="townhouse">Townhouse</SelectItem>
                <SelectItem value="apartment">Apartment</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              onClick={handleAnalyze}
              disabled={isLoading}
              data-testid="button-analyze"
            >
              <BarChart3 className="w-4 h-4 mr-1" />
              {isLoading ? 'Analyzing...' : 'Analyze'}
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-slate-300 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-600">Analyzing market data...</p>
            </div>
          </div>
        ) : analysis ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Market Stats */}
            <div className="lg:col-span-1">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Market Overview</h3>
              <div className="space-y-4">
                <Card className="p-4 bg-emerald-50 border-emerald-200">
                  <div className="text-2xl font-bold text-emerald-700" data-testid="text-median-price">
                    {formatCurrency(analysis.medianPrice)}
                  </div>
                  <div className="text-sm text-emerald-600">Median Sale Price</div>
                  <div className="text-xs text-slate-500 mt-1 flex items-center">
                    {analysis.priceChangeYoY >= 0 ? (
                      <TrendingUp className="w-3 h-3 text-emerald-500 mr-1" />
                    ) : (
                      <TrendingDown className="w-3 h-3 text-red-500 mr-1" />
                    )}
                    {formatPercentage(analysis.priceChangeYoY)} vs last year
                  </div>
                </Card>
                
                <Card className="p-4 bg-blue-50 border-blue-200">
                  <div className="text-2xl font-bold text-blue-700" data-testid="text-price-per-sqft">
                    {formatCurrency(analysis.pricePerSqFt)}
                  </div>
                  <div className="text-sm text-blue-600">Price per Sq Ft</div>
                </Card>
                
                <Card className="p-4 bg-amber-50 border-amber-200">
                  <div className="text-2xl font-bold text-amber-700" data-testid="text-days-on-market">
                    {analysis.avgDaysOnMarket} days
                  </div>
                  <div className="text-sm text-amber-600">Avg Time on Market</div>
                </Card>
              </div>
            </div>
            
            {/* Price Trend Chart */}
            <div className="lg:col-span-2">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Price Trends (Past 12 Months)</h3>
              <div className="h-64 bg-slate-50 rounded-lg border border-slate-200">
                <canvas ref={chartRef} className="w-full h-full" data-testid="price-trend-chart" />
              </div>
              <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-lg font-semibold text-slate-900" data-testid="text-total-listings">
                    {analysis.totalListings}
                  </div>
                  <div className="text-sm text-slate-500">Properties Listed</div>
                </div>
                <div>
                  <div className="text-lg font-semibold text-slate-900" data-testid="text-average-price">
                    {formatCurrency(analysis.averagePrice)}
                  </div>
                  <div className="text-sm text-slate-500">Average Price</div>
                </div>
                <div>
                  <div className="text-lg font-semibold text-slate-900" data-testid="text-price-change">
                    {formatPercentage(analysis.priceChangeYoY)}
                  </div>
                  <div className="text-sm text-slate-500">Price Change YoY</div>
                </div>
                <div>
                  <div className="text-lg font-semibold text-slate-900">
                    {analysis.totalListings > 0 ? (
                      (analysis.totalListings / 1000 * 100).toFixed(1) + '%'
                    ) : '0%'}
                  </div>
                  <div className="text-sm text-slate-500">Market Share</div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <Activity className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No analysis data available</p>
            <p className="text-sm text-slate-400">Try selecting a different postal code or property type</p>
          </div>
        )}
        
        {/* AI Recommendation */}
        {analysis && analysis.totalListings > 0 && (
          <Card className="mt-8 p-6 bg-gradient-to-r from-primary-50 to-blue-50 border-primary-200">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                  <Activity className="w-5 h-5 text-white" />
                </div>
              </div>
              <div className="ml-4">
                <h4 className="text-lg font-semibold text-slate-900 mb-2">AI Market Insight</h4>
                <p className="text-slate-700 mb-3" data-testid="text-ai-insight">
                  Based on recent sales data and market trends, {selectedPropertyType}s in {selectedPostalCode} are showing{' '}
                  {analysis.priceChangeYoY >= 0 ? 'strong appreciation' : 'price corrections'}. 
                  Properties are selling in an average of {analysis.avgDaysOnMarket} days. 
                  The current median price of {formatCurrency(analysis.medianPrice)} represents{' '}
                  {analysis.priceChangeYoY >= 0 ? 'a growing' : 'a stabilizing'} market.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-white rounded-full text-sm text-slate-600 border border-slate-200">
                    <TrendingUp className="w-3 h-3 text-emerald-500 mr-1 inline" />
                    {analysis.priceChangeYoY >= 0 ? 'Appreciating Market' : 'Market Correction'}
                  </span>
                  <span className="px-3 py-1 bg-white rounded-full text-sm text-slate-600 border border-slate-200">
                    <BarChart3 className="w-3 h-3 text-blue-500 mr-1 inline" />
                    {analysis.avgDaysOnMarket < 30 ? 'Fast Sales Cycle' : 'Standard Sales Cycle'}
                  </span>
                  <span className="px-3 py-1 bg-white rounded-full text-sm text-slate-600 border border-slate-200">
                    <Activity className="w-3 h-3 text-amber-500 mr-1 inline" />
                    Active Market
                  </span>
                </div>
              </div>
            </div>
          </Card>
        )}
      </CardContent>
    </Card>
  );
}
