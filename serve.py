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
            self.send_response(302);self.send_header('Location','/SLAR_GD/');self.end_headers();return
        if not path.startswith('/SLAR_GD/'):
            self.send_error(404);return
        self.path=self.path[len('/SLAR_GD'):]
        super().do_GET()
if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser();parser.add_argument('--port',type=int,default=8766)
    args=parser.parse_args()
    print(f'Local: http://127.0.0.1:{args.port}/SLAR_GD/',flush=True)
    ThreadingHTTPServer(('127.0.0.1',args.port),Handler).serve_forever()
