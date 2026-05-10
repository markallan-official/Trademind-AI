import MetaTrader5 as mt5
from datetime import datetime, timedelta
import logging

class MT5Service:
    def __init__(self):
        self.connected = False

    def connect(self):
        if not mt5.initialize():
            logging.error(f"MT5 initialization failed, error code: {mt5.last_error()}")
            return False
        self.connected = True
        return True

    def get_account_info(self):
        if not self.connected: self.connect()
        return mt5.account_info()._asdict()

    def fetch_trades(self, days=30):
        if not self.connected: self.connect()
        
        from_date = datetime.now() - timedelta(days=days)
        to_date = datetime.now()
        
        # Get history
        history = mt5.history_deals_get(from_date, to_date)
        if history is None:
            logging.error(f"No history found, error: {mt5.last_error()}")
            return []
            
        normalized_trades = []
        for deal in history:
            # We filter for actual entry/exit deals (not deposits)
            if deal.entry == mt5.DEAL_ENTRY_OUT:
                normalized_trades.append({
                    "ticket": str(deal.ticket),
                    "symbol": deal.symbol,
                    "type": "Buy" if deal.type == mt5.DEAL_TYPE_BUY else "Sell",
                    "volume": deal.volume,
                    "openPrice": deal.price, # This is the price at deal execution
                    "closePrice": deal.price, 
                    "profit": deal.profit,
                    "commission": deal.commission,
                    "swap": deal.storage,
                    "closeTime": datetime.fromtimestamp(deal.time).isoformat(),
                    "magic": deal.magic
                })
        return normalized_trades

    def shutdown(self):
        mt5.shutdown()
