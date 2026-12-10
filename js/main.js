/* =========================================================
   SHARED SETTINGS & HELPERS (Used across all pages)
   ========================================================= */

// Sample WhatsApp number (no "+" or spaces). Replace with real company number later!
const WHATSAPP_NUMBER = "2348000000000";

// Format a plain number like 125000000 into Nigerian Naira: ₦125,000,000
function formatNaira(amount) {
  return "₦" + Number(amount).toLocaleString("en-NG");
}

// Build a WhatsApp link with a pre-filled message containing the property name
function createWhatsAppLink(propertyTitle) {
  const message = `Hello Ore Agbe Properties, I am interested in "${propertyTitle}". Please share more details and inspection availability.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

// Fetch the categories and properties from data/properties.json
async function loadPropertyData() {
  const response = await fetch("data/properties.json");
  if (!response.ok) {
    throw new Error("Could not load property data.");
  }
  return response.json();
}

// Turn one property object into an HTML card string
function createPropertyCard(property, categoryLabel) {
  const mainImage = property.images[0] || "";
  const whatsappUrl = createWhatsAppLink(property.title);
  const detailUrl = `property.html?id=${encodeURIComponent(property.id)}`;

  return `
    <article class="property-card">
      <a href="${detailUrl}" class="property-card-media">
        <img
          src="${mainImage}"
          alt="${property.title}"
          loading="lazy"
          width="800"
          height="520"
        />
        <span class="property-badge">${categoryLabel}</span>
      </a>
      <div class="property-card-body">
        <p class="property-price">${formatNaira(property.price)}</p>
        <h3 class="property-title">
          <a href="${detailUrl}">${property.title}</a>
        </h3>
        <div class="property-meta">
          <span>Location: ${property.area} (${property.state})</span>
          <span>Size: ${property.size} • Type: ${property.type}</span>
        </div>
        <div class="property-actions">
          <a href="${detailUrl}" class="btn btn-outline-dark">View Details</a>
          <a
            href="${whatsappUrl}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-whatsapp"
          >
            Enquire on WhatsApp
          </a>
        </div>
      </div>
    </article>
  `;
}

// Make these helper functions available to listings.js and property.js later
window.OreAgbe = {
  WHATSAPP_NUMBER,
  formatNaira,
  createWhatsAppLink,
  loadPropertyData,
  createPropertyCard
};

/* =========================================================
   RUNS AUTOMATICALLY WHEN ANY PAGE FINISHES LOADING
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  // 1. Set the current year automatically in the footer
  const yearSpan = document.getElementById("year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // 2. Make the mobile "Menu" button open and close the navigation links
  const menuToggle = document.getElementById("menu-toggle");
  const mainNav = document.getElementById("main-nav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // 3. If we are on the Home Page, load categories and featured properties
  const categoryGrid = document.getElementById("category-grid");
  const featuredGrid = document.getElementById("featured-grid");

  if (categoryGrid || featuredGrid) {
    initHomePage(categoryGrid, featuredGrid);
  }
});

async function initHomePage(categoryGrid, featuredGrid) {
  try {
    const data = await loadPropertyData();
    const categories = data.categories || [];
    const properties = data.properties || [];

    // Create a quick lookup map, e.g. { savanna: "Savanna", ... }
    const categoryMap = {};
    categories.forEach((cat) => {
      categoryMap[cat.id] = cat.label;
    });

    // Render clickable category boxes
    if (categoryGrid) {
      categoryGrid.innerHTML = categories
        .map((cat) => {
          const count = properties.filter((p) => p.category === cat.id).length;
          const labelWord = count === 1 ? "listing" : "listings";
          return `
            <a href="listings.html?category=${encodeURIComponent(cat.id)}" class="category-card">
              <strong>${cat.label}</strong>
              <span>${count} ${labelWord}</span>
            </a>
          `;
        })
        .join("");
    }

    // Render only properties marked "featured": true
    if (featuredGrid) {
      const featured = properties.filter((p) => p.featured);
      featuredGrid.innerHTML = featured
        .map((prop) => {
          const label = categoryMap[prop.category] || prop.category;
          return createPropertyCard(prop, label);
        })
        .join("");
    }
  } catch (error) {
    console.error(error);
    if (categoryGrid) {
      categoryGrid.innerHTML = `<p class="loading-text">Unable to load categories right now.</p>`;
    }
    if (featuredGrid) {
      featuredGrid.innerHTML = `<p class="loading-text">Unable to load featured properties right now.</p>`;
    }
  }
}