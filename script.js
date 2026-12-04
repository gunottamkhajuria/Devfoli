const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const results = document.getElementById("results");
const statusEl = document.getElementById("status");
const emptyState = document.getElementById("empty-state");
const chips = document.querySelectorAll(".chip");

function setStatus(htmlOrText, isHtml = false) {
  if (!statusEl) return;
  if (isHtml) {
    statusEl.innerHTML = htmlOrText;
  } else {
    statusEl.textContent = htmlOrText;
  }
}

function showLoadingState() {
  if (emptyState) {
    emptyState.style.display = "none";
  }
  results.innerHTML = "";
  setStatus('<span class="spinner" aria-hidden="true"></span><span>Searching…</span>', true);
}

function showEmptyState(query) {
  results.innerHTML = "";
  setStatus(`No results for "${query}". Try another search.`);
}

function showErrorState() {
  results.innerHTML = "";
  setStatus("Something went wrong. Please try again.");
}

function render(items, query) {
  results.innerHTML = "";

  const validItems = items.filter((item) => {
    const info = item.imageinfo && item.imageinfo[0];
    return Boolean(info && (info.thumburl || info.url));
  });

  if (!validItems.length) {
    showEmptyState(query);
    return;
  }

  if (emptyState) {
    emptyState.style.display = "none";
  }

  setStatus(`Showing ${validItems.length} results for "${query}".`);

  validItems.forEach((item) => {
    const imageInfo = item.imageinfo[0];
    const thumbUrl = imageInfo.thumburl || imageInfo.url;
    const cleanTitle = item.title.replace(/^File:/i, "").replace(/\.[^.]+$/, "");

    const card = document.createElement("article");
    card.className = "card";

    const link = document.createElement("a");
    link.href = imageInfo.descriptionurl || imageInfo.url || thumbUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    const img = document.createElement("img");
    img.src = thumbUrl;
    img.alt = cleanTitle;
    img.loading = "lazy";

    const caption = document.createElement("p");
    caption.textContent = cleanTitle;

    link.appendChild(img);
    card.appendChild(link);
    card.appendChild(caption);
    results.appendChild(card);
  });
}

async function runSearch(rawQuery) {
  const query = rawQuery.trim();
  if (!query) return;

  showLoadingState();

  const url =
    "https://commons.wikimedia.org/w/api.php?action=query&generator=search" +
    "&gsrsearch=" + encodeURIComponent(query) +
    "&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=300&format=json&origin=*";

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const pages = data.query && data.query.pages ? Object.values(data.query.pages) : [];
    pages.sort((a, b) => (a.index ?? 0) - (b.index ?? 0));

    render(pages, query);
  } catch (err) {
    showErrorState();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  runSearch(input.value);
});

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const topic = chip.textContent.trim();
    input.value = topic;
    runSearch(topic);
  });
});