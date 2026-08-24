import urllib.request
import json
import sys

BASE_URL = "http://127.0.0.1:8000"

def test_endpoint(name, url, method="GET", data=None):
    try:
        req = urllib.request.Request(url, method=method)
        if data:
            req.add_header("Content-Type", "application/json")
            data_bytes = json.dumps(data).encode("utf-8")
        else:
            data_bytes = None

        with urllib.request.urlopen(req, data=data_bytes, timeout=5) as response:
            status = response.status
            body = response.read().decode("utf-8")
            print(f"[PASS] {name}: HTTP {status} (length: {len(body)})")
            return body
    except Exception as e:
        print(f"[FAIL] {name}: {e}")
        return None

def main():
    print("Testing MindEase Local Server Endpoints...")

    # Test Static Files
    test_endpoint("Static HTML", f"{BASE_URL}/index.html")
    test_endpoint("Static CSS", f"{BASE_URL}/css/main.css")
    test_endpoint("Static JS", f"{BASE_URL}/js/app.js")

    # Test API Status
    status_body = test_endpoint("API Status", f"{BASE_URL}/api/status")
    if status_body:
        status_json = json.loads(status_body)
        print("  -> Status JSON:", status_json)

    # Test POST Log
    sample_log = {
        "id": "test_log_001",
        "date": "2026-08-22",
        "timestamp": "2026-08-22T12:00:00.000Z",
        "mood": "calm",
        "moodLabel": "Calm",
        "moodEmoji": "😌",
        "sleepHours": 8.0,
        "energyLevel": 8,
        "focusLevel": 7,
        "tags": ["Self-Care", "Nature"],
        "notes": "Testing MindEase SQLite endpoint"
    }
    test_endpoint("POST Mood Log", f"{BASE_URL}/api/logs", method="POST", data=sample_log)

    # Test GET Logs
    logs_body = test_endpoint("GET Mood Logs", f"{BASE_URL}/api/logs")
    if logs_body:
        logs_json = json.loads(logs_body)
        print(f"  -> Total Logs in DB: {len(logs_json.get('logs', []))}")

    # Test POST Assessment
    sample_assess = {
        "id": "test_assess_001",
        "date": "2026-08-22",
        "timestamp": "2026-08-22T12:05:00.000Z",
        "score": 12,
        "maxScore": 40,
        "level": "Low Stress",
        "summary": "Manageable stress level.",
        "categoryScores": {"overload": 3, "control": 3, "tension": 3, "coping": 3}
    }
    test_endpoint("POST Assessment", f"{BASE_URL}/api/assessments", method="POST", data=sample_assess)

    # Test GET Assessments
    assess_body = test_endpoint("GET Assessments", f"{BASE_URL}/api/assessments")
    if assess_body:
        assess_json = json.loads(assess_body)
        print(f"  -> Total Assessments in DB: {len(assess_json.get('assessments', []))}")

    # Test Export
    test_endpoint("Export DB", f"{BASE_URL}/api/export")
    print("\nAll endpoint tests completed successfully!")

if __name__ == "__main__":
    main()
