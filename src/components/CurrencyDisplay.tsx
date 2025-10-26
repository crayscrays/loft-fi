import { Coins } from 'lucide-react';
import { Card } from './ui/card';

interface CurrencyDisplayProps {
  amount: number;
}

export function CurrencyDisplay({ amount }: CurrencyDisplayProps) {
  return (
    <Card className="inline-flex items-center gap-2 px-4 py-2 bg-card/90 backdrop-blur">
      <Coins className="w-6 h-6 text-currency-gold" />
      <span className="text-2xl font-bold text-foreground">{amount}</span>
    </Card>
  );
}
