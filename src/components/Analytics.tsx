import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area } from 'recharts';

interface AnalyticsProps {
  historyA: any[];
  historyB: any[];
}

const Analytics: React.FC<AnalyticsProps> = ({ historyA, historyB }) => {
  const combinedData = historyA.map((item, index) => ({
    turn: item.turn,
    shopA_balance: item.balance,
    shopB_balance: historyB[index]?.balance || 0,
    shopA_sales: item.sales,
    shopB_sales: historyB[index]?.sales || 0,
  }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Profit Over Time</h4>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={combinedData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="turn" hide />
              <YAxis stroke="#9ca3af" fontSize={10} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Legend verticalAlign="top" height={36}/>
              <Line type="monotone" dataKey="shopA_balance" name="Shop A (Gemini)" stroke="#3b82f6" strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="shopB_balance" name="Shop B (Llama)" stroke="#ef4444" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Market Share (Sales)</h4>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={combinedData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="turn" hide />
              <YAxis stroke="#9ca3af" fontSize={10} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Legend verticalAlign="top" height={36}/>
              <Area type="monotone" dataKey="shopA_sales" name="Shop A Sales" stackId="1" stroke="#3b82f6" fill="#93c5fd" />
              <Area type="monotone" dataKey="shopB_sales" name="Shop B Sales" stackId="1" stroke="#ef4444" fill="#fca5a5" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
