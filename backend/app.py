# Triggering Automated Canary Deployment - Test #3
import os
import random
from flask import Flask
from prometheus_client import Counter, generate_latest, CONTENT_TYPE_LATEST

app = Flask(__name__)

# Identity of the pod
VERSION = os.getenv("APP_VERSION", "v1")

# The metric the 'Brain' script looks for
REQUEST_COUNT = Counter('http_requests_total', 'Total HTTP Requests', ['version', 'status'])

@app.route('/')
def hello():
    # --- FAILURE LOGIC (40% for v2) ---
    if VERSION == "v2" and random.random() < 0.4:
        # 1. System visibility: Increment the 500 counter
        REQUEST_COUNT.labels(version=VERSION, status=500).inc()
        # 2. Developer visibility: Return the version-specific error
        return f"Error: {VERSION} encountered a failure!", 500
    
    # --- SUCCESS LOGIC ---
    # 1. System visibility: Increment the 200 counter
    REQUEST_COUNT.labels(version=VERSION, status=200).inc()
    # 2. Response to user
    return f"Welcome to {VERSION}! Deployment is running smooth."

@app.route('/metrics')
def metrics():
    return generate_latest(), 200, {'Content-Type': CONTENT_TYPE_LATEST}

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)