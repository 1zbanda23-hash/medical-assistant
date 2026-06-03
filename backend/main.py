from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware

import json
import os

from matcher import match_conditions


# =========================
# APP
# =========================

app = FastAPI()


# =========================
# CORS
# =========================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================
# USERS FILE
# =========================

USERS_FILE = "users.json"


# =========================
# LOAD USERS
# =========================

def load_users():

    if not os.path.exists(USERS_FILE):

        with open(USERS_FILE, "w") as f:
            json.dump([], f)

        return []

    try:

        with open(USERS_FILE, "r") as f:

            data = json.load(f)

            if isinstance(data, list):
                return data

            return []

    except:

        return []


# =========================
# SAVE USERS
# =========================

def save_users(users):

    with open(USERS_FILE, "w") as f:
        json.dump(users, f, indent=2)


# =========================
# MODELS
# =========================

class UserRequest(BaseModel):
    username: str
    password: str


class SymptomRequest(BaseModel):
    symptoms: list[str]


# =========================
# HOME
# =========================

@app.get("/")
def home():

    return {
        "success": True,
        "message": "Offline Medical Assistant Running"
    }


# =========================
# REGISTER
# =========================

@app.post("/register")
def register(user: UserRequest):

    users = load_users()

    username = user.username.strip()
    password = user.password.strip()

    if not username or not password:

        return {
            "success": False,
            "message": "Username and password required"
        }

    for u in users:

        if u["username"].lower() == username.lower():

            return {
                "success": False,
                "message": "Username already exists"
            }

    users.append({
        "username": username,
        "password": password
    })

    save_users(users)

    return {
        "success": True,
        "message": "Account created successfully"
    }


# =========================
# LOGIN
# =========================

@app.post("/login")
def login(user: UserRequest):

    users = load_users()

    username = user.username.strip()
    password = user.password.strip()

    for u in users:

        if (
            u["username"].lower() == username.lower()
            and
            u["password"] == password
        ):

            return {
                "success": True,
                "message": "Login successful"
            }

    return {
        "success": False,
        "message": "Invalid username or password"
    }


# =========================
# ANALYZE
# =========================

@app.post("/analyze")
def analyze(data: SymptomRequest):

    symptoms = [
        s.lower().strip()
        for s in data.symptoms
        if isinstance(s, str)
    ]

    if len(symptoms) == 0:

        return {
            "success": False,
            "message": "No symptoms provided",
            "results": []
        }

    emergency_keywords = [
        "chest pain",
        "difficulty breathing",
        "severe bleeding",
        "unconscious",
        "stroke"
    ]

    emergency = any(
        any(k in symptom for k in emergency_keywords)
        for symptom in symptoms
    )

    try:

        results = match_conditions(symptoms)

    except Exception as e:

        return {
            "success": False,
            "message": f"Matcher error: {str(e)}",
            "results": []
        }

    if not isinstance(results, list):
        results = []

    cleaned_results = []

    for r in results:

        try:

            likelihood = r.get("likelihood", 0)

            if isinstance(likelihood, str):
                likelihood = likelihood.replace("%", "")

            likelihood = int(float(likelihood))

        except:

            likelihood = 0

        cleaned_results.append({

            "condition":
                r.get("condition", "Unknown"),

            "likelihood":
                likelihood,

            "severity":
                r.get("severity", "low"),

            "matched_symptoms":
                r.get(
                    "matched_symptoms",
                    symptoms
                ),

            "advice":
                r.get(
                    "advice",
                    "No advice available"
                )
        })

    cleaned_results.sort(
        key=lambda x: x["likelihood"],
        reverse=True
    )

    return {
        "success": True,
        "emergency": emergency,
        "results": cleaned_results[:10]
    }


# =========================
# RUN CHECK
# =========================

@app.get("/health")
def health():

    return {
        "status": "running"
    }