// =========================
// GLOBAL
// =========================

let addedSymptoms = []

const API_BASE =
  `${window.location.protocol}//${window.location.hostname}:8000`


// =========================
// REGISTER
// =========================

async function registerUser() {

  const username =
    document.getElementById("registerUsername").value.trim()

  const password =
    document.getElementById("registerPassword").value.trim()

  if (!username || !password) {
    alert("Enter username and password")
    return
  }

  try {

    const response = await fetch(`${API_BASE}/register`, {

      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        username,
        password
      })

    })

    const data = await response.json()

    alert(data.message)

    if (data.success) {
      window.location.href = "login.html"
    }

  } catch (err) {

    console.log(err)
    alert("Backend not responding")

  }
}


// =========================
// LOGIN
// =========================

async function loginUser() {

  const username =
    document.getElementById("loginUsername").value.trim()

  const password =
    document.getElementById("loginPassword").value.trim()

  if (!username || !password) {
    alert("Enter username and password")
    return
  }

  try {

    const response = await fetch(`${API_BASE}/login`, {

      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        username,
        password
      })

    })

    const data = await response.json()

    if (data.success) {

      localStorage.setItem("loggedIn", "true")
      localStorage.setItem("username", username)

      window.location.href = "index.html"

    } else {

      alert(data.message || "Login failed")

    }

  } catch (err) {

    console.log(err)
    alert("Backend connection failed")

  }
}


// =========================
// PROTECT DASHBOARD
// =========================

if (window.location.pathname.includes("index.html")) {

  if (localStorage.getItem("loggedIn") !== "true") {

    window.location.href = "login.html"

  }
}


// =========================
// PROFILE
// =========================

function loadProfile() {

  const username =
    localStorage.getItem("username") || "Guest"

  const el =
    document.getElementById("displayUsername")

  if (el) {
    el.innerText = username
  }
}


// =========================
// UPDATE PROFILE
// =========================

function updateProfile() {

  const newUsername =
    document.getElementById("newUsername")

  const newPassword =
    document.getElementById("newPassword")

  if (newUsername?.value.trim()) {

    localStorage.setItem(
      "username",
      newUsername.value.trim()
    )

    loadProfile()
  }

  if (newPassword?.value.trim()) {

    alert(
      "Password updated locally (backend not connected)"
    )
  }

  alert("Profile updated")
}


// =========================
// PROFILE PICTURE
// =========================

function loadProfilePic(event) {

  const file = event.target.files[0]

  if (!file) return

  const reader = new FileReader()

  reader.onload = function (e) {

    const username =
      localStorage.getItem("username")

    const img =
      document.getElementById("profilePic")

    if (!username || !img) return

    img.src = e.target.result

    localStorage.setItem(
      `profilePic_${username}`,
      e.target.result
    )
  }

  reader.readAsDataURL(file)
}


// =========================
// LOAD SAVED PROFILE PIC
// =========================

function loadSavedProfilePic() {

  const username =
    localStorage.getItem("username")

  const img =
    document.getElementById("profilePic")

  if (!username || !img) return

  const saved =
    localStorage.getItem(`profilePic_${username}`)

  img.src =
    saved ||
    `https://ui-avatars.com/api/?name=${username}&background=00b894&color=fff&size=128`
}


// =========================
// MENU
// =========================

function toggleMenu() {

  const menu =
    document.getElementById("menuDropdown")

  if (!menu) return

  menu.style.display =
    menu.style.display === "flex"
      ? "none"
      : "flex"
}


// =========================
// CLOSE MENU
// =========================

document.addEventListener("click", function (e) {

  const menu =
    document.getElementById("menuDropdown")

  const btn =
    document.querySelector(".menu-btn")

  if (!menu || !btn) return

  if (
    !menu.contains(e.target) &&
    !btn.contains(e.target)
  ) {

    menu.style.display = "none"

  }
})


// =========================
// SETTINGS TOGGLE
// =========================

function toggleSettings() {

  const box =
    document.getElementById("profileSettings")

  if (!box) return

  box.style.display =
    box.style.display === "none"
      ? "block"
      : "none"

  document.getElementById(
    "menuDropdown"
  ).style.display = "none"
}


// =========================
// LOGOUT
// =========================

function logout() {

  localStorage.removeItem("loggedIn")
  localStorage.removeItem("username")

  window.location.href = "login.html"
}


// =========================
// ADD SYMPTOM
// =========================

function addSymptom() {

  const input =
    document.getElementById("symptomInput")

  if (!input) return

  const symptom =
    input.value.trim().toLowerCase()

  if (!symptom) return

  if (!addedSymptoms.includes(symptom)) {

    addedSymptoms.push(symptom)

    displaySymptoms()
  }

  input.value = ""
}


// =========================
// DISPLAY SYMPTOMS
// =========================

function displaySymptoms() {

  const list =
    document.getElementById("symptomList")

  if (!list) return

  list.innerHTML = ""

  addedSymptoms.forEach(symptom => {

    const li = document.createElement("li")

    li.innerHTML = `
      <span>${symptom}</span>

      <button onclick="removeSymptom('${symptom}')">
        ❌
      </button>
    `

    list.appendChild(li)
  })
}


// =========================
// REMOVE SYMPTOM
// =========================

function removeSymptom(symptom) {

  addedSymptoms =
    addedSymptoms.filter(
      s => s !== symptom
    )

  displaySymptoms()
}


// =========================
// CLEAR SYMPTOMS
// =========================

function clearSymptoms() {

  addedSymptoms = []

  displaySymptoms()

  const results =
    document.getElementById("results")

  if (results) {
    results.innerHTML = ""
  }
}


// =========================
// SPEECH
// =========================

function speakText(text) {

  if (!text) return

  window.speechSynthesis.cancel()

  const speech =
    new SpeechSynthesisUtterance(text)

  speech.lang = "en-US"
  speech.rate = 1

  window.speechSynthesis.speak(speech)
}


// =========================
// READ RESULTS
// =========================

function speakResults() {

  const results =
    document.getElementById("results")

  if (!results) return

  speakText(results.innerText)
}


// =========================
// VOICE INPUT
// =========================

function startVoiceInput() {

  if (!("webkitSpeechRecognition" in window)) {

    alert("Voice not supported")

    return
  }

  const recognition =
    new webkitSpeechRecognition()

  recognition.lang = "en-US"

  recognition.onresult = function (event) {

    const text =
      event.results[0][0].transcript

    document.getElementById(
      "symptomInput"
    ).value = text
  }

  recognition.start()
}


// =========================
// ANALYZE
// =========================

async function analyzeSymptoms() {

  const resultsDiv =
    document.getElementById("results")

  if (!resultsDiv) return

  resultsDiv.innerHTML = ""

  if (addedSymptoms.length === 0) {

    alert("Add symptoms first")

    return
  }

  try {

    const response =
      await fetch(`${API_BASE}/analyze`, {

        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          symptoms: addedSymptoms
        })

      })

    const data =
      await response.json()

    const results =
      Array.isArray(data.results)
        ? data.results
        : []

    if (results.length === 0) {

      resultsDiv.innerHTML = `
        <div class="disease-card">
          No matches found
        </div>
      `

      return
    }

    const sorted =
      results.sort(
        (a, b) =>
          b.likelihood - a.likelihood
      )

    speakText(
      `Most likely condition is ${sorted[0].condition}`
    )

    sorted.forEach(result => {

      const likelihood =
        Number(result.likelihood) || 0

      const severity =
        (result.severity || "low")
          .toLowerCase()

      const explanation =
        Array.isArray(result.matched_symptoms)
          ? result.matched_symptoms.join(", ")
          : result.matched_symptoms

      const isHighRisk =
        (severity === "critical" &&
          likelihood >= 60)
        ||
        (severity === "high" &&
          likelihood >= 75)

      resultsDiv.innerHTML += `

        <div class="disease-card ${severity}">

          <h2>${result.condition}</h2>

          <p>
            <strong>Likelihood:</strong>
            ${likelihood}%
          </p>

          <div class="probability-bar">

            <div
              class="probability-fill"
              style="width:${likelihood}%">
            </div>

          </div>

          <p>
            <strong>Severity:</strong>
            ${severity}
          </p>

          <p>
            <strong>Matched Symptoms:</strong>
            ${explanation}
          </p>

          <p>
            <strong>Advice:</strong>
            ${result.advice}
          </p>

          ${isHighRisk ? `

            <div class="risk-warning">
              ⚠ HIGH RISK - Seek medical attention immediately
            </div>

          ` : ""}

        </div>
      `
    })

  } catch (err) {

    console.log(err)

    alert("Backend connection failed")
  }
}


// =========================
// INIT
// =========================

window.onload = function () {

  loadProfile()

  loadSavedProfilePic()
}