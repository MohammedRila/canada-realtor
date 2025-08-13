import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calculator } from 'lucide-react';

export default function SavingsCalculator() {
  const [homePrice, setHomePrice] = useState(800000);
  
  // Calculate commission savings (typical 5% total commission split between buyer/seller agents)
  const commissionRate = 0.05;
  const totalCommission = homePrice * commissionRate;
  const savings = totalCommission;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card className="bg-white/10 backdrop-blur-sm border-white/20">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold text-white flex items-center">
          <Calculator className="w-5 h-5 mr-2" />
          Quick Savings Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="home-price" className="text-blue-100 text-sm">
            Home price ($)
          </Label>
          <Input
            id="home-price"
            type="number"
            value={homePrice}
            onChange={(e) => setHomePrice(Number(e.target.value) || 0)}
            className="bg-white/20 backdrop-blur-sm border-white/30 text-white placeholder-blue-100 focus:ring-emerald-400 focus:border-emerald-400"
            placeholder="800000"
            data-testid="input-home-price"
          />
        </div>
        
        <div className="text-center">
          <div 
            className="text-2xl font-bold text-emerald-400" 
            data-testid="text-calculated-savings"
          >
            {formatCurrency(savings)}
          </div>
          <div className="text-sm text-blue-100">
            Estimated Commission Savings
          </div>
          <div className="text-xs text-blue-200 mt-2">
            Based on typical 5% total commission rate
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
