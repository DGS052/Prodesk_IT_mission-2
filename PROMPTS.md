# 🤖 AI Usage Log

**Project:** Cash-Flow Pro
**Developer:** Swayam Srivastava
**Philosophy:** AI was restricted strictly to syntax verification and library documentation lookup. Core logic (State Management, DOM Manipulation, Event Listeners) was hand-coded.

---

## 📅 Development Log

### 1. API Documentation Lookup
**Context:** I needed a free currency API that doesn't require an API Key for the Level 3 requirement.
**Prompt:**
> "What is the endpoint for the free Frankfurter API to convert INR to USD?"

**Outcome:**
- Used the provided endpoint (`https://api.frankfurter.app/latest`) to implement the `fetch` function manually.

---

### 2. Library Syntax (jsPDF)
**Context:** I was integrating the PDF export feature but needed the specific syntax for the `autoTable` plugin.
**Prompt:**
> "jsPDF autoTable basic syntax example for an array of data."

**Outcome:**
- Adapted the `doc.autoTable({})` syntax to map my `state.expenses` array into the PDF rows.

---

### 3. CSS Configuration Check
**Context:** Setting up Dark Mode in Tailwind using the manual toggle strategy.
**Prompt:**
> "Tailwind config object for dark mode 'class' strategy."

**Outcome:**
- Verified the correct configuration: `darkMode: 'class'` in the tailwind script configuration.

---

### 4. Chart.js Implementation
**Context:** The chart wasn't updating when data changed.
**Prompt:**
> "How to update Chart.js data without destroying the canvas?"

**Outcome:**
- Learned that I should update `chartInstance.data.datasets[0].data` and call `.update()` instead of creating a `new Chart()` every time.

---

**Summary:**
The core application structure, including the `state` object, `updateUI` rendering loop, and `localStorage` logic.