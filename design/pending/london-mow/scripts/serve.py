# serve.py DIR PORT: Python's own file server, with room for a page asking for sixty files at once (its queue is five: the rest are refused)
import sys
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
class S(ThreadingHTTPServer): request_queue_size = 256
class H(SimpleHTTPRequestHandler):
    def __init__(self, *a): super().__init__(*a, directory=sys.argv[1])
    def log_message(self, *a): pass
S(('127.0.0.1', int(sys.argv[2])), H).serve_forever()
