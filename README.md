# Trading Portfolio Dashboard

A comprehensive agentic workflow that updates your portfolio from Zerodha Kite API and uses TradingAgents (powered by DeepSeek) for stock analysis.

## Features
- **Kite Integration**: Fetch real-time holdings and positions.
- **Agentic Analysis**: DeepSeek-powered multi-agent analysis for any stock in your portfolio.
- **Modern UI**: Built with Next.js, Tailwind CSS, and Shadcn UI.

## Project Structure
- `tradingagents/`: Core multi-agent framework.
- `backend/`: FastAPI server for Kite and Analysis logic.
- `frontend/`: Next.js web application.

## Setup

### 1. Prerequisites
- Python 3.10+
- Node.js 18+
- Zerodha Kite Connect API credentials.
- DeepSeek API key.

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
# Set your environment variables in .env (see .env.template in root)
python main.py
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Usage
1. Open `http://localhost:3000`.
2. Click "Login with Kite".
3. Once authorized, you will see your portfolio.
4. Click "Analyze" on any stock to trigger the agentic workflow.
