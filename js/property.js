/* =========================================================
   PROPERTY DETAIL PAGE: PHOTO GALLERY & FULL LISTING INFO
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  initPropertyDetailPage();
});

async function initPropertyDetailPage() {
  const container = document.getElementById("property-detail");
  const breadcrumbTitle = document.getElementById("breadcrumb-title");

  // 1. Read the "?id=..." value from the browser address bar
  const params = new URLSearchParams(window.location.search);
  const propertyId = params.get("id");

  if (!propertyId) {
    showNotFound(container);
    return;
  }

  try {
    const data = await window.OreAgbe.loadPropertyData();
    const categories = data.categories || [];
    const properties = data.properties || [];

    // Find the single property whose id matches the URL
    const property = properties.find((item) => item.id === propertyId);

    if (!property) {
      showNotFound(container);
      return;
    }

    // Look up the readable category label (e.g. "Savanna")
    const matchedCategory = categories.find((c) => c.id === property.category);
    const categoryLabel = matchedCategory ? matchedCategory.label : property.category;

    // Update the browser tab title and breadcrumb text
    document.title = `${property.title} | Ore Agbe Properties`;
    if (breadcrumbTitle) {
      breadcrumbTitle.textContent = property.title;
    }

    // Build the WhatsApp link & Contact page link with property name pre-filled
    const whatsappUrl = window.OreAgbe.createWhatsAppLink(property.title);
    const contactUrl = `contact.html?property=${encodeURIComponent(property.title)}`;

    const mainImage = property.images[0] || "";

    // Build thumbnail HTML for every image in property.images
    const thumbnailsHtml = property.images
      .map(
        (imgUrl, index) => `
          <img
            src="${imgUrl}"
            alt="${property.title} photo ${index + 1}"
            class="gallery-thumb ${index === 0 ? "active" : ""}"
            data-full-src="${imgUrl}"
            loading="lazy"
          />
        `
      )
      .join("");

    // Build checklist HTML for property features
    const featuresHtml = (property.features || [])
      .map((feature) => `<li>${feature}</li>`)
      .join("");

    // Render the 2-column detail layout
    container.innerHTML = `
      <div class="detail-layout">
        <!-- Left: Photo Gallery -->
        <div>
          <img
            id="gallery-main"
            src="${mainImage}"
            alt="${property.title}"
            class="gallery-main"
          />
          <div id="gallery-thumbs" class="gallery-thumbs">
            ${thumbnailsHtml}
          </div>
        </div>

        <!-- Right: Price, Key Facts, Description, Features & WhatsApp -->
        <div class="detail-card">
          <p class="eyebrow">${categoryLabel} • ${property.type}</p>
          <h1>${property.title}</h1>
          <p class="detail-price">${window.OreAgbe.formatNaira(property.price)}</p>

          <ul class="detail-facts">
            <li><strong>Location:</strong> ${property.area}</li>
            <li><strong>State:</strong> ${property.state}</li>
            <li><strong>Size:</strong> ${property.size}</li>
            <li><strong>Category:</strong> ${categoryLabel}</li>
          </ul>

          <h3>Property Overview</h3>
          <p>${property.description}</p>

          <h3 style="margin-top: 1.25rem;">Key Features &amp; Documents</h3>
          <ul class="feature-list">
            ${featuresHtml}
          </ul>

          <div class="property-actions">
            <a
              href="${whatsappUrl}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-whatsapp"
            >
              Enquire on WhatsApp
            </a>
            <a href="${contactUrl}" class="btn btn-outline-dark">
              Request Inspection via Form
            </a>
          </div>
        </div>
      </div>
    `;

    // Make clicking any thumbnail swap the main gallery image
    const mainPhotoEl = document.getElementById("gallery-main");
    const thumbsEl = document.getElementById("gallery-thumbs");

    if (mainPhotoEl && thumbsEl) {
      thumbsEl.addEventListener("click", (event) => {
        const clickedThumb = event.target.closest(".gallery-thumb");
        if (!clickedThumb) return;

        // Update the main photo
        mainPhotoEl.src = clickedThumb.dataset.fullSrc;
        mainPhotoEl.alt = clickedThumb.alt;

        // Move the active border highlight to the clicked thumbnail
        thumbsEl.querySelectorAll(".gallery-thumb").forEach((thumb) => {
          thumb.classList.remove("active");
        });
        clickedThumb.classList.add("active");
      });
    }
  } catch (error) {
    console.error(error);
    container.innerHTML = `
      <div class="info-card">
        <p>Unable to load this property right now. Please try again.</p>
        <a href="listings.html" class="btn btn-primary" style="margin-top: 1rem;">Back to Properties</a>
      </div>
    `;
  }
}

function showNotFound(container) {
  container.innerHTML = `
    <div class="info-card">
      <h2>Property Not Found</h2>
      <p>This listing may have been sold or removed.</p>
      <a href="listings.html" class="btn btn-primary" style="margin-top: 1rem;">Browse All Properties</a>
    </div>
  `;
}