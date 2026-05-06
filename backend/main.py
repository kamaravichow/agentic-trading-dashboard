import os
import logging
from typing import List, Optional
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from kiteconnect import KiteConnect
from dotenv import load_dotenv
import pandas as pd
from datetime import datetime

# Import TradingAgents components
from tradingagents.graph.trading_graph import TradingAgentsGraph
from tradingagents.default_config import DEFAULT_CONFIG

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

load_dotenv()

app = FastAPI(title="Trading Portfolio Dashboard API")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Kite configuration
KITE_API_KEY = os.getenv("KITE_API_KEY")
KITE_API_SECRET = os.getenv("KITE_API_SECRET")
DEEPSEEK_API_KEY = os.getenv("DEEPSEEK_API_KEY")

kite = None
if KITE_API_KEY:
    kite = KiteConnect(api_key=KITE_API_KEY)

class LoginRequest(BaseModel):
    request_token: str

class AnalysisRequest(BaseModel):
    symbol: str
    date: Optional[str] = None

@app.get("/auth/url")
def get_login_url():
    if not kite:
        raise HTTPException(status_code=500, detail="Kite API Key not configured")
    return {"url": kite.login_url()}

@app.post("/auth/login")
def login(req: LoginRequest):
    global kite
    try:
        data = kite.generate_session(req.request_token, api_secret=KITE_API_SECRET)
        kite.set_access_token(data["access_token"])
        return {"status": "success", "user_name": data["user_name"]}
    except Exception as e:
        logger.error(f"Kite login failed: {e}")
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/portfolio/holdings")
def get_holdings():
    if not kite or not kite.access_token:
        raise HTTPException(status_code=401, detail="Not logged in to Kite")
    try:
        return kite.holdings()
    except Exception as e:
        logger.error(f"Failed to fetch holdings: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/portfolio/positions")
def get_positions():
    if not kite or not kite.access_token:
        raise HTTPException(status_code=401, detail="Not logged in to Kite")
    try:
        return kite.positions()
    except Exception as e:
        logger.error(f"Failed to fetch positions: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze")
async def analyze_stock(req: AnalysisRequest):
    if not DEEPSEEK_API_KEY:
        raise HTTPException(status_code=500, detail="DEEPSEEK_API_KEY not configured")
    
    analysis_date = req.date or datetime.now().strftime("%Y-%m-%d")
    
    # Configure TradingAgents to use DeepSeek
    config = DEFAULT_CONFIG.copy()
    config["llm_provider"] = "deepseek"
    config["deep_think_llm"] = "deepseek-reasoner"
    config["quick_think_llm"] = "deepseek-chat"
    
    try:
        ta = TradingAgentsGraph(debug=True, config=config)
        # Note: propagate returns (state, decision)
        _, decision = ta.propagate(req.symbol, analysis_date)
        return {"symbol": req.symbol, "date": analysis_date, "analysis": decision}
    except Exception as e:
        logger.error(f"Analysis failed for {req.symbol}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
