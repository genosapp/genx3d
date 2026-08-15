"""
Local static server for the vertex3d.asia clone.
Threaded (avoids stalls during click-testing), correct MIME types for
webp/woff2/otf/avif, no-cache headers so edits aren't masked by browser cache.
"""
import http.server
import socketserver
import mimetypes

mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("image/avif", ".avif")
mimetypes.add_type("font/woff2", ".woff2")
mimetypes.add_type("font/woff", ".woff")
mimetypes.add_type("font/otf", ".otf")
mimetypes.add_type("application/javascript", ".js")
mimetypes.add_type("text/css", ".css")


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()


PORT = 8901
socketserver.TCPServer.allow_reuse_address = True


class ThreadingHTTPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    daemon_threads = True


with ThreadingHTTPServer(("", PORT), Handler) as httpd:
    print("Serving vertex3d.asia clone at port", PORT)
    httpd.serve_forever()
