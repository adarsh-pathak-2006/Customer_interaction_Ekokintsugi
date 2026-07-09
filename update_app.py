import re

with open("app.js", "r", encoding="utf-8") as f:
    js = f.read()

# Make dust particles slightly darker
js = js.replace(
    "ctx.fillStyle = 'rgba(197, 168, 128, 0.4)';",
    "ctx.fillStyle = 'rgba(197, 168, 128, 0.8)';"
)

# Make map grid labels slightly darker
js = js.replace(
    "ctxMap.fillStyle = 'rgba(197, 168, 128, 0.4)';",
    "ctxMap.fillStyle = 'rgba(197, 168, 128, 0.8)';"
)

# Empty map dots (were white, make them dark)
js = js.replace(
    "ctxMap.fillStyle = 'rgba(255, 255, 255, 0.08)';",
    "ctxMap.fillStyle = 'rgba(0, 0, 0, 0.15)';"
)

with open("app.js", "w", encoding="utf-8") as f:
    f.write(js)
print("Updated app.js")
