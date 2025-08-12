const TEST_PRICE_ID = 'price_1RODzOAG1wrH5Slunl1yPUHE'; 
const LIVE_PRICE_ID = 'price_1RNrl7AG1wrH5SluuUBiCEcB';

const STRIPE_MODE = process.env.EXPO_PUBLIC_STRIPE_MODE;

console.log("🧪 Stripe Mode:", STRIPE_MODE); // should print 'test'

export const STRIPE_PRODUCTS = {
  MONTHLY_PREMIUM: {
    priceId: STRIPE_MODE === 'test' ? TEST_PRICE_ID : LIVE_PRICE_ID,
    name: 'Monthly Premium Subscription',
    description: 'BritePass Monthly Premium Subscription',
    price: 4.99,
    currency: 'EUR',
    mode: 'subscription' as const,
  },
} as const;