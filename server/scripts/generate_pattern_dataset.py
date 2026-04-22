#!/usr/bin/env python3
"""
Generate synthetic stock data with specific chart patterns.
Each minute represents a different pattern:
1. Ascending Triangle
2. Descending Triangle
3. Symmetrical Triangle
4. Bullish Flag
5. Pennant
6. Double Top
"""

import os
import csv
from datetime import datetime, timedelta
import random

# Chart patterns to cycle through
PATTERNS = [
    'Ascending Triangle',
    'Descending Triangle',
    'Symmetrical Triangle',
    'Bullish Flag',
    'Pennant',
    'Double Top'
]

def generate_ascending_triangle(base_price, start_time):
    """
    Ascending Triangle: Higher highs, same/stable lows, bullish bias
    """
    candles = []
    low = base_price - 2
    
    for i in range(5):
        # Each candle has higher highs
        high = base_price + 1 + (i * 0.8)
        open_price = low + 0.5 + (i * 0.6)
        close_price = open_price + 1.2
        
        candle = {
            'open': round(open_price, 2),
            'high': round(high, 2),
            'low': round(low, 2),
            'close': round(close_price, 2),
            'pattern': 'Ascending Triangle'
        }
        candles.append(candle)
    
    return candles

def generate_descending_triangle(base_price, start_time):
    """
    Descending Triangle: Lower lows, same/stable highs, bearish bias
    """
    candles = []
    high = base_price + 2
    
    for i in range(5):
        # Each candle has lower lows
        low = base_price - 1 - (i * 0.8)
        open_price = high - 0.5 - (i * 0.6)
        close_price = open_price - 1.2
        
        candle = {
            'open': round(open_price, 2),
            'high': round(high, 2),
            'low': round(low, 2),
            'close': round(close_price, 2),
            'pattern': 'Descending Triangle'
        }
        candles.append(candle)
    
    return candles

def generate_symmetrical_triangle(base_price, start_time):
    """
    Symmetrical Triangle: Converging highs and lows
    """
    candles = []
    
    for i in range(5):
        # Converging price range
        high = base_price + 2.5 - (i * 0.5)
        low = base_price - 2.5 + (i * 0.5)
        open_price = (high + low) / 2 + random.uniform(-0.3, 0.3)
        close_price = (high + low) / 2 + random.uniform(-0.3, 0.3)
        
        candle = {
            'open': round(open_price, 2),
            'high': round(high, 2),
            'low': round(low, 2),
            'close': round(close_price, 2),
            'pattern': 'Symmetrical Triangle'
        }
        candles.append(candle)
    
    return candles

def generate_bullish_flag(base_price, start_time):
    """
    Bullish Flag: Sharp uptrend, consolidation, then breakout
    """
    candles = []
    
    # Flagpole (strong uptrend)
    for i in range(2):
        open_price = base_price + (i * 2)
        close_price = open_price + 2.5
        
        candle = {
            'open': round(open_price, 2),
            'high': round(close_price + 0.5, 2),
            'low': round(open_price - 0.3, 2),
            'close': round(close_price, 2),
            'pattern': 'Bullish Flag'
        }
        candles.append(candle)
    
    # Flag (consolidation with slight downtrend)
    for i in range(3):
        open_price = base_price + 4.5 - (i * 0.7)
        close_price = open_price - 0.5
        
        candle = {
            'open': round(open_price, 2),
            'high': round(open_price + 0.3, 2),
            'low': round(close_price - 0.3, 2),
            'close': round(close_price, 2),
            'pattern': 'Bullish Flag'
        }
        candles.append(candle)
    
    return candles[:5]

def generate_pennant(base_price, start_time):
    """
    Pennant: Initial move followed by symmetric triangle consolidation
    """
    candles = []
    
    # Initial move
    candle = {
        'open': round(base_price, 2),
        'high': round(base_price + 3, 2),
        'low': round(base_price - 0.5, 2),
        'close': round(base_price + 2.5, 2),
        'pattern': 'Pennant'
    }
    candles.append(candle)
    
    # Consolidation (pennant shape)
    for i in range(4):
        high = base_price + 2.5 - (i * 0.5)
        low = base_price + 1.5 + (i * 0.3)
        open_price = (high + low) / 2 + random.uniform(-0.2, 0.2)
        close_price = (high + low) / 2 + random.uniform(-0.2, 0.2)
        
        candle = {
            'open': round(open_price, 2),
            'high': round(high, 2),
            'low': round(low, 2),
            'close': round(close_price, 2),
            'pattern': 'Pennant'
        }
        candles.append(candle)
    
    return candles[:5]

def generate_double_top(base_price, start_time):
    """
    Double Top: Two peaks at similar levels with valley between
    """
    candles = []
    peak = base_price + 3
    
    # First peak
    candles.append({
        'open': round(base_price, 2),
        'high': round(peak, 2),
        'low': round(base_price - 0.5, 2),
        'close': round(peak - 0.5, 2),
        'pattern': 'Double Top'
    })
    
    # Valley
    candles.append({
        'open': round(peak - 0.5, 2),
        'high': round(peak - 0.5, 2),
        'low': round(base_price + 1, 2),
        'close': round(base_price + 1.5, 2),
        'pattern': 'Double Top'
    })
    
    # Second peak
    candles.append({
        'open': round(base_price + 1.5, 2),
        'high': round(peak, 2),
        'low': round(base_price + 0.8, 2),
        'close': round(peak - 0.7, 2),
        'pattern': 'Double Top'
    })
    
    # Breakdown
    for i in range(2):
        open_price = peak - 0.7 - (i * 1.2)
        close_price = open_price - 1
        
        candle = {
            'open': round(open_price, 2),
            'high': round(open_price + 0.3, 2),
            'low': round(close_price, 2),
            'close': round(close_price, 2),
            'pattern': 'Double Top'
        }
        candles.append(candle)
    
    return candles[:5]

def generate_stock_data(symbol, stock_name, sector, days=10):
    """
    Generate complete dataset with all patterns repeating
    """
    data = []
    base_price = 100 + random.uniform(50, 150)
    start_datetime = datetime(2026, 3, 1, 9, 30, 0)
    
    pattern_generators = [
        generate_ascending_triangle,
        generate_descending_triangle,
        generate_symmetrical_triangle,
        generate_bullish_flag,
        generate_pennant,
        generate_double_top
    ]
    
    current_time = start_datetime
    pattern_index = 0
    
    # Generate data for specified number of days
    for _ in range(days):
        for hour in range(6, 16):  # 6 AM to 4 PM (trading hours)
            for minute in range(0, 60, 5):  # Every 5 minutes
                current_time = current_time.replace(hour=hour, minute=minute)
                
                # Get pattern generator and generate candles
                generator = pattern_generators[pattern_index % len(pattern_generators)]
                candles = generator(base_price, current_time)
                
                for candle in candles:
                    timestamp = current_time.isoformat() + '+00:00'
                    date_str = current_time.strftime('%Y-%m-%d %H:%M:%S.%f')[:-3] + '+00:00'
                    
                    row = {
                        'symbol': symbol,
                        'name': stock_name,
                        'sector': sector,
                        'open': candle['open'],
                        'high': candle['high'],
                        'low': candle['low'],
                        'close': candle['close'],
                        'volume': random.randint(1000000, 5000000),
                        'timestamp': timestamp,
                        'date': date_str,
                        'revenue_growth': 11.0,
                        'profit_margin': 25.0,
                        'pe_ratio': 29.0,
                        'debt_equity': 1.6,
                        'eps': 6.2,
                        'sentiment_score': 1 if candle['close'] > candle['open'] else 0,
                        'pattern': candle['pattern']
                    }
                    data.append(row)
                    
                    # Update base price for next pattern
                    base_price = candle['close']
                    current_time += timedelta(minutes=1)
                
                pattern_index += 1
        
        current_time += timedelta(days=1)
    
    return data

def save_stock_file(symbol, stock_name, sector, data, output_dir):
    """
    Save stock data to CSV file
    """
    filepath = os.path.join(output_dir, f'{symbol}.csv')
    
    fieldnames = [
        'symbol', 'name', 'sector', 'open', 'high', 'low', 'close',
        'volume', 'timestamp', 'date', 'revenue_growth', 'profit_margin',
        'pe_ratio', 'debt_equity', 'eps', 'sentiment_score', 'pattern'
    ]
    
    with open(filepath, 'w', newline='') as csvfile:
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(data)
    
    print(f"✓ Generated {symbol}: {len(data)} candles - {filepath}")

def main():
    """
    Generate pattern-based datasets for all stocks
    """
    stocks = [
        ('AAPL', 'Apple Inc.', 'Technology'),
        ('GOOGL', 'Alphabet Inc.', 'Technology'),
        ('MSFT', 'Microsoft Corp.', 'Technology'),
        ('AMZN', 'Amazon.com Inc.', 'Consumer Cyclical'),
        ('TSLA', 'Tesla Inc.', 'Consumer Cyclical'),
        ('NVDA', 'NVIDIA Corp.', 'Technology'),
        ('META', 'Meta Platforms', 'Technology'),
        ('NFLX', 'Netflix Inc.', 'Communication Services'),
        ('AMD', 'Advanced Micro Devices', 'Technology'),
        ('INTC', 'Intel Corp.', 'Technology'),
        ('JPM', 'JPMorgan Chase', 'Financial Services'),
        ('V', 'Visa Inc.', 'Financial Services'),
        ('PG', 'Procter & Gamble', 'Consumer Defensive'),
        ('KO', 'Coca-Cola Co.', 'Consumer Defensive'),
        ('XOM', 'Exxon Mobil', 'Energy'),
        ('CVX', 'Chevron Corp.', 'Energy'),
        ('PFE', 'Pfizer Inc.', 'Healthcare'),
        ('JNJ', 'Johnson & Johnson', 'Healthcare'),
        ('BA', 'Boeing Co.', 'Industrials'),
        ('CAT', 'Caterpillar Inc.', 'Industrials'),
    ]
    
    output_dir = os.path.join(os.path.dirname(__file__), '..', 'data', 'stocks')
    os.makedirs(output_dir, exist_ok=True)
    
    print("=" * 70)
    print("Generating Pattern-Based Stock Datasets")
    print("=" * 70)
    print("\nPatterns (repeating cycle):")
    for i, pattern in enumerate(PATTERNS, 1):
        print(f"  {i}. {pattern}")
    print()
    
    for symbol, stock_name, sector in stocks:
        data = generate_stock_data(symbol, stock_name, sector, days=3)
        save_stock_file(symbol, stock_name, sector, data, output_dir)
    
    print("\n" + "=" * 70)
    print("✓ All datasets generated successfully!")
    print("=" * 70)

if __name__ == '__main__':
    main()
