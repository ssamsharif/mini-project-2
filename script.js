// Global Course Arrays //

let allCourses = [];
let displayedCourses = [];

// COURSE CLASS //

class Course {

    constructor(raw) {
        this.id = raw.id;
        this.title = raw.title;
        this.department = raw.department;
        this.level = raw.level;
        this.credits = raw.credits;
        this.instructor = raw.instructor || "TBA";
        this.semester = raw.semester;       // Example: "Fall 2026"
        this.description = raw.description; // Provided by JSON.

        if (!this.id || !this.title) {
            throw new Error("Course entry missing required fields.");
        }
    }

    // Convert semester to sortable number. //

    normalizeSemester() {
        const [season, year] = this.semester.split(" ");
        const map = { Winter: 1, Spring: 2, Summer: 3, Fall: 4 };
        return parseInt(year) * 10 + (map[season] || 0);
    }

    // Render as left-side list entry. //

    toListElement() {
        const div = document.createElement("div");
        div.className = "course-entry";
        div.textContent = this.id;

        div.addEventListener("click", () => showCourseDetails(this));
        return div;
    }

    // Format right-side details panel. //

    toDetailsHTML() {
        return `
            <h2>${this.id}</h2>
            <p><strong>Title:</strong> ${this.title}</p>
            <p><strong>Department:</strong> ${this.department}</p>
            <p><strong>Level:</strong> ${this.level}</p>
            <p><strong>Credits:</strong> ${this.credits}</p>
            <p><strong>Instructor:</strong> ${this.instructor}</p>
            <p><strong>Semester:</strong> ${this.semester}</p>
            <p>${this.description}</p>
        `;
    }
}

// FILE LOADING //

document.getElementById("fileInput").addEventListener("change", function () {

    const file = this.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
        try {
            const rawData = JSON.parse(reader.result);

            allCourses = rawData.map(obj => new Course(obj));
            displayedCourses = [...allCourses];

            generateFilters();
            renderCourseList();
            document.getElementById("loadStatus").textContent = "Loaded!";
        }
        catch (err) {
            showError("Error loading JSON: " + err.message);
        }
    };

    reader.onerror = () => showError("Unable to read file.");
    reader.readAsText(file);
});

/* FILTER GENERATION */

function generateFilters() {

    const filterBar = document.getElementById("filterBar");
    filterBar.innerHTML = "";

    const filterFields = ["department", "level", "credits", "instructor"];

    filterFields.forEach(field => {

        const label = document.createElement("label");
        label.textContent = `${field.charAt(0).toUpperCase() + field.slice(1)}: `;

        const select = document.createElement("select");
        select.id = field + "Filter";

        // Default
        select.innerHTML = `<option value="All">All</option>`;

        // Unique options
        const uniqueValues = new Set(allCourses.map(c => c[field]));
        uniqueValues.forEach(value => {
            select.innerHTML += `<option value="${value}">${value}</option>`;
        });

        select.addEventListener("change", applyFilters);

        label.appendChild(select);
        filterBar.appendChild(label);
    });
}

// FILTER APPLICATION //

function applyFilters() {

    displayedCourses = allCourses.filter(course => {

        return ["department", "level", "credits", "instructor"].every(field => {

            const selected = document.getElementById(field + "Filter").value;
            if (selected === "All") return true;

            return course[field] == selected;
        });
    });

    applySort(); // Always apply current sort mode.
    renderCourseList();
}

// SORTING //

document.getElementById("sortSelect").addEventListener("change", applySort);

function applySort() {

    const mode = document.getElementById("sortSelect").value;

    switch (mode) {

        case "title-asc":
            displayedCourses.sort((a, b) => a.title.localeCompare(b.title));
            break;

        case "title-desc": 
            displayedCourses.sort((a, b) => b.title.localeCompare(a.title));
            break;

        case "id-asc":
            displayedCourses.sort((a, b) => a.id.localeCompare(b.id));
            break;

        case "id-desc":
            displayedCourses.sort((a, b) => b.id.localeCompare(a.id));
            break;

        case "semester":
            displayedCourses.sort((a, b) => a.normalizeSemester() - b.normalizeSemester());
            break;

        default:
            break;
    }

    renderCourseList();
}

// RENDER LIST //

function renderCourseList() {

    const container = document.getElementById("listContainer");
    container.innerHTML = "";

    if (displayedCourses.length === 0) {
        container.textContent = "No courses match the filters.";
        return;
    }

    displayedCourses.forEach(course => {
        container.appendChild(course.toListElement());
    });
}

// DETAILS PANEL //

function showCourseDetails(course) {
    document.getElementById("detailsContainer").innerHTML = course.toDetailsHTML();
}

// ERROR HANDLING //

function showError(message) {
    document.getElementById("errorArea").textContent = message;
}
