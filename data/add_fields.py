import json

with open("conditions.json", "r") as f:
    data = json.load(f)

def get_severity(name):
    name = name.lower()

    critical = ["stroke", "heart attack", "sepsis", "meningitis", "tetanus", "rabies"]
    high = ["malaria", "pneumonia", "tuberculosis", "cholera", "dengue", "typhoid"]
    moderate = ["flu", "gastritis", "bronchitis", "migraine", "ulcer", "asthma"]

    for c in critical:
        if c in name:
            return "Critical"
    for h in high:
        if h in name:
            return "High"
    for m in moderate:
        if m in name:
            return "Moderate"

    return "Low"

def get_advice(level):
    if level == "Critical":
        return "Seek emergency medical attention immediately."
    elif level == "High":
        return "Consult a doctor urgently."
    elif level == "Moderate":
        return "Monitor symptoms and rest."
    else:
        return "Home care, rest, and hydration."

for item in data:
    level = get_severity(item["name"])
    item["severity"] = level
    item["advice"] = get_advice(level)

with open("conditions.json", "w") as f:
    json.dump(data, f, indent=2)
    
print("DONE")
