import { useEffect, useState } from 'react';
import { formatCurrency } from '../../utils/formatters';

const CONFETTI_COLORS = ['#7C6AE6', '#F472B6', '#34D399', '#FBBF24', '#9B84F1'];

const SoldAnimation = ({ result, onDone }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onDone?.();
    }, 2600);
    return () => clearTimeout(timer);
  }, [onDone]);

  if (!visible || !result) return null;

  const isSold = result.outcome === 'Sold';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-sm">
      {isSold &&
        Array.from({ length: 40 }).map((_, i) => (
          <span
            key={i}
            className="absolute top-0 h-2 w-2 animate-confettiFall rounded-sm"
            style={{
              left: `${Math.random() * 100}%`,
              backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
              animationDelay: `${Math.random() * 0.6}s`,
            }}
          />
        ))}

      <div className="relative z-10 animate-fadeUp rounded-2xl bg-surface px-10 py-8 text-center shadow-soft">
        <p className={`font-display text-3xl font-extrabold ${isSold ? 'text-mint-500' : 'text-ink-soft'}`}>
          {isSold ? 'SOLD!' : 'UNSOLD'}
        </p>
        {isSold && (
          <p className="mt-2 font-mono text-lg font-semibold text-ink">{formatCurrency(result.price)}</p>
        )}
      </div>
    </div>
  );
};

export default SoldAnimation;
