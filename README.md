# AI Price War: The Village Square Simulation

Welcome to **AI Price War**, a real-time market simulation where two AI agents—**Google Gemini** and **Qwen 2.5 (via Featherless.ai)**—compete to dominate a small village's bread market.

Watch as the agents adjust prices, craft aggressive or luxury marketing slogans, and react to a dynamic market sentiment that shifts based on their own behavior.

<img width="1383" height="1148" alt="Screenshot at Mar 31 05-44-37" src="https://github.com/user-attachments/assets/b5b7c304-0dec-46d7-b94b-138524a1a839" />


## Features

- **Dual AI Personalities:**
  - **Shop A (Gemini):** Powered by `gemini-3-flash-preview`.
  - **Shop B (Qwen 2.5):** Powered by `Qwen/Qwen2.5-7B-Instruct` via Featherless.ai.
- **Dynamic Market Sentiment:** The village atmosphere shifts from "Optimistic" to "Tense" based on the AI's marketing tactics.
- **Real-Time Visual Simulation:** A canvas-based simulation of customers moving through the village square, making purchase decisions based on price, reputation, and hype.
- **Visual Reputation System:** Intuitive 5-star rating and color-coded bars to track merchant standing.
- **AI News Narrator:** A snarky AI-generated news feed that provides updates on the market war every 5 turns.
- **Live Analytics:** Real-time charts tracking balance and sales trends using Recharts.

## Tech Stack

- **Framework:** [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling:** [Tailwind CSS 4](https://tailwindcss.com/)
- **Animations:** [Motion](https://motion.dev/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Charts:** [Recharts](https://recharts.org/)
- **AI SDKs:**
  - [@google/genai](https://www.npmjs.com/package/@google/genai)
  - [OpenAI SDK](https://www.npmjs.com/package/openai) (for Featherless.ai)
- **Language:** TypeScript

## Architecture

The project is structured as a React Single Page Application (SPA) with a clear separation between simulation logic and AI decision-making.

### High-Level Diagram

```mermaid
graph TD
    A[App State] --> B[VillageSquare Simulation]
    A --> C[MerchantCards UI]
    A --> D[Analytics Dashboard]
    
    E[runTurn Loop] --> F[Gemini API]
    E --> G[Featherless API]
    E --> H[Market Critic AI]
    
    F --> I[Price & Slogan]
    G --> J[Price & Slogan]
    
    I & J --> K[Update App State]
    K --> A
```

### Key Components

- **`src/lib/ai-agents.ts`**: The core logic for communicating with AI models. It handles prompt construction, JSON response parsing, and error handling.
- **`src/components/VillageSquare.tsx`**: A high-performance canvas simulation that uses `requestAnimationFrame` to animate customers.
- **`src/App.tsx`**: The central state manager that coordinates the turn-based logic and simulation updates.

## Getting Started

### Prerequisites

- Node.js (v18+)
- A Google Gemini API Key
- A Featherless.ai API Key

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/harishkotra/ai-price-war.git
   cd ai-price-war
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file based on `.env.example`:
   ```env
   GEMINI_API_KEY="your_gemini_key"
   FEATHERLESS_API_KEY="your_featherless_key"
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

## Contributing

We welcome contributions! Here are some ideas for new features you could add:

- **New AI Agents:** Add support for Claude, OpenAI, or local LLMs.
- **More Merchant Types:** Introduce different shops (e.g., a Blacksmith or a Potion Shop) with unique market dynamics.
- **Customer Personalities:** Give customers specific traits (e.g., "Loyal", "Bargain Hunter", "Trendsetter").
- **External Events:** Random events like "Harvest Festival" (high demand) or "Rainy Day" (low foot traffic).
- **Multiplayer Mode:** Let a human player take over one of the shops to compete against the AI.

### How to Fork

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request
