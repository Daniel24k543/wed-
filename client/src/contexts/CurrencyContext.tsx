import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface CurrencyContextType {
  coins: number;
  gems: number;
  xp: number;
  level: number;
  isPremium: boolean;
  premiumTier: 'free' | 'basic' | 'premium' | 'plus';
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  addGems: (amount: number) => void;
  spendGems: (amount: number) => boolean;
  addXP: (amount: number) => void;
  upgradePremium: (tier: 'basic' | 'premium' | 'plus') => void;
  resetDaily: () => void;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [coins, setCoins] = useState(() => {
    const saved = localStorage.getItem('duolove_coins');
    return saved ? parseInt(saved) : 100;
  });
  
  const [gems, setGems] = useState(() => {
    const saved = localStorage.getItem('duolove_gems');
    return saved ? parseInt(saved) : 10;
  });
  
  const [xp, setXP] = useState(() => {
    const saved = localStorage.getItem('duolove_xp');
    return saved ? parseInt(saved) : 0;
  });
  
  const [level, setLevel] = useState(() => {
    const saved = localStorage.getItem('duolove_level');
    return saved ? parseInt(saved) : 1;
  });
  
  const [premiumTier, setPremiumTier] = useState<'free' | 'basic' | 'premium' | 'plus'>(() => {
    const saved = localStorage.getItem('duolove_premium');
    return (saved as any) || 'free';
  });

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('duolove_coins', coins.toString());
  }, [coins]);

  useEffect(() => {
    localStorage.setItem('duolove_gems', gems.toString());
  }, [gems]);

  useEffect(() => {
    localStorage.setItem('duolove_xp', xp.toString());
  }, [xp]);

  useEffect(() => {
    localStorage.setItem('duolove_level', level.toString());
  }, [level]);

  useEffect(() => {
    localStorage.setItem('duolove_premium', premiumTier);
  }, [premiumTier]);

  // Level up system
  useEffect(() => {
    const xpNeeded = level * 100;
    if (xp >= xpNeeded) {
      setLevel(level + 1);
      setXP(xp - xpNeeded);
      // Level up reward
      setCoins(coins + 50);
      setGems(gems + 2);
    }
  }, [xp]);

  const addCoins = (amount: number) => {
    setCoins(coins + amount);
  };

  const spendCoins = (amount: number): boolean => {
    if (coins >= amount) {
      setCoins(coins - amount);
      return true;
    }
    return false;
  };

  const addGems = (amount: number) => {
    setGems(gems + amount);
  };

  const spendGems = (amount: number): boolean => {
    if (gems >= amount) {
      setGems(gems - amount);
      return true;
    }
    return false;
  };

  const addXP = (amount: number) => {
    setXP(xp + amount);
  };

  const upgradePremium = (tier: 'basic' | 'premium' | 'plus') => {
    setPremiumTier(tier);
  };

  const resetDaily = () => {
    const lastReset = localStorage.getItem('duolove_last_reset');
    const today = new Date().toDateString();
    
    if (lastReset !== today) {
      localStorage.setItem('duolove_last_reset', today);
      // Daily rewards
      addCoins(50);
      addGems(1);
      addXP(20);
    }
  };

  return (
    <CurrencyContext.Provider
      value={{
        coins,
        gems,
        xp,
        level,
        isPremium: premiumTier !== 'free',
        premiumTier,
        addCoins,
        spendCoins,
        addGems,
        spendGems,
        addXP,
        upgradePremium,
        resetDaily,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within CurrencyProvider');
  }
  return context;
}
