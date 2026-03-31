import React from 'react';
import { TrendingUp, DollarSign, MessageSquare, Brain, Star } from 'lucide-react';
import { cn } from '../lib/utils';

interface MerchantCardProps {
  name: string;
  color: 'blue' | 'red';
  price: number;
  slogan: string;
  reasoning: string;
  balance: number;
  reputation: number;
  sales: number;
}

const MerchantCard: React.FC<MerchantCardProps> = ({
  name,
  color,
  price,
  slogan,
  reasoning,
  balance,
  reputation,
  sales
}) => {
  const isBlue = color === 'blue';

  return (
    <div className={cn(
      "p-6 rounded-2xl border-2 transition-all duration-300",
      isBlue ? "border-blue-100 bg-blue-50/30" : "border-red-100 bg-red-50/30"
    )}>
      <div className="flex items-center justify-between mb-6">
        <h3 className={cn(
          "text-xl font-bold tracking-tight",
          isBlue ? "text-blue-700" : "text-red-700"
        )}>{name}</h3>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-0.5 mb-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star 
                key={star} 
                size={12} 
                className={cn(
                  "transition-colors duration-300",
                  reputation >= star * 20 
                    ? (reputation > 70 ? "text-green-500 fill-green-500" : reputation > 40 ? "text-amber-500 fill-amber-500" : "text-red-500 fill-red-500")
                    : "text-gray-200 fill-gray-100"
                )} 
              />
            ))}
          </div>
          <div className={cn(
            "px-3 py-1 rounded-full text-xs font-bold uppercase",
            isBlue ? "bg-blue-100 text-blue-700" : "bg-red-100 text-red-700"
          )}>
            Reputation: {reputation.toFixed(0)}%
          </div>
          <div className="w-24 h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className={cn(
                "h-full transition-all duration-500",
                reputation > 70 ? "bg-green-500" : reputation > 40 ? "bg-amber-500" : "bg-red-500"
              )}
              style={{ width: `${reputation}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 text-gray-400 mb-1">
            <DollarSign size={14} />
            <span className="text-[10px] font-bold uppercase tracking-wider">Price</span>
          </div>
          <div className="text-2xl font-mono font-bold text-gray-800">${price.toFixed(2)}</div>
        </div>
        <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 text-gray-400 mb-1">
            <TrendingUp size={14} />
            <span className="text-[10px] font-bold uppercase tracking-wider">Balance</span>
          </div>
          <div className="text-2xl font-mono font-bold text-gray-800">${balance.toFixed(2)}</div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="bg-white/60 p-4 rounded-xl border border-gray-100">
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <MessageSquare size={14} />
            <span className="text-[10px] font-bold uppercase tracking-wider">Current Slogan</span>
          </div>
          <p className="italic text-gray-700 font-serif leading-relaxed">"{slogan}"</p>
        </div>

        <div className="bg-white/60 p-4 rounded-xl border border-gray-100">
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <Brain size={14} />
            <span className="text-[10px] font-bold uppercase tracking-wider">Inner Monologue</span>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">{reasoning}</p>
        </div>
      </div>
    </div>
  );
};

export default MerchantCard;
