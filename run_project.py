import http.server
import socketserver
import webbrowser
import os
import threading
import time

# Set the port
PORT = 8000

# Change directory to the script's location to ensure we serve the right files
os.chdir(os.path.dirname(os.path.abspath(__file__)))

Handler = http.server.SimpleHTTPRequestHandler

def start_server():
    # Allow address reuse to avoid "Address already in use" errors on restart
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        print(f"Serving at http://localhost:{PORT}")
        httpd.serve_forever()

# Start server in a separate thread
server_thread = threading.Thread(target=start_server)
server_thread.daemon = True
server_thread.start()

# Give the server a moment to start
time.sleep(1)

# Open the browser
print("Opening browser...")
webbrowser.open(f"http://localhost:{PORT}")

# Keep the script running so the server stays alive
print("Server is running. Close this window to stop.")
try:
    while True:
        time.sleep(1)
except KeyboardInterrupt:
    print("\nStopping server...")
