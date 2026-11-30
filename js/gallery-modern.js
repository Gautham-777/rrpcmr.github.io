document.addEventListener("DOMContentLoaded", () => {
    const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
    if (!galleryItems.length) return;

    // Collect image data + nearest section heading
    const slides = galleryItems.map((item, index) => {
        const img = item.querySelector("img");
        const row = item.closest(".row");
        const headingEl = row ? row.previousElementSibling?.querySelector("h2") : null;
        const category = headingEl ? headingEl.textContent.trim() : (img?.alt || "Gallery Photo");

        // Enhance card overlay with subtle caption tag if not already present
        const overlay = item.querySelector(".gallery-overlay");
        if (overlay && !overlay.querySelector(".gallery-caption-tag")) {
            const tag = document.createElement("div");
            tag.className = "gallery-caption-tag";
            tag.innerHTML = `<span>${category}</span><span><i class="fa fa-expand-alt"></i></span>`;
            overlay.appendChild(tag);
        }

        // Open lightbox on click
        item.addEventListener("click", () => openLightbox(index));

        return {
            src: img.getAttribute("src"),
            alt: img.getAttribute("alt") || category,
            category
        };
    });

    // Inject Lightbox DOM
    const lightboxHTML = `
        <div class="rr-lightbox" id="rrLightbox" role="dialog" aria-modal="true" aria-label="Image Viewer">
            <div class="rr-lb-header">
                <div class="rr-lb-info">
                    <span class="rr-lb-counter" id="rrLbCounter">1 / ${slides.length}</span>
                    <span class="rr-lb-title" id="rrLbTitle"></span>
                </div>
                <div class="rr-lb-actions">
                    <button class="rr-lb-btn" id="rrLbZoom" title="Zoom In/Out"><i class="fa fa-search-plus"></i></button>
                    <button class="rr-lb-btn" id="rrLbPlay" title="Auto Slideshow"><i class="fa fa-play"></i></button>
                    <button class="rr-lb-btn" id="rrLbFullscreen" title="Toggle Fullscreen"><i class="fa fa-expand"></i></button>
                    <a class="rr-lb-btn" id="rrLbDownload" download title="Download Image"><i class="fa fa-download"></i></a>
                    <button class="rr-lb-btn" id="rrLbClose" title="Close (Esc)"><i class="fa fa-times"></i></button>
                </div>
            </div>

            <div class="rr-lb-stage" id="rrLbStage">
                <button class="rr-lb-nav rr-lb-prev" id="rrLbPrev" aria-label="Previous Image"><i class="fa fa-chevron-left"></i></button>
                <div class="rr-lb-img-wrapper">
                    <img class="rr-lb-img" id="rrLbImg" src="" alt="">
                </div>
                <button class="rr-lb-nav rr-lb-next" id="rrLbNext" aria-label="Next Image"><i class="fa fa-chevron-right"></i></button>
            </div>

            <div class="rr-lb-thumbs" id="rrLbThumbs"></div>
        </div>
    `;
    document.body.insertAdjacentHTML("beforeend", lightboxHTML);

    const lb = document.getElementById("rrLightbox");
    const lbImg = document.getElementById("rrLbImg");
    const lbCounter = document.getElementById("rrLbCounter");
    const lbTitle = document.getElementById("rrLbTitle");
    const lbThumbs = document.getElementById("rrLbThumbs");
    const lbDownload = document.getElementById("rrLbDownload");
    const btnZoom = document.getElementById("rrLbZoom");
    const btnPlay = document.getElementById("rrLbPlay");
    const btnFullscreen = document.getElementById("rrLbFullscreen");

    let currentIndex = 0;
    let isZoomed = false;
    let slideInterval = null;
    let touchStartX = 0;

    // Build Filmstrip Thumbnails
    slides.forEach((slide, idx) => {
        const thumb = document.createElement("img");
        thumb.src = slide.src;
        thumb.alt = slide.alt;
        thumb.className = "rr-lb-thumb";
        thumb.addEventListener("click", (e) => {
            e.stopPropagation();
            showSlide(idx);
        });
        lbThumbs.appendChild(thumb);
    });

    const thumbElements = Array.from(lbThumbs.querySelectorAll(".rr-lb-thumb"));

    function showSlide(index) {
        currentIndex = (index + slides.length) % slides.length;
        const slide = slides[currentIndex];

        resetZoom();
        lbImg.style.opacity = "0.25";

        setTimeout(() => {
            lbImg.src = slide.src;
            lbImg.alt = slide.alt;
            lbCounter.textContent = `${currentIndex + 1} / ${slides.length}`;
            lbTitle.textContent = slide.category;
            lbDownload.href = slide.src;
            lbImg.style.opacity = "1";
        }, 120);

        thumbElements.forEach((t, i) => {
            t.classList.toggle("active", i === currentIndex);
            if (i === currentIndex) {
                t.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
            }
        });
    }

    function openLightbox(index) {
        showSlide(index);
        lb.classList.add("active");
        document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
        lb.classList.remove("active");
        document.body.style.overflow = "";
        stopSlideshow();
        resetZoom();
    }

    function toggleZoom() {
        isZoomed = !isZoomed;
        lbImg.classList.toggle("zoomed", isZoomed);
        btnZoom.classList.toggle("active", isZoomed);
        btnZoom.innerHTML = isZoomed ? '<i class="fa fa-search-minus"></i>' : '<i class="fa fa-search-plus"></i>';
    }

    function resetZoom() {
        isZoomed = false;
        lbImg.classList.remove("zoomed");
        btnZoom.classList.remove("active");
        btnZoom.innerHTML = '<i class="fa fa-search-plus"></i>';
    }

    function toggleSlideshow() {
        if (slideInterval) {
            stopSlideshow();
        } else {
            btnPlay.classList.add("active");
            btnPlay.innerHTML = '<i class="fa fa-pause"></i>';
            slideInterval = setInterval(() => showSlide(currentIndex + 1), 3000);
        }
    }

    function stopSlideshow() {
        if (slideInterval) {
            clearInterval(slideInterval);
            slideInterval = null;
        }
        btnPlay.classList.remove("active");
        btnPlay.innerHTML = '<i class="fa fa-play"></i>';
    }

    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            lb.requestFullscreen?.().catch(() => {});
            btnFullscreen.classList.add("active");
        } else {
            document.exitFullscreen?.();
            btnFullscreen.classList.remove("active");
        }
    }

    // Event Listeners
    document.getElementById("rrLbClose").addEventListener("click", closeLightbox);
    document.getElementById("rrLbPrev").addEventListener("click", () => { stopSlideshow(); showSlide(currentIndex - 1); });
    document.getElementById("rrLbNext").addEventListener("click", () => { stopSlideshow(); showSlide(currentIndex + 1); });
    btnZoom.addEventListener("click", toggleZoom);
    lbImg.addEventListener("click", toggleZoom);
    btnPlay.addEventListener("click", toggleSlideshow);
    btnFullscreen.addEventListener("click", toggleFullscreen);

    // Close when clicking backdrop outside image
    document.getElementById("rrLbStage").addEventListener("click", (e) => {
        if (e.target.id === "rrLbStage") closeLightbox();
    });

    // Keyboard Controls
    document.addEventListener("keydown", (e) => {
        if (!lb.classList.contains("active")) return;
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowRight") { stopSlideshow(); showSlide(currentIndex + 1); }
        if (e.key === "ArrowLeft") { stopSlideshow(); showSlide(currentIndex - 1); }
    });

    // Mobile Swipe Support
    lb.addEventListener("touchstart", (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lb.addEventListener("touchend", (e) => {
        const diff = touchStartX - e.changedTouches[0].screenX;
        if (Math.abs(diff) > 50) {
            stopSlideshow();
            showSlide(diff > 0 ? currentIndex + 1 : currentIndex - 1);
        }
    }, { passive: true });
});