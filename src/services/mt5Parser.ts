import Papa from 'papaparse';
import { MT5Trade } from '../types';

export interface ParseResult {
  trades: MT5Trade[];
  summary: {
    totalProfit: number;
    winRate: number;
    tradeCount: number;
    avgHoldingTime: number;
  };
}

export const parseMT5CSV = (csvString: string): MT5Trade[] => {
  const results = Papa.parse(csvString, {
    header: true,
    skipEmptyLines: true,
  });

  const rawData: any[] = results.data;
  const trades: MT5Trade[] = [];

  // MT5 CSV Header mapping can vary, but standard exports usually have:
  // Ticket, Symbol, Type, Volume, Open Time, Open Price, Close Time, Close Price, Profit, etc.
  rawData.forEach(row => {
    // Only process rows that look like closed trades
    if (row.Ticket && row.Symbol && row.Profit !== undefined) {
      const openDate = new Date(row['Open Time'] || row.Time);
      const closeDate = new Date(row['Close Time'] || row.Time);
      
      trades.push({
        ticket: row.Ticket,
        symbol: row.Symbol,
        type: row.Type === 'buy' || row.Type.includes('buy') ? 'Buy' : 'Sell',
        volume: parseFloat(row.Volume || '0'),
        openPrice: parseFloat(row['Open Price'] || '0'),
        closePrice: parseFloat(row['Close Price'] || '0'),
        sl: parseFloat(row.S_L || '0'),
        tp: parseFloat(row.T_P || '0'),
        openTime: openDate,
        closeTime: closeDate,
        durationSeconds: Math.floor((closeDate.getTime() - openDate.getTime()) / 1000),
        profit: parseFloat(row.Profit || '0'),
        commission: parseFloat(row.Commission || '0'),
        swap: parseFloat(row.Swap || '0'),
        netProfit: parseFloat(row.Profit || '0') + parseFloat(row.Commission || '0') + parseFloat(row.Swap || '0')
      });
    }
  });

  return trades;
};

export const parseMT5HTML = (htmlString: string): MT5Trade[] => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, 'text/html');
  const trades: MT5Trade[] = [];
  
  // MT5 HTML reports usually use tables
  const rows = doc.querySelectorAll('tr');
  
  rows.forEach(row => {
    const cells = row.querySelectorAll('td');
    if (cells.length >= 10) {
      const type = cells[2]?.textContent?.toLowerCase() || '';
      if (type.includes('buy') || type.includes('sell')) {
        const openTime = new Date(cells[0]?.textContent || '');
        const closeTime = new Date(cells[cells.length - 2]?.textContent || ''); // Usually near the end
        
        if (!isNaN(openTime.getTime())) {
          trades.push({
            ticket: cells[1]?.textContent || '',
            symbol: cells[3]?.textContent || '',
            type: type.includes('buy') ? 'Buy' : 'Sell',
            volume: parseFloat(cells[4]?.textContent || '0'),
            openPrice: parseFloat(cells[5]?.textContent || '0'),
            closePrice: parseFloat(cells[cells.length - 4]?.textContent || '0'),
            openTime,
            closeTime,
            durationSeconds: Math.floor((closeTime.getTime() - openTime.getTime()) / 1000),
            profit: parseFloat(cells[cells.length - 1]?.textContent || '0'),
            commission: 0, // Hard to parse from some HTML variants, set to 0
            swap: 0,
            netProfit: parseFloat(cells[cells.length - 1]?.textContent || '0')
          });
        }
      }
    }
  });

  return trades;
};

export const calculateImportMetrics = (trades: MT5Trade[]) => {
  if (trades.length === 0) return null;

  const totalProfit = trades.reduce((sum, t) => sum + t.netProfit, 0);
  const wins = trades.filter(t => t.netProfit > 0).length;
  const totalDuration = trades.reduce((sum, t) => sum + Math.max(0, t.durationSeconds), 0);

  // Behavioral indicators
  const overtradingInd = trades.length > 10; // Simple trigger for now
  const avgRisk = 0; // Requires account balance context, will be addressed later

  return {
    totalProfit,
    winRate: (wins / trades.length) * 100,
    tradeCount: trades.length,
    avgHoldingTime: totalDuration / trades.length,
    overtradingDetected: overtradingInd
  };
};
