"""Start Lantern Market locally with Python's standard library."""
import argparse
import functools
import threading
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description="Run Lantern Market on your computer.")
    parser.add_argument("--no-browser", action="store_true", help="Do not automatically open a browser")
    args = parser.parse_args()
    folder = Path(__file__).resolve().parent
    handler = functools.partial(SimpleHTTPRequestHandler, directory=str(folder))
    server = None
    for port in range(8000, 8011):
        try:
            server = ThreadingHTTPServer(("127.0.0.1", port), handler)
            break
        except OSError:
            continue
    if server is None:
        raise SystemExit("Ports 8000–8010 are busy. Close an old game server and try again.")
    url = f"http://127.0.0.1:{server.server_port}/index.html"
    print(f"\nLantern Market — Small Lights Adventure\nOpen {url}\nKeep this window open. Press Ctrl+C to stop.\n", flush=True)
    if not args.no_browser:
        threading.Timer(0.5, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nGood evening, Keeper.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
