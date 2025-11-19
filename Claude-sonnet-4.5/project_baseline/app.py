"""
Baseline Order Detail Page - Monolithic Implementation
Demonstrates poor UI/UX patterns in enterprise web applications
"""
import json
import time
from flask import Flask, render_template, jsonify, request
from pathlib import Path

app = Flask(__name__)

# Load test scenarios
SCENARIOS_PATH = Path(__file__).parent.parent / 'shared_test_scenarios.json'
with open(SCENARIOS_PATH, 'r') as f:
    TEST_SCENARIOS = json.load(f)['test_scenarios']

# Simulated database
ORDERS_DB = {}
for scenario in TEST_SCENARIOS:
    order_id = scenario['input_data']['order_id']
    ORDERS_DB[str(order_id)] = scenario['input_data']

@app.route('/')
def index():
    """Home page listing available orders"""
    return f"""
    <html>
    <head><title>Baseline OMS - Order List</title></head>
    <body style="font-family: Arial; padding: 20px;">
        <h1>Baseline Order Management System</h1>
        <h2>Available Orders</h2>
        <ul>
            {''.join(f'<li><a href="/order/{oid}">{oid}</a></li>' for oid in ORDERS_DB.keys())}
        </ul>
    </body>
    </html>
    """

@app.route('/order/<order_id>')
def order_detail(order_id):
    """
    Monolithic order detail page
    - All data loaded synchronously
    - No skeleton screens
    - Flat unstructured layout
    """
    # Simulate slow database query (3-4 seconds)
    time.sleep(3.5)
    
    order = ORDERS_DB.get(order_id)
    if not order:
        return "Order not found", 404
    
    # Check for error simulation
    if isinstance(order.get('payment_info'), dict) and order['payment_info'].get('_error'):
        # Baseline: errors crash the page
        return "Error loading order data", 500
    
    return render_template('order_detail.html', order=order)

@app.route('/api/order/<order_id>')
def api_order(order_id):
    """
    API endpoint - returns all data in one blocking call
    """
    # Simulate network delay
    time.sleep(3.5)
    
    order = ORDERS_DB.get(order_id)
    if not order:
        return jsonify({"error": "Order not found"}), 404
    
    return jsonify(order)

if __name__ == '__main__':
    print("Starting Baseline Order Detail Page...")
    print("Available orders:")
    for oid in ORDERS_DB.keys():
        print(f"  http://localhost:5000/order/{oid}")
    app.run(debug=True, port=5000)
