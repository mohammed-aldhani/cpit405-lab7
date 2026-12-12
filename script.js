// ===== Lab 07: Asynchronous JavaScript (Ajax) with the Unsplash API =====

// 1) Put YOUR Unsplash Access Key here (from https://unsplash.com/developers)
const ACCESS_KEY = "YOUR_ACCESS_KEY";

const API_URL = "https://api.unsplash.com/search/photos";
const PER_PAGE = 8;

// ---------- DOM references ----------
const queryInput = document.getElementById("query");
const gallery = document.getElementById("gallery");
const statusBox = document.getElementById("status");
const buttons = document.querySelectorAll(".navbar button");

// ---------- Helpers ----------
function buildUrl(query) {
    return API_URL +
        "?query=" + encodeURIComponent(query) +
        "&per_page=" + PER_PAGE +
        "&orientation=portrait";
}

function setStatus(text, isError = false) {
    statusBox.textContent = text;
    statusBox.className = "status" + (isError ? " error" : "");
}

function setLoading(isLoading) {
    buttons.forEach(btn => { btn.disabled = isLoading; });
    if (isLoading) setStatus("Loading...");
}

// Returns the search text, or null if it can't be used
function getQuery() {
    const query = queryInput.value.trim();
    if (query === "") {
        setStatus("Please type something to search for.", true);
        return null;
    }
    if (ACCESS_KEY === "YOUR_ACCESS_KEY") {
        setStatus("Add your Unsplash Access Key to ACCESS_KEY in script.js first.", true);
        return null;
    }
    return query;
}

// ---------- Build the images with the DOM API ----------
function displayImages(results, methodName) {
    gallery.innerHTML = "";

    if (!results || results.length === 0) {
        setStatus("No images found. Try another search.", true);
        return;
    }

    results.forEach(photo => {
        const link = document.createElement("a");
        link.href = photo.links.html;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        const img = document.createElement("img");
        img.src = photo.urls.small;
        img.alt = photo.alt_description || "Unsplash photo";
        if (photo.user && photo.user.name) {
            img.title = "Photo by " + photo.user.name + " on Unsplash";
        }
        img.loading = "lazy";

        link.appendChild(img);
        gallery.appendChild(link);
    });

    setStatus("Loaded " + results.length + " images using " + methodName + ".");
}

function showError(error) {
    gallery.innerHTML = "";
    setStatus("Error: " + error.message, true);
}

// Turns an HTTP status into a readable message
function httpErrorMessage(status) {
    if (status === 401) return "Invalid Access Key (401).";
    if (status === 403) return "Rate limit reached or access denied (403).";
    return "Request failed with status " + status + ".";
}

// ============================================================
// Method 1: XMLHttpRequest
// ============================================================
function searchWithXHR() {
    const query = getQuery();
    if (!query) return;
    setLoading(true);

    const xhr = new XMLHttpRequest();
    xhr.open("GET", buildUrl(query));
    xhr.setRequestHeader("Authorization", "Client-ID " + ACCESS_KEY);

    xhr.onload = function () {
        setLoading(false);
        if (xhr.status >= 200 && xhr.status < 300) {
            const data = JSON.parse(xhr.responseText);
            displayImages(data.results, "XHR");
        } else {
            showError(new Error(httpErrorMessage(xhr.status)));
        }
    };

    xhr.onerror = function () {
        setLoading(false);
        showError(new Error("Network error."));
    };

    xhr.send();
}

// ============================================================
// Method 2: fetch with Promises (.then / .catch)
// ============================================================
function searchWithPromises() {
    const query = getQuery();
    if (!query) return;
    setLoading(true);

    fetch(buildUrl(query), {
        headers: { Authorization: "Client-ID " + ACCESS_KEY }
    })
        .then(response => {
            if (!response.ok) throw new Error(httpErrorMessage(response.status));
            return response.json();
        })
        .then(data => {
            setLoading(false);
            displayImages(data.results, "fetch (promises)");
        })
        .catch(error => {
            setLoading(false);
            showError(error);
        });
}

// ============================================================
// Method 3: fetch with async / await
// ============================================================
async function searchWithAsyncAwait() {
    const query = getQuery();
    if (!query) return;
    setLoading(true);

    try {
        const response = await fetch(buildUrl(query), {
            headers: { Authorization: "Client-ID " + ACCESS_KEY }
        });
        if (!response.ok) throw new Error(httpErrorMessage(response.status));

        const data = await response.json();
        displayImages(data.results, "fetch (async/await)");
    } catch (error) {
        showError(error);
    } finally {
        setLoading(false);
    }
}

// ---------- Mouse events ----------
document.getElementById("btn-xhr").addEventListener("click", searchWithXHR);
document.getElementById("btn-promises").addEventListener("click", searchWithPromises);
document.getElementById("btn-async").addEventListener("click", searchWithAsyncAwait);

// ---------- Keyboard event: press Enter to search ----------
queryInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchWithAsyncAwait();
    }
});
