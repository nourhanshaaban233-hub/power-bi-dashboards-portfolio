"""
A small stand-in for the leakage tracking system, so the whole job can run with made-up data.

Input:   optional switches: --fail-once (first export answers 500), --empty (exports have no rows)
Process: answers the same calls the job makes: key, sign-in, business units and Excel export.
         Rows are random but repeatable: the same day always gives the same rows.
         POST /teams prints the run report card instead of sending it to a chat.
Output:  http://127.0.0.1:8765 until Ctrl+C
Validation: only listens on this computer. Every name, phone and visit number is invented.
"""

import base64
import datetime as dt
import io
import json
import random
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlparse

import pandas as pd
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding, rsa

PORT = 8765
UNITS = {1: "NORTH", 2: "SOUTH", 3: "EAST", 4: "WEST"}
LINES_PER_DAY = {1: 60, 2: 45, 3: 20, 4: 15}
REASONS = ["No show", "Insurance not covered", "High price", "Patient travelled", "Done elsewhere"]
KEY = rsa.generate_private_key(public_exponent=65537, key_size=2048)
fail_next = "--fail-once" in sys.argv


def line(rng: random.Random, day: dt.date, visit: int, location: str, kind: str) -> dict:
    """One invented service line, with the extra columns (patient, phone ...) the real export also has."""
    status = rng.choices(["Completed", "Leaked", "Ordered", "Duplicated", "Deleted", "Service Done"], [76, 13, 6, 2, 2, 1])[0]
    reason = rng.choice(REASONS) if status == "Leaked" and rng.random() > 0.05 else None
    if status == "Completed" and rng.random() < 0.05:
        reason = f"Service Done (Visit {visit - 1})"
    return {"Patient Name": f"Patient {visit % 1000}", "Phone": "0000000000", "Service": rng.choice(["Lab test", "Scan"]),
            "Status": status, "Leakage Reason": reason, "Notes": None, "Assigned By": f"User {rng.randint(1, 9)}",
            "Visit ID": str(visit), "Visit Date": day.isoformat(), "Visit Time": f"{rng.randint(8, 20):02d}:{rng.randint(0, 59):02d}",
            "Service Date": day.isoformat(), "Service Time": f"{rng.randint(8, 21):02d}:{rng.randint(0, 59):02d}",
            "Classification": kind, "Location": location}


def rows(unit: int, start: dt.date, end: dt.date) -> list[dict]:
    """The lines of one unit. Walk-in lines done at SOUTH also appear in EAST's export, as in the real system."""
    out = []
    for n in range((end - start).days + 1):
        day = start + dt.timedelta(days=n)
        rng = random.Random(f"{unit}-{day}")
        base = unit * 10_000_000 + day.toordinal() % 10_000 * 1000
        for i in range(LINES_PER_DAY[unit]):
            place = UNITS[unit]
            if unit == 4 and i == 0:
                place = "WEST-Onsite-Clinics"      # new on-site name: takes WEST's prefix by itself
            if unit == 1 and i == 0:
                place = "LAKE"                     # unknown unit: the report asks for its prefix
            out.append(line(rng, day, base + i // 2, place, "Outpatient"))
        if unit in (2, 3):
            shared = random.Random(f"shared-{day}")
            out += [line(shared, day, 90_000_000 + day.toordinal() % 10_000 * 1000 + i, "SOUTH", "Ambulatory") for i in range(3)]
    return out


class Handler(BaseHTTPRequestHandler):
    def reply(self, body: bytes, code: int = 200, kind: str = "application/json") -> None:
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def send_json(self, data, code: int = 200) -> None:
        self.reply(json.dumps(data).encode(), code)

    def do_GET(self) -> None:
        global fail_next
        url = urlparse(self.path)
        if url.path == "/api/auth/key":
            der = KEY.public_key().public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo)
            return self.send_json({"publicKey": base64.b64encode(der).decode()})
        if self.headers.get("Authorization") != "Bearer demo-token":
            return self.send_json({"error": "sign in first"}, 401)
        if url.path == "/api/auth/me":
            return self.send_json({"user": "demo"})
        if url.path == "/api/business-units":
            return self.send_json([{"id": i, "name": n} for i, n in UNITS.items()])
        if url.path == "/api/services/export":
            if fail_next:
                fail_next = False
                return self.send_json({"error": "An unexpected error occurred"}, 500)
            q = parse_qs(url.query)
            data = pd.DataFrame(rows(int(q["BusinessUnitIds"][0]), dt.date.fromisoformat(q["From"][0]), dt.date.fromisoformat(q["To"][0])))
            buffer = io.BytesIO()
            (data.head(0) if "--empty" in sys.argv else data).to_excel(buffer, sheet_name="Services", index=False)
            return self.reply(buffer.getvalue(), kind="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
        self.send_json({"error": "not found"}, 404)

    def do_POST(self) -> None:
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        if self.path == "/teams":
            print("\n----- run report card -----")
            for block in body["attachments"][0]["content"]["body"]:
                for item in block.get("items", [block]):
                    print(item.get("text") or "\n".join(f"  {f['title']}: {f['value']}" for f in item["facts"]))
            return self.send_json({}, 202)
        oaep = padding.OAEP(mgf=padding.MGF1(hashes.SHA256()), algorithm=hashes.SHA256(), label=None)
        password = KEY.decrypt(base64.b64decode(body["password"]), oaep).decode()
        if (body["username"], password) == ("demo", "demo"):
            return self.send_json({"token": "demo-token"})
        self.send_json({"error": "invalid credentials"}, 401)

    def log_message(self, *args) -> None:
        pass


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)
    print(f"Made-up leakage system on http://127.0.0.1:{PORT} (Ctrl+C to stop)")
    HTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
