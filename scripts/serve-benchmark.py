import functools,gzip,http.server,mimetypes,pathlib,sys
root=pathlib.Path(sys.argv[1]).resolve()
files={}
for p in root.rglob('*'):
 if not p.is_file(): continue
 rel=str(p.relative_to(root))
 raw=p.read_bytes()
 ctype=mimetypes.guess_type(p)[0] or 'application/octet-stream'
 zipped=gzip.compress(raw,mtime=0) if p.suffix in ('.js','.css','.html','.json','.svg','.webmanifest') else None
 files[rel]=(raw,zipped,ctype)
class Handler(http.server.BaseHTTPRequestHandler):
 def do_GET(self):
  from urllib.parse import urlsplit
  path=urlsplit(self.path).path
  prefix='/observatorio-de-derechos/'
  if not path.startswith(prefix): return self.send_error(404)
  item=files.get(path[len(prefix):] or 'index.html')
  if item is None:return self.send_error(404)
  raw,zipped,ctype=item
  gz=zipped is not None and 'gzip' in self.headers.get('Accept-Encoding','')
  body=zipped if gz else raw
  self.send_response(200)
  self.send_header('Cache-Control','no-store')
  self.send_header('Content-Type',ctype)
  self.send_header('Content-Length',str(len(body)))
  if gz:self.send_header('Content-Encoding','gzip')
  self.end_headers()
  self.wfile.write(body)
http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[2])),Handler).serve_forever()
