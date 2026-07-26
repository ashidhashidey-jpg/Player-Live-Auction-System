import { useState } from 'react';
import Button from '../common/Button';
import { formatNumber } from '../../utils/formatters';
import { Gavel, CheckCircle2 } from 'lucide-react';

const QUICK_INCREMENTS = [1000, 5000, 10000, 25000];

const BidPanel = ({ minimumBid, selectedTeam, onPlaceBid, onSell, placing, selling, disabled }) => {
  const [amount, setAmount] = useState(minimumBid);

  const setToMinimum = () => setAmount(minimumBid);
  const addIncrement = (inc) => setAmount((prev) => Math.max(prev, minimumBid) + inc);

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-ink">Place a bid</p>
        <button onClick={setToMinimum} className="text-xs font-medium text-primary-600 hover:underline">
          Reset to minimum
        </button>
      </div>

      <div>
        <label className="label">Bid amount (₹)</label>
        <input
          type="number"
          min={minimumBid}
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="input font-mono"
        />
        <p className="mt-1.5 text-xs text-ink-faint">Minimum bid: ₹{formatNumber(minimumBid)}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {QUICK_INCREMENTS.map((inc) => (
          <button
            key={inc}
            onClick={() => addIncrement(inc)}
            className="rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100"
          >
            +{formatNumber(inc)}
          </button>
        ))}
      </div>

      <Button
        variant="primary"
        icon={Gavel}
        className="w-full"
        disabled={disabled || !selectedTeam || amount < minimumBid}
        loading={placing}
        onClick={() => onPlaceBid(amount)}
      >
        {selectedTeam ? `Bid for ${selectedTeam.name}` : 'Select a team first'}
      </Button>

      <Button variant="secondary" icon={CheckCircle2} className="w-full" loading={selling} disabled={disabled} onClick={onSell}>
        Sell / Mark Unsold
      </Button>
    </div>
  );
};

export default BidPanel;
