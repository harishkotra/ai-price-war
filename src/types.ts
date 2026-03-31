export interface MarketState {
  competitor_price: number;
  market_sentiment: string;
  your_balance: number;
  previous_sales: number;
  your_reputation: number;
}

export interface AgentMove {
  price: number;
  ad_slogan: string;
  strategy_reasoning: string;
}

export interface SimulationState {
  turn: number;
  shopA: {
    balance: number;
    price: number;
    slogan: string;
    reasoning: string;
    reputation: number;
    sales: number;
    history: { turn: number; balance: number; sales: number }[];
    hypeScore: number;
  };
  shopB: {
    balance: number;
    price: number;
    slogan: string;
    reasoning: string;
    reputation: number;
    sales: number;
    history: { turn: number; balance: number; sales: number }[];
    hypeScore: number;
  };
  marketSentiment: string;
  newsUpdate: string;
}

export const INITIAL_STATE: SimulationState = {
  turn: 0,
  shopA: {
    balance: 100,
    price: 2.0,
    slogan: "Fresh bread for everyone!",
    reasoning: "Starting with a fair price to build a customer base.",
    reputation: 100,
    sales: 0,
    history: [{ turn: 0, balance: 100, sales: 0 }],
    hypeScore: 5,
  },
  shopB: {
    balance: 100,
    price: 2.0,
    slogan: "The finest grains in the land.",
    reasoning: "Focusing on quality to attract premium customers.",
    reputation: 100,
    sales: 0,
    history: [{ turn: 0, balance: 100, sales: 0 }],
    hypeScore: 5,
  },
  marketSentiment: "The village is waking up. A new day of trade begins.",
  newsUpdate: "Welcome to the Village Square! Two new merchants have set up shop. Who will dominate the market?",
};
