# TradeMind MT5 Bridge 🌉

This Python application connects your local MetaTrader 5 terminal to the TradeMind AI cloud platform.

## Prerequisites
1. **Windows OS** (Requirement of the MT5 library).
2. **MetaTrader 5 Terminal** installed and logged in.
3. **Python 3.8+** installed.
4. **Firebase Service Account**:
   - Go to Firebase Console > Project Settings > Service Accounts.
   - Click "Generate new private key".
   - Save the `.json` file.

## Setup Instructions

1. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

2. **Configure Environment**:
   Create a `.env` file in this directory:
   ```env
   FIREBASE_SERVICE_ACCOUNT_PATH=path/to/your/service-account.json
   ```

3. **Run the Bridge**:
   ```bash
   python main.py
   ```

## Integration Features
- **Auto-Sync**: Polling engine fetches history every N minutes.
- **Deduplication**: Uses MT5 Ticket numbers as unique document IDs in Firestore.
- **Normalization**: Converts raw MT5 data into standard `MT5Trade` types for TradeMind AI.
- **API Access**: Use the `/status` endpoint to verify connectivity from your Flutter app.

## Security Note
This bridge only requires **read-only** permission for your history. It does not execute trades.
