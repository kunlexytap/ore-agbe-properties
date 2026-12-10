/* =========================================================
   LISTINGS PAGE: LOAD, SEARCH, AND FILTER PROPERTIES
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  initListingsPage();
});

async function initListingsPage() {
  const grid = document.getElementById("listings-grid");
  const countText = document.getElementById("results-count");
  const searchInput = document.getElementById("search-input");
  const stateSelect = document.getElementById("state-filter");
  const typeSelect = document.getElementById("type-filter");
  const priceSelect = document.getElementById("price-filter");
  const chipsContainer = document.getElementById("category-chips");
  const resetBtn = document.getElementById("reset-filters");

  // Keep track of which category chip is currently selected
  let activeCategory = "all";
  let allProperties = [];
  const categoryMap = {};

  try {
    // Reuse the loader from main.js
    const data = await window.OreAgbe.loadPropertyData();
    const categories = data.categories || [];
    allProperties = data.properties || [];

    // 1. Build a lookup table (e.g. { savanna: "Savanna" }) and create category chips
    categories.forEach((cat) => {
      categoryMap[cat.id] = cat.label;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.dataset.category = cat.id;
      btn.textContent = cat.label;
      chipsContainer.appendChild(btn);
    });

    // 2. Fill the "State" dropdown automatically from the properties list
    const uniqueStates = [...new Set(allProperties.map((p) => p.state))].sort();
    uniqueStates.forEach((state) => {
      const option = document.createElement("option");
      option.value = state;
      option.textContent = state;
      stateSelect.appendChild(option);
    });

    // 3. Fill the "Property Type" dropdown automatically (House, Land, Commercial, etc.)
    const uniqueTypes = [...new Set(allProperties.map((p) => p.type))].sort();
    uniqueTypes.forEach((type) => {
      const option = document.createElement("option");
      option.value = type;
      option.textContent = type;
      typeSelect.appendChild(option);
    });

    // 4. Check if the user arrived from the Home Page with "?category=..." in the URL
    const params = new URLSearchParams(window.location.search);
    const urlCategory = params.get("category");
    if (urlCategory && categoryMap[urlCategory]) {
      activeCategory = urlCategory;
      highlightActiveChip(chipsContainer, activeCategory);
    }

    // 5. Show the initial filtered list
    renderFilteredListings();
  } catch (error) {
    console.error(error);
    grid.innerHTML = `<p class="loading-text">Could not load property listings. Please refresh the page.</p>`;
    countText.textContent = "0 properties";
    return;
  }

  // Filter and redraw cards whenever any filter changes
  function renderFilteredListings() {
    const query = searchInput.value.trim().toLowerCase();
    const selectedState = stateSelect.value;
    const selectedType = typeSelect.value;
    const selectedPrice = priceSelect.value;

    const matches = allProperties.filter((prop) => {
      // Category match
      if (activeCategory !== "all" && prop.category !== activeCategory) {
        return false;
      }

      // State match
      if (selectedState !== "all" && prop.state !== selectedState) {
        return false;
      }

      // Property type match
      if (selectedType !== "all" && prop.type !== selectedType) {
        return false;
      }

      // Price range match (in Naira)
      if (selectedPrice === "under-25m" && prop.price >= 25000000) {
        return false;
      }
      if (
        selectedPrice === "25m-100m" &&
        (prop.price < 25000000 || prop.price > 100000000)
      ) {
        return false;
      }
      if (selectedPrice === "above-100m" && prop.price <= 100000000) {
        return false;
      }

      // Search keyword match across title, area, state, and description
      if (query) {
        const searchableText = `${prop.title} ${prop.area} ${prop.state} ${prop.type} ${prop.description}`.toLowerCase();
        if (!searchableText.includes(query)) {
          return false;
        }
      }

      return true;
    });

    // Update the count message
    const word = matches.length === 1 ? "property" : "properties";
    countText.textContent = `Showing ${matches.length} of ${allProperties.length} ${word}`;

    // Display matching cards or a friendly "no match" message
    if (matches.length === 0) {
      grid.innerHTML = `
        <div class="info-card">
          <p>No properties matched your selected filters. Try clearing one filter or click <strong>Reset Filters</strong>.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = matches
      .map((prop) => {
        const label = categoryMap[prop.category] || prop.category;
        return window.OreAgbe.createPropertyCard(prop, label);
      })
      .join("");
  }

  // Listen for clicks on the category chip buttons
  chipsContainer.addEventListener("click", (event) => {
    const clickedBtn = event.target.closest(".chip");
    if (!clickedBtn) return;

    activeCategory = clickedBtn.dataset.category;
    highlightActiveChip(chipsContainer, activeCategory);
    renderFilteredListings();
  });

  // Listen for typing in search or changing any dropdown
  searchInput.addEventListener("input", renderFilteredListings);
  stateSelect.addEventListener("change", renderFilteredListings);
  typeSelect.addEventListener("change", renderFilteredListings);
  priceSelect.addEventListener("change", renderFilteredListings);

  // Reset all filters back to default
  resetBtn.addEventListener("click", () => {
    activeCategory = "all";
    searchInput.value = "";
    stateSelect.value = "all";
    typeSelect.value = "all";
    priceSelect.value = "all";
    highlightActiveChip(chipsContainer, "all");
    renderFilteredListings();
  });
}

// Helper to highlight whichever category chip is currently selected
function highlightActiveChip(container, selectedCategory) {
  const buttons = container.querySelectorAll(".chip");
  buttons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.category === selectedCategory);
  });
}