"""
Improved Order Detail Page - Modular Implementation
Demonstrates best practices for enterprise UI/UX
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

# Cache for demonstration
MODULE_CACHE = {}

@app.route('/')
def index():
    """Home page listing available orders"""
    return f"""
    <html>
    <head><title>Improved OMS - Order List</title></head>
    <body style="font-family: Arial; padding: 20px;">
        <h1>Improved Order Management System</h1>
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
    Improved order detail page
    - Renders shell immediately
    - Modules load asynchronously via separate API calls
    - Skeleton screens during loading
    """
    order = ORDERS_DB.get(order_id)
    if not order:
        return "Order not found", 404
    
    # Return shell immediately (fast first paint)
    return render_template('order_detail.html', order_id=order_id)

@app.route('/api/order/<order_id>/base')
def api_base_info(order_id):
    """Base information module - async endpoint"""
    # Check cache
    cache_key = f"{order_id}_base"
    if cache_key in MODULE_CACHE:
        return jsonify(MODULE_CACHE[cache_key])
    
    # Simulate async delay
    time.sleep(0.1)
    
    order = ORDERS_DB.get(order_id)
    if not order:
        return jsonify({"error": "Order not found"}), 404
    
    result = {
        "module": "base_info",
        "data": order.get('base_info', {})
    }
    
    # Validate and sanitize data
    if result['data']:
        # Handle malformed data
        if not isinstance(result['data'], dict):
            result['data'] = {"error": "Invalid data format"}
        else:
            # Sanitize fields
            for key, value in result['data'].items():
                if not isinstance(value, (str, int, float, dict, list, type(None))):
                    result['data'][key] = str(value)
    
    MODULE_CACHE[cache_key] = result
    return jsonify(result)

@app.route('/api/order/<order_id>/shipping')
def api_shipping_info(order_id):
    """Shipping information module - async endpoint"""
    cache_key = f"{order_id}_shipping"
    if cache_key in MODULE_CACHE:
        return jsonify(MODULE_CACHE[cache_key])
    
    time.sleep(0.15)
    
    order = ORDERS_DB.get(order_id)
    if not order:
        return jsonify({"error": "Order not found"}), 404
    
    shipping_data = order.get('shipping_info')
    
    # Handle missing or invalid data
    if shipping_data is None:
        result = {
            "module": "shipping_info",
            "data": None,
            "empty": True
        }
    elif not isinstance(shipping_data, dict):
        result = {
            "module": "shipping_info",
            "data": None,
            "error": "Invalid shipping data format"
        }
    else:
        result = {
            "module": "shipping_info",
            "data": shipping_data
        }
    
    MODULE_CACHE[cache_key] = result
    return jsonify(result)

@app.route('/api/order/<order_id>/payment')
def api_payment_info(order_id):
    """Payment information module - async endpoint"""
    cache_key = f"{order_id}_payment"
    if cache_key in MODULE_CACHE:
        return jsonify(MODULE_CACHE[cache_key])
    
    time.sleep(0.2)
    
    order = ORDERS_DB.get(order_id)
    if not order:
        return jsonify({"error": "Order not found"}), 404
    
    payment_data = order.get('payment_info')
    
    # Simulate error scenario
    if isinstance(payment_data, dict) and payment_data.get('_error'):
        return jsonify({
            "module": "payment_info",
            "error": payment_data.get('_message', 'Payment service unavailable'),
            "retry_available": True
        }), 503
    
    # Handle missing or invalid data
    if payment_data is None:
        result = {
            "module": "payment_info",
            "data": None,
            "empty": True
        }
    elif not isinstance(payment_data, dict):
        result = {
            "module": "payment_info",
            "data": None,
            "error": "Invalid payment data format"
        }
    else:
        result = {
            "module": "payment_info",
            "data": payment_data
        }
    
    MODULE_CACHE[cache_key] = result
    return jsonify(result)

@app.route('/api/order/<order_id>/operations')
def api_operation_log(order_id):
    """Operation log module - async endpoint"""
    cache_key = f"{order_id}_operations"
    if cache_key in MODULE_CACHE:
        return jsonify(MODULE_CACHE[cache_key])
    
    time.sleep(0.25)
    
    order = ORDERS_DB.get(order_id)
    if not order:
        return jsonify({"error": "Order not found"}), 404
    
    operation_data = order.get('operation_log', [])
    
    # Validate operation log
    if not isinstance(operation_data, list):
        result = {
            "module": "operation_log",
            "data": [],
            "error": "Invalid operation log format"
        }
    else:
        result = {
            "module": "operation_log",
            "data": operation_data
        }
    
    MODULE_CACHE[cache_key] = result
    return jsonify(result)

@app.route('/api/order/<order_id>/items')
def api_items(order_id):
    """Order items - async endpoint"""
    time.sleep(0.1)
    
    order = ORDERS_DB.get(order_id)
    if not order:
        return jsonify({"error": "Order not found"}), 404
    
    return jsonify({
        "module": "items",
        "data": order.get('items', [])
    })

if __name__ == '__main__':
    print("Starting Improved Order Detail Page...")
    print("Available orders:")
    for oid in ORDERS_DB.keys():
        print(f"  http://localhost:5001/order/{oid}")
    app.run(debug=True, port=5001)
