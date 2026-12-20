"""Student starter. Read a Meridian brief on stdin and return exactly five numeric fields."""
import json,sys
case=json.load(sys.stdin)
data=case["input"]
revision=case["revision"]
# Replace null placeholders with your computed results.
reply={key:None for key in case["fields"]}
print(json.dumps(reply,allow_nan=False))
