import http.server,sys,os
os.chdir(sys.argv[1])
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
class T(http.server.ThreadingHTTPServer): request_queue_size=256
T(('127.0.0.1',int(sys.argv[2])),H).serve_forever()
