import json
import os


# =========================
# SYMPTOM RELATIONS
# =========================

symptom_relations = {

    "hot body": "fever",
    "high temperature": "fever",
    "body hot": "fever",

    "tiredness": "fatigue",
    "weak body": "weakness",

    "throwing up": "vomiting",

    "blocked nose": "nasal congestion",
    "runny nose": "sneezing",

    "breathing difficulty": "difficulty breathing",
    "cant breathe": "difficulty breathing",
    "can't breathe": "difficulty breathing",

    "chest tight": "chest tightness",

    "body pain": "joint pain",

    "feeling dizzy": "dizziness",

    "head pain": "headache",

    "painful urination": "burning urination"
}


# =========================
# NORMALIZE SYMPTOM
# =========================

def normalize_symptom(symptom):

    symptom = symptom.lower().strip()

    return symptom_relations.get(
        symptom,
        symptom
    )


# =========================
# LOAD CONDITIONS
# =========================

def load_conditions():

    current_dir = os.path.dirname(__file__)

    file_path = os.path.join(
        current_dir,
        "..",
        "data",
        "conditions.json"
    )

    try:

        with open(file_path, "r", encoding="utf-8") as f:

            data = json.load(f)

            if isinstance(data, list):
                return data

            return []

    except Exception as e:

        print("Error loading conditions:", e)

        return []


# =========================
# MATCH CONDITIONS
# =========================

def match_conditions(user_symptoms):

    conditions = load_conditions()

    results = []

    # CLEAN USER INPUT

    user_symptoms = [

        normalize_symptom(symptom)

        for symptom in user_symptoms

        if isinstance(symptom, str)
    ]

    # REMOVE DUPLICATES

    user_symptoms = list(set(user_symptoms))

    # LOOP CONDITIONS

    for condition in conditions:

        condition_symptoms = [

            normalize_symptom(symptom)

            for symptom in condition.get("symptoms", [])
        ]

        matched_symptoms = list(

            set(user_symptoms).intersection(
                set(condition_symptoms)
            )
        )

        match_count = len(matched_symptoms)

        total_symptoms = len(condition_symptoms)

        if total_symptoms == 0:
            continue

        if match_count == 0:
            continue

        # =========================
        # BASE SCORE
        # =========================

        base_score = (
            match_count / total_symptoms
        ) * 100

        # =========================
        # SMART BOOST LOGIC
        # =========================

        boost = 0

        if match_count >= 2:
            boost += 5

        if match_count >= 3:
            boost += 15

        if match_count >= 5:
            boost += 10

        likelihood = base_score + boost

        # SAFE LIMIT

        likelihood = max(
            0,
            min(
                100,
                round(likelihood)
            )
        )

        # =========================
        # BUILD RESULT
        # =========================

        results.append({

            "condition":
                condition.get(
                    "name",
                    "Unknown"
                ),

            "likelihood":
                likelihood,

            "severity":
                condition.get(
                    "severity",
                    "low"
                ),

            "matched_symptoms":
                matched_symptoms,

            "advice":
                condition.get(
                    "advice",
                    "No advice available"
                ),

            "reason":
                f"Matched symptoms: {', '.join(matched_symptoms)}"
        })

    # =========================
    # SORT RESULTS
    # =========================

    results.sort(
        key=lambda x: x["likelihood"],
        reverse=True
    )

    return results[:10]