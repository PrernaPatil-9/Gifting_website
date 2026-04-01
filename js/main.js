// Load header, footer, and modal components
async function loadComponents() {
    try {
        const headerResp = await fetch('components/header.html');
        const footerResp = await fetch('components/footer.html');
        const modalResp = await fetch('components/enquiry-modal.html');
        
        const headerHtml = await headerResp.text();
        const footerHtml = await footerResp.text();
        const modalHtml = await modalResp.text();
        
        document.getElementById('header-container').innerHTML = headerHtml;
        document.getElementById('footer-container').innerHTML = footerHtml;
        document.getElementById('modal-container').innerHTML = modalHtml;
        
        // Initialize after components loaded
        initHeaderEvents();
        initModalEvents();
        
        // Load products if on home or shop page
        if (window.location.pathname.includes('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/')) {
            loadFeaturedProducts();
        } else if (window.location.pathname.includes('shop.html')) {
            loadAllProducts();
        } else if (window.location.pathname.includes('product-detail.html')) {
            loadProductDetail();
        }
        
        // Update enquiry badge
        updateEnquiryBadge();
        
    } catch (error) {
        console.error('Error loading components:', error);
    }
}

function initHeaderEvents() {
    const enquiryBtn = document.getElementById('enquiry-icon-btn');
    if (enquiryBtn) {
        enquiryBtn.addEventListener('click', openEnquiryModal);
    }
    
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }
}

function initModalEvents() {
    const closeBtn = document.getElementById('close-modal');
    const modal = document.getElementById('enquiry-modal');
    
    if (closeBtn && modal) {
        closeBtn.addEventListener('click', () => {
            closeEnquiryModal();
        });
        
        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeEnquiryModal();
            }
        });
        
        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
                closeEnquiryModal();
            }
        });
    }
    
    const modalForm = document.getElementById('modal-enquiry-form');
    if (modalForm) {
        modalForm.addEventListener('submit', handleModalEnquirySubmit);
    }
}

// Product Database with Indian Rupees
const products = [
    { id: 1, name: "Luxury Hamper Gold", price: 3899, category: "premium", image: "/assets/images/GH1.webp", description: "Premium curated gift hamper with champagne, chocolates, and gourmet treats.", fullDesc: "Includes vintage wine, artisanal cheese, dried fruits, and a handwritten card. Perfect for corporate gifting and special celebrations." },
    { id: 2, name: "Birthday Blooms", price: 2499, category: "flowers", image: "/assets/images/GH2.jpg", description: "Fresh flower arrangement with roses, lilies & birthday accent.", fullDesc: "Hand-tied bouquet with premium flowers, vase included, same-day delivery available." },
    { id: 3, name: "Personalized Mug Set", price: 1299, category: "personalized", image: "/assets/images/GH3.webp", description: "Set of 2 ceramic mugs with custom name print.", fullDesc: "Dishwasher safe, includes gift box. Personalization available with name and message." },
    { id: 4, name: "Chocolate Truffle Box", price: 1799, category: "premium", image: "/assets/images/GH4.webp", description: "Assorted Belgian chocolates, 24 pcs premium gift.", fullDesc: "Handmade Belgian truffles, perfect for Valentine or anniversary." },
    { id: 5, name: "Spa & Wellness Kit", price: 3299, category: "premium", image: "/assets/images/GH5.avif", description: "Essential oils, bath bombs, scented candles.", fullDesc: "Organic ingredients, relaxing gift for self-care lovers." },
    { id: 6, name: "Anniversary Frame", price: 1999, category: "personalized", image: "/assets/images/GH6.jfif", description: "Elegant wooden frame with engraving option.", fullDesc: "4x6 inch, customizable with names & date. Perfect for anniversaries and weddings." }
];

function loadFeaturedProducts() {
    const featured = products.slice(0, 4);
    const container = document.getElementById('featured-products');
    if (container) {
        container.innerHTML = featured.map(product => createProductCard(product)).join('');
        attachProductEvents();
    }
}

function loadAllProducts() {
    const container = document.getElementById('products-grid');
    if (container) {
        container.innerHTML = products.map(product => createProductCard(product)).join('');
        attachProductEvents();
        attachFilterEvents();
    }
}

function loadProductDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));
    const product = products.find(p => p.id === productId);
    
    const container = document.getElementById('product-detail-container');
    if (container && product) {
        container.innerHTML = `
            <div class="flex flex-col md:flex-row gap-8 p-6">
                <div class="md:w-1/2">
                    <img src="${product.image}" class="w-full rounded-xl shadow-lg" alt="${product.name}">
                </div>
                <div class="md:w-1/2">
                    <h1 class="text-3xl font-bold mb-2">${product.name}</h1>
                    <p class="text-2xl text-amber-600 font-bold mb-4">₹${product.price.toLocaleString('en-IN')}</p>
                    <p class="text-gray-600 mb-4">${product.fullDesc || product.description}</p>
                    <div class="flex gap-4">
                        <button data-id="${product.id}" class="add-enquiry-btn bg-amber-500 text-white px-6 py-2 rounded-full hover:bg-amber-600 transition">
                            <i class="fas fa-cart-plus mr-2"></i>Add to Enquiry
                        </button>
                        <button id="enquire-now-btn" class="bg-gray-800 text-white px-6 py-2 rounded-full hover:bg-gray-900 transition">
                            <i class="fas fa-envelope mr-2"></i>Enquire Now
                        </button>
                    </div>
                </div>
            </div>
        `;
        attachProductEvents();
        
        document.getElementById('enquire-now-btn')?.addEventListener('click', openEnquiryModal);
    }
    
    // Load related products
    const relatedContainer = document.getElementById('related-products');
    if (relatedContainer) {
        const related = products.filter(p => p.id !== productId).slice(0, 3);
        relatedContainer.innerHTML = related.map(product => createProductCard(product)).join('');
        attachProductEvents();
    }
}

function createProductCard(product) {
    return `
        <div class="product-card bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition transform hover:-translate-y-1">
            <img src="${product.image}" class="h-48 w-full object-cover" alt="${product.name}">
            <div class="p-4">
                <h3 class="font-bold text-lg">${product.name}</h3>
                <p class="text-amber-600 font-semibold">₹${product.price.toLocaleString('en-IN')}</p>
                <p class="text-gray-500 text-sm mt-1">${product.description.substring(0, 60)}...</p>
                <div class="flex gap-2 mt-3">
                    <a href="product-detail.html?id=${product.id}" class="text-indigo-600 text-sm font-medium hover:text-indigo-800 transition">More Info →</a>
                    <button data-id="${product.id}" class="add-enquiry-btn bg-amber-500 text-white text-sm px-3 py-1 rounded-full hover:bg-amber-600 transition">
                        <i class="fas fa-cart-plus mr-1"></i>Add
                    </button>
                </div>
            </div>
        </div>
    `;
}

function attachProductEvents() {
    document.querySelectorAll('.add-enquiry-btn').forEach(btn => {
        btn.removeEventListener('click', handleAddToEnquiry);
        btn.addEventListener('click', handleAddToEnquiry);
    });
}

function attachFilterEvents() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const sortSelect = document.getElementById('sort-select');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.dataset.category;
            filterBtns.forEach(b => {
                b.classList.remove('bg-amber-500', 'text-white');
                b.classList.add('bg-gray-200', 'text-gray-700');
            });
            btn.classList.add('bg-amber-500', 'text-white');
            btn.classList.remove('bg-gray-200', 'text-gray-700');
            
            let filtered = category === 'all' ? products : products.filter(p => p.category === category);
            displayFilteredProducts(filtered);
        });
    });
    
    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            let filtered = products;
            displayFilteredProducts(filtered);
        });
    }
}

function displayFilteredProducts(productsToShow) {
    const sortValue = document.getElementById('sort-select')?.value;
    let sorted = [...productsToShow];
    
    if (sortValue === 'price-low') {
        sorted.sort((a, b) => a.price - b.price);
    } else if (sortValue === 'price-high') {
        sorted.sort((a, b) => b.price - a.price);
    } else if (sortValue === 'name') {
        sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
    
    const container = document.getElementById('products-grid');
    if (container) {
        container.innerHTML = sorted.map(product => createProductCard(product)).join('');
        attachProductEvents();
    }
}

// Start the app
document.addEventListener('DOMContentLoaded', loadComponents);