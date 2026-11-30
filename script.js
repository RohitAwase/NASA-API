const API_URL = "https://science.nasa.gov/wp-json/wp/v2/apod-basic";
const STORAGE_KEY = "nasa-apod-searches";

const currentImageContainer = document.getElementById(
  "current-image-container",
);
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const searchHistory = document.getElementById("search-history");

// Get current date in YYMMDD format
function getLocalDateString(date = new Date()) {
  const year = date.getFullYear().toString().slice(-2);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}${month}${day}`;
}

function formatYYMMDDtoDDMMYY(dateStr) {
  const yy = dateStr.slice(0, 2);
  const mm = dateStr.slice(2, 4);
  const dd = dateStr.slice(4, 6);
  
  return `${dd}-${mm}-${yy}`;
}

// Retrieve saved searches from localStorage
function getSavedSearches() {
  try {
    const searches = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(searches) ? searches : [];
  } catch {
    return [];
  }
}

// Save selected date to localStorage
function saveSearch(date) {
  const searches = getSavedSearches();

  if (!searches.includes(date)) {
    searches.push(date);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(searches));
  }
}

// Display NASA image and information
function renderImage(data, heading) {
  currentImageContainer.replaceChildren();

  const title = document.createElement("h2");
  title.textContent = heading;
  currentImageContainer.appendChild(title);

  const imageTitle = document.createElement("h3");
  imageTitle.textContent = data.title;
  currentImageContainer.appendChild(imageTitle);

  if (data.media_type === "image" && (data.hdurl || data.url)) {
    const image = document.createElement("img");

    image.src = data.hdurl || data.url;
    image.alt = data.alt || data.title || "NASA Astronomy Picture of the Day";
    image.loading = "lazy";

    currentImageContainer.appendChild(image);
  } else if (data.media_type === "video") {
    const message = document.createElement("p");

    message.textContent =
      "The Astronomy Picture of the Day for this date is a video.";

    currentImageContainer.appendChild(message);
  } else {
    const message = document.createElement("p");

    message.textContent =
      "The Astronomy Picture of the Day for this date is not an image.";

    currentImageContainer.appendChild(message);
  }

  const explanation = document.createElement("p");
  explanation.innerHTML = data.explanation || "No explanation available.";

  currentImageContainer.appendChild(explanation);
}

// Display error messages
function renderError(message) {
  currentImageContainer.replaceChildren();

  const error = document.createElement("p");
  error.className = "error-message";
  error.textContent = message;

  currentImageContainer.appendChild(error);
}

// Fetch NASA APOD data for a given date
async function fetchImageOfTheDay(date) {

  const response = await fetch(API_URL + "/" + date);

  if (!response.ok) {
    throw new Error("Unable to retrieve the picture. Please try again.");
  }

  return response.json();
}

// Fetch and display today's picture when the page loads
async function getCurrentImageOfTheDay() {
  const today = getLocalDateString();

  try {
    const data = await fetchImageOfTheDay(today);
    console.log('data is ',data);
    renderImage(data, "NASA's Astronomy Picture of the Day");
  } catch (error) {
    renderError(error.message);
  }
}

// Fetch and display picture for the selected date
async function getImageOfTheDay(date, shouldSave = true) {
  if (!date) return;

  try {
    const data = await fetchImageOfTheDay(date);

    renderImage(data, `Picture on ${data.date}`);

    if (shouldSave) {
      saveSearch(date);
      addSearchToHistory();
    }
  } catch (error) {
    renderError(error.message);
  }
}

// Display previous searches and handle history clicks
function addSearchToHistory() {
  const searches = getSavedSearches();

  searchHistory.replaceChildren();

  searches.forEach((date) => {
    const listItem = document.createElement("li");
    const dateButton = document.createElement("button");

    dateButton.type = "button";
    dateButton.textContent = formatYYMMDDtoDDMMYY(date);

    dateButton.addEventListener("click", () => {
      getImageOfTheDay(date, false);
    });

    listItem.appendChild(dateButton);
    searchHistory.appendChild(listItem);
  });
}

// Handle form submission
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const [yyyy, mm, dd] = event.target.date.value.split('-');
  if (yyyy) {
    const yy = yyyy.slice(-2);
    const formattedDate = `${yy}${mm}${dd}`;
    getImageOfTheDay(formattedDate);
  }
});

// Initialize application
document.addEventListener("DOMContentLoaded", () => {
  searchInput.max = getLocalDateString();

  addSearchToHistory();
  getCurrentImageOfTheDay();
});
