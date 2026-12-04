//just for pull request
const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const results = document.getElementById("results");
const statusEl = document.getElementById("status");
const emptyState = document.getElementById("empty-state");
const chips = document.querySelectorAll(".chip");

function render(items, query) {
  results.innerHTML = "";

  if (!items.length) {
    statusEl.textContent = `No images found for "${query}".`;
    return;
  }

  if (emptyState) {
    emptyState.style.display = "none";
  }

  statusEl.textContent = `Showing ${items.length} results for "${query}".`;

  items.forEach((item) => {
    const imageInfo = item.imageinfo && item.imageinfo[0];
    const thumbUrl = imageInfo && (imageInfo.thumburl || imageInfo.url);
    if (!thumbUrl) return;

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

  const url =
    "https://commons.wikimedia.org/w/api.php?action=query&generator=search" +
    "&gsrsearch=" + encodeURIComponent(query) +
    "&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=300&format=json&origin=*";

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const data = await response.json();
  const pages = data.query && data.query.pages ? Object.values(data.query.pages) : [];
  pages.sort((a, b) => (a.index ?? 0) - (b.index ?? 0));

  render(pages, query);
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