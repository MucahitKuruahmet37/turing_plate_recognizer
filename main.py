import os
import json
import sys
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, HTTPServer
from turing_machine import TuringMachine

class PlateHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        # Suppress request logging to keep console output clean
        pass

    def do_GET(self):
        base_dir = os.path.dirname(os.path.abspath(__file__))
        path = self.path
        
        if path == '/' or path == '/index.html':
            filepath = os.path.join(base_dir, 'templates', 'index.html')
            self.serve_file(filepath, 'text/html')
        elif path == '/static/style.css':
            filepath = os.path.join(base_dir, 'static', 'style.css')
            self.serve_file(filepath, 'text/css')
        elif path == '/static/script.js':
            filepath = os.path.join(base_dir, 'static', 'script.js')
            self.serve_file(filepath, 'application/javascript')
        else:
            self.send_error(404, "Dosya Bulunamadı")

    def serve_file(self, filepath, content_type):
        try:
            with open(filepath, 'rb') as f:
                content = f.read()
            self.send_response(200)
            self.send_header('Content-Type', content_type)
            self.send_header('Content-Length', len(content))
            self.end_headers()
            self.wfile.write(content)
        except Exception as e:
            self.send_error(500, f"Sunucu Hatası: {e}")

    def do_POST(self):
        if self.path == '/api/validate':
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
                plate = data.get('plate', '').strip()
                
                tm = TuringMachine(plate)
                steps = tm.run()
                final_state = steps[-1]['state']
                result = "KABUL" if final_state == 'halt_accept' else "RED"
                
                self.send_json_response(200, {
                    "steps": steps,
                    "result": result
                })
            except Exception as e:
                self.send_json_response(500, {"error": str(e)})
        else:
            self.send_error(404, "API Bulunamadı")

    def send_json_response(self, status_code, data):
        content = json.dumps(data).encode('utf-8')
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', len(content))
        self.end_headers()
        self.wfile.write(content)

def run_cli_mode(plate):
    print(f"\n\033[94mTaranacak Plaka: {plate}\033[0m")
    tm = TuringMachine(plate)
    steps = tm.run()
    
    # Print steps with nice terminal formatting
    for i, step in enumerate(steps):
        tape = step['tape']
        head = step['head']
        state = step['state']
        
        # Format tape representation highlighting the head
        tape_view = []
        for idx, char in enumerate(tape):
            if idx == head:
                tape_view.append(f"\033[93m[\033[91m{char}\033[93m]\033[0m") # Yellow brackets, red character
            else:
                tape_view.append(char)
        
        # If head is beyond tape length (pointing to blank at end)
        if head >= len(tape):
            tape_view.append(f"\033[93m[\033[91m_\033[93m]\033[0m")
            
        tape_display = " ".join(tape_view)
        
        action_desc = ""
        if step['write'] and step['next_state']:
            action_desc = f" | \033[92mOku:\033[0m {step['read']} \033[92mYaz:\033[0m {step['write']} \033[92mYön:\033[0m {step['move']} -> {step['next_state']}"
        elif step['state'] == 'halt_reject':
            action_desc = " | \033[91m[HATA] Geçiş Kuralı Tanımsız! RED durumuna geçildi.\033[0m"
            
        print(f"\033[90m[{i:02d}]\033[0m \033[94mDurum:\033[0m {state:<12} | {tape_display}{action_desc}")
        time.sleep(0.1)
        
    final_state = steps[-1]['state']
    print("\n\033[92m==================================================\033[0m")
    if final_state == 'halt_accept':
        print(f"\033[92mSONUÇ: KABUL (Plaka formatı geçerli: NNLLNNN)\033[0m")
    else:
        print(f"\033[91mSONUÇ: RED (Plaka formatı geçersiz! Durum: {final_state})\033[0m")
    print("\033[92m==================================================\033[0m\n")

if __name__ == '__main__':
    if '--cli' in sys.argv:
        # Command line mode
        plate = ""
        
        # Extract optional arguments
        for i in range(len(sys.argv)):
            if sys.argv[i] == '--plate' and i + 1 < len(sys.argv):
                plate = sys.argv[i+1].strip()
                
        if not plate:
            print("\033[94m--- Turing Makinesi Plaka Formatı Tanıyıcı CLI ---\033[0m")
            plate = input("Lütfen plaka girin (Örn: 34TR456): ").strip()
            
        run_cli_mode(plate)
    else:
        # Web server mode (default)
        port = 8000
        server_address = ('', port)
        httpd = HTTPServer(server_address, PlateHandler)
        
        print("\033[92m==================================================\033[0m")
        print(f"\033[92mPlaka Tanıyıcı Web Sunucusu Başlatıldı!\033[0m")
        print(f"\033[94mAdres: http://localhost:{port}\033[0m")
        print("\033[93mDurdurmak için Ctrl+C tuşlarına basın.\033[0m")
        print("\033[92m==================================================\033[0m")
        
        # Open web browser automatically
        try:
            webbrowser.open(f"http://localhost:{port}")
        except Exception:
            pass
            
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nSunucu kapatılıyor...")
            httpd.server_close()
            sys.exit(0)
