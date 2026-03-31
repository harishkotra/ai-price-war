import React, { useEffect, useRef, useState } from 'react';

interface Point {
  x: number;
  y: number;
}

interface Customer {
  id: number;
  pos: Point;
  target: 'A' | 'B';
  speed: number;
  priceSensitivity: number;
  hypeAffinity: number;
  reached: boolean;
}

interface VillageSquareProps {
  shopAPrice: number;
  shopBPrice: number;
  shopAHype: number;
  shopBHype: number;
  onSale: (shop: 'A' | 'B') => void;
  isSimulating: boolean;
}

const VillageSquare: React.FC<VillageSquareProps> = ({
  shopAPrice,
  shopBPrice,
  shopAHype,
  shopBHype,
  onSale,
  isSimulating
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const customersRef = useRef<Customer[]>([]);
  const [plusOnes, setPlusOnes] = useState<{ x: number; y: number; id: number; shop: 'A' | 'B' }[]>([]);
  const nextId = useRef(0);
  const [_, forceUpdate] = useState({});

  const shopA_Pos = { x: 80, y: 100 };
  const shopB_Pos = { x: 520, y: 100 };

  // Decision logic for customers
  const decideTarget = (priceSensitivity: number, hypeAffinity: number): 'A' | 'B' => {
    const utilityA = (priceSensitivity * (1 / shopAPrice)) + (hypeAffinity * shopAHype);
    const utilityB = (priceSensitivity * (1 / shopBPrice)) + (hypeAffinity * shopBHype);
    return utilityA >= utilityB ? 'A' : 'B';
  };

  useEffect(() => {
    if (!isSimulating) return;

    const spawnInterval = setInterval(() => {
      if (customersRef.current.length < 50) {
        const priceSensitivity = Math.random() * 10;
        const hypeAffinity = Math.random() * 2;
        const target = decideTarget(priceSensitivity, hypeAffinity);
        
        customersRef.current.push({
          id: nextId.current++,
          pos: { x: Math.random() * 600, y: 380 },
          target,
          speed: 1 + Math.random() * 1.5,
          priceSensitivity,
          hypeAffinity,
          reached: false
        });
      }
    }, 500);

    return () => clearInterval(spawnInterval);
  }, [isSimulating, shopAPrice, shopBPrice, shopAHype, shopBHype]);

  useEffect(() => {
    let animationFrameId: number;

    const update = () => {
      const reachedThisFrame: ('A' | 'B')[] = [];
      
      customersRef.current = customersRef.current.map(c => {
        const targetPos = c.target === 'A' ? shopA_Pos : shopB_Pos;
        const dx = targetPos.x - c.pos.x;
        const dy = targetPos.y - c.pos.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 10) {
          reachedThisFrame.push(c.target);
          return { ...c, reached: true };
        }

        return {
          ...c,
          pos: {
            x: c.pos.x + (dx / dist) * c.speed,
            y: c.pos.y + (dy / dist) * c.speed
          }
        };
      }).filter(c => !c.reached);

      // Handle side effects outside of state update logic
      reachedThisFrame.forEach(target => {
        onSale(target);
        const targetPos = target === 'A' ? shopA_Pos : shopB_Pos;
        setPlusOnes(p => [...p, { x: targetPos.x, y: targetPos.y - 20, id: Math.random(), shop: target }]);
      });

      setPlusOnes(prev => prev.map(p => ({ ...p, y: p.y - 1 })).filter(p => p.y > 0));
      
      // Trigger re-render for the canvas
      forceUpdate({});

      animationFrameId = requestAnimationFrame(update);
    };

    animationFrameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animationFrameId);
  }, [onSale]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Ground
    ctx.fillStyle = '#f3f4f6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Shops
    // Shop A
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(shopA_Pos.x - 30, shopA_Pos.y - 30, 60, 60);
    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('SHOP A', shopA_Pos.x - 22, shopA_Pos.y + 45);

    // Shop B
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(shopB_Pos.x - 30, shopB_Pos.y - 30, 60, 60);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillText('SHOP B', shopB_Pos.x - 22, shopB_Pos.y + 45);

    // Draw Customers
    customersRef.current.forEach(c => {
      ctx.beginPath();
      ctx.arc(c.pos.x, c.pos.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = c.target === 'A' ? '#60a5fa' : '#f87171';
      ctx.fill();
    });

    // Draw +$1
    plusOnes.forEach(p => {
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('+$1', p.x - 10, p.y);
    });

  }, [plusOnes]);

  return (
    <div className="relative border-2 border-gray-200 rounded-xl overflow-hidden bg-white shadow-inner">
      <canvas
        ref={canvasRef}
        width={600}
        height={400}
        className="w-full h-auto block"
      />
      <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-gray-500 uppercase tracking-widest border border-gray-200">
        Village Square
      </div>
    </div>
  );
};

export default VillageSquare;
