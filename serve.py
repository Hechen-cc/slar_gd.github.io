"""Preview the exact GitHub Pages project path: python serve.py"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

WEB=Path(__file__).resolve().parent/'web'
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(WEB),**kwargs)
    def do_GET(self):
        path=urlsplit(self.path).path
        if path=='/':
            self.send_response(302);self.send_header('Location','/SLAR-GDA/');self.end_headers();return
        if not path.startswith('/SLAR-GDA/'):
            self.send_error(404);return
        self.path=self.path[len('/SLAR-GDA'):]
        super().do_GET()
if __name__=='__main__':
    print('Local: http://127.0.0.1:8766/SLAR-GDA/',flush=True)
    ThreadingHTTPServer(('127.0.0.1',8766),Handler).serve_forever()
