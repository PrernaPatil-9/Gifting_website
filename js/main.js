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
        } else if (window.location.pathname.includes('shop.html') || window.location.pathname.includes('products.html')) {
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
    // Enquiry button
    const enquiryBtn = document.getElementById('enquiry-icon-btn');
    if (enquiryBtn) {
        enquiryBtn.addEventListener('click', openEnquiryModal);
    }
    
    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }
    
    // ========== NEW: Products Dropdown Functionality ==========
    
    // Products dropdown toggle (click to open/close)
    const productsBtn = document.getElementById('products-menu-btn');
    const productsDropdown = document.getElementById('products-dropdown');
    
    if (productsBtn && productsDropdown) {
        // Remove any existing listeners to avoid duplicates
        const newProductsBtn = productsBtn.cloneNode(true);
        productsBtn.parentNode.replaceChild(newProductsBtn, productsBtn);
        
        const newProductsDropdown = productsDropdown.cloneNode(true);
        productsDropdown.parentNode.replaceChild(newProductsDropdown, productsDropdown);
        
        const finalProductsBtn = document.getElementById('products-menu-btn');
        const finalProductsDropdown = document.getElementById('products-dropdown');
        
        if (finalProductsBtn && finalProductsDropdown) {
            finalProductsBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                finalProductsDropdown.classList.toggle('hidden');
                const icon = this.querySelector('i');
                if (icon) {
                    if (finalProductsDropdown.classList.contains('hidden')) {
                        icon.classList.remove('fa-chevron-up');
                        icon.classList.add('fa-chevron-down');
                    } else {
                        icon.classList.remove('fa-chevron-down');
                        icon.classList.add('fa-chevron-up');
                    }
                }
            });
            
            // Close dropdown when clicking outside
            document.addEventListener('click', function(e) {
                if (finalProductsBtn && finalProductsDropdown && 
                    !finalProductsBtn.contains(e.target) && 
                    !finalProductsDropdown.contains(e.target)) {
                    if (!finalProductsDropdown.classList.contains('hidden')) {
                        finalProductsDropdown.classList.add('hidden');
                        const icon = finalProductsBtn.querySelector('i');
                        if (icon) {
                            icon.classList.remove('fa-chevron-up');
                            icon.classList.add('fa-chevron-down');
                        }
                    }
                }
            });
            
            // Prevent dropdown from closing when clicking inside
            finalProductsDropdown.addEventListener('click', function(e) {
                e.stopPropagation();
            });
        }
    }
    
    // ========== NEW: Category Accordion Functionality ==========
    
   // Function to setup category accordions with auto-close functionality
function setupCategoryAccordions() {
    const categoryHeaders = document.querySelectorAll('.category-header');
    
    // Function to close all subcategories
    function closeAllSubCategories() {
        const allSubcats = document.querySelectorAll('.subcategory-list');
        const allArrows = document.querySelectorAll('.category-arrow');
        
        allSubcats.forEach(subcat => {
            subcat.classList.add('hidden');
        });
        
        allArrows.forEach(arrow => {
            arrow.classList.remove('fa-chevron-up');
            arrow.classList.add('fa-chevron-down');
        });
    }
    
    categoryHeaders.forEach(header => {
        // Remove existing listeners to avoid duplicates
        const newHeader = header.cloneNode(true);
        header.parentNode.replaceChild(newHeader, header);
        
        newHeader.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            const categoryId = this.getAttribute('data-cat');
            const currentSubcatList = document.getElementById(`subcat-${categoryId}`);
            const currentIcon = this.querySelector('.category-arrow');
            
            // Check if current category is open
            const isCurrentlyOpen = currentSubcatList && !currentSubcatList.classList.contains('hidden');
            
            // Close all categories first
            closeAllSubCategories();
            
            // If the clicked category was NOT open, open it
            if (!isCurrentlyOpen && currentSubcatList) {
                currentSubcatList.classList.remove('hidden');
                if (currentIcon) {
                    currentIcon.classList.remove('fa-chevron-down');
                    currentIcon.classList.add('fa-chevron-up');
                }
            }
            // If it was open, we already closed it above, so it stays closed
        });
    });
}
    
    // Set up category accordions when dropdown becomes visible
    const productsDropdownElement = document.getElementById('products-dropdown');
    if (productsDropdownElement) {
        // Use MutationObserver to detect when dropdown becomes visible
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.attributeName === 'class') {
                    if (!productsDropdownElement.classList.contains('hidden')) {
                        // Dropdown is now visible, setup accordions
                        setTimeout(setupCategoryAccordions, 100);
                    }
                }
            });
        });
        
        observer.observe(productsDropdownElement, { attributes: true });
        
        // Also setup when page loads if dropdown is already visible
        if (!productsDropdownElement.classList.contains('hidden')) {
            setupCategoryAccordions();
        }
    }
    
    // ========== NEW: Mobile Category Accordions ==========
    
    // Setup mobile category accordions
    function setupMobileAccordions() {
        const mobileCategoryBtns = document.querySelectorAll('.mobile-category-accordion');
        
        mobileCategoryBtns.forEach(btn => {
            // Remove existing listeners
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
            
            const subcatList = newBtn.nextElementSibling;
            const icon = newBtn.querySelector('i');
            
            if (subcatList && subcatList.classList.contains('mobile-subcategory-list')) {
                subcatList.classList.add('hidden');
            }
            
            newBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                const targetSubcatList = newBtn.nextElementSibling;
                const targetIcon = newBtn.querySelector('i');
                
                if (targetSubcatList) {
                    targetSubcatList.classList.toggle('hidden');
                    if (targetIcon) {
                        targetIcon.classList.toggle('fa-chevron-down');
                        targetIcon.classList.toggle('fa-chevron-up');
                    }
                }
            });
        });
    }
    
    // Mobile products main toggle
    const mobileProductsToggle = document.getElementById('mobile-products-toggle');
    const mobileProductsSubmenu = document.getElementById('mobile-products-submenu');
    
    if (mobileProductsToggle && mobileProductsSubmenu) {
        // Remove existing listeners
        const newMobileToggle = mobileProductsToggle.cloneNode(true);
        mobileProductsToggle.parentNode.replaceChild(newMobileToggle, mobileProductsToggle);
        
        const finalMobileToggle = document.getElementById('mobile-products-toggle');
        const finalMobileSubmenu = document.getElementById('mobile-products-submenu');
        
        if (finalMobileToggle && finalMobileSubmenu) {
            finalMobileToggle.addEventListener('click', () => {
                finalMobileSubmenu.classList.toggle('hidden');
                const icon = finalMobileToggle.querySelector('i');
                if (icon) {
                    icon.classList.toggle('fa-chevron-down');
                    icon.classList.toggle('fa-chevron-up');
                }
                
                // Setup mobile accordions when submenu becomes visible
                if (!finalMobileSubmenu.classList.contains('hidden')) {
                    setTimeout(setupMobileAccordions, 100);
                }
            });
        }
    }
    
    // Initial setup for mobile accordions if already visible
    if (mobileProductsSubmenu && !mobileProductsSubmenu.classList.contains('hidden')) {
        setupMobileAccordions();
    }
    
    // Also setup for any pre-existing category headers in desktop view
    setTimeout(() => {
        const existingCategoryHeaders = document.querySelectorAll('.category-header');
        if (existingCategoryHeaders.length > 0) {
            setupCategoryAccordions();
        }
    }, 500);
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

// Product Database - Corporate Gifts (NO PRICES)
const products = [
    { 
        id: 1, 
        name: "Executive Desk Organizer", 
        category: "office", 
        subcategory: "desktops",
        image: "https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Premium wooden desk organizer for executives. Perfect for corporate gifting and office setup.",
        fullDesc: "Elegant handcrafted wooden desk organizer with multiple compartments. Includes pen holder, phone stand, and document slots. Ideal for executive gifting and new joinee welcome kits." 
    },
    { 
        id: 2, 
        name: "Classic Leather Watch", 
        category: "office", 
        subcategory: "watches",
        image: "https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Elegant leather strap watch for professionals. A timeless gift for recognition.",
        fullDesc: "Premium leather strap watch with stainless steel case. Japanese quartz movement. Comes in a luxury gift box. Perfect for employee recognition and milestone achievements." 
    },
    { 
        id: 3, 
        name: "Premium Leather Planner", 
        category: "office", 
        subcategory: "planners",
        image: "https://images.pexels.com/photos/210661/pexels-photo-210661.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Leather-bound daily planner with notes. The perfect organizational tool.",
        fullDesc: "Genuine leather-bound planner with premium paper. Includes monthly and weekly views, notes section, and pen loop. Customizable with company logo." 
    },
    { 
        id: 4, 
        name: "Custom Engraved Mug", 
        category: "office", 
        subcategory: "sippers",
        image: "https://images.pexels.com/photos/1441122/pexels-photo-1441122.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Ceramic mug with custom logo. Perfect for branding and employee gifts.",
        fullDesc: "High-quality ceramic mug with custom logo engraving. Dishwasher safe, microwave safe. Available in multiple colors. Ideal for corporate events and employee welcome kits." 
    },
    { 
        id: 5, 
        name: "Bamboo Desk Set", 
        category: "eco", 
        subcategory: "desktop",
        image: "https://images.pexels.com/photos/196647/pexels-photo-196647.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Eco-friendly bamboo desk accessories. Sustainable corporate gifting.",
        fullDesc: "Sustainable bamboo desk organizer set including pen stand, phone holder, and card stand. Biodegradable packaging. Perfect for eco-conscious corporate gifting." 
    },
    { 
        id: 6, 
        name: "Recycled Notebook Set", 
        category: "eco", 
        subcategory: "pad",
        image: "https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Set of 3 notebooks made from recycled paper. Sustainable stationery.",
        fullDesc: "Set of 3 A5 notebooks made from 100% recycled paper. Eco-friendly cover made from sustainable materials. Custom branding available. Ideal for sustainable corporate gifts." 
    },
    { 
        id: 7, 
        name: "Jute Gift Hamper", 
        category: "eco", 
        subcategory: "sustainable",
        image: "https://images.pexels.com/photos/2994097/pexels-photo-2994097.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Sustainable jute hamper with organic products. Eco-friendly gifting solution.",
        fullDesc: "Beautifully crafted jute hamper filled with organic products including herbal tea, organic snacks, and natural skincare. Customizable with company branding." 
    },
    { 
        id: 8, 
        name: "Ballpoint Pen Set", 
        category: "stationery", 
        subcategory: "plastic-pens",
        image: "https://images.pexels.com/photos/1166651/pexels-photo-1166651.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Set of 10 ballpoint pens with logo. Perfect for promotional events.",
        fullDesc: "High-quality ballpoint pens with smooth writing experience. Custom logo printing available. Set of 10 pens in presentation box. Ideal for corporate events and exhibitions." 
    },
    { 
        id: 9, 
        name: "Metal Fountain Pen", 
        category: "stationery", 
        subcategory: "premium-pens",
        image: "https://images.pexels.com/photos/207891/pexels-photo-207891.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Luxury metal fountain pen with gift box. Premium corporate gift.",
        fullDesc: "Premium metal fountain pen with iridium nib. Comes in a luxury gift box with ink cartridges. Custom engraving available. Perfect for executive gifting." 
    },
    { 
        id: 10, 
        name: "Luxury Pen Set", 
        category: "stationery", 
        subcategory: "pen-sets",
        image: "https://images.pexels.com/photos/261763/pexels-photo-261763.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Premium pen set with leather case. Sophisticated corporate gift.",
        fullDesc: "Luxury pen set including fountain pen and ballpoint pen in premium leather case. Gold-plated accents. Custom branding available on case. Ideal for client appreciation." 
    },
    { 
        id: 11, 
        name: "Diwali Gift Hamper", 
        category: "festive", 
        subcategory: "diwali",
        image: "https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Luxury Diwali gift box with sweets and decor. Perfect for festive gifting.",
        fullDesc: "Premium Diwali hamper featuring traditional sweets, dry fruits, decorative diyas, and corporate greeting card. Customizable packaging with company logo." 
    },
    { 
        id: 12, 
        name: "Festive Candle Set", 
        category: "festive", 
        subcategory: "festive",
        image: "https://images.pexels.com/photos/2253870/pexels-photo-2253870.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Set of scented candles in festive packaging. Elegant holiday gift.",
        fullDesc: "Set of 3 premium scented candles in festive packaging. Long-lasting fragrance. Ideal for Christmas, Diwali, and New Year corporate gifting." 
    },
    { 
        id: 13, 
        name: "New Joinee Welcome Kit", 
        category: "festive", 
        subcategory: "new-joinee",
        image: "https://images.pexels.com/photos/4483610/pexels-photo-4483610.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Complete welcome kit for new employees. Includes essentials and branded items.",
        fullDesc: "Comprehensive welcome kit including branded notebook, pen, mug, lanyard, and company merchandise. Customizable with company branding. Perfect for new hire onboarding." 
    },
    { 
        id: 14, 
        name: "New Year Calendar", 
        category: "festive", 
        subcategory: "new-year",
        image: "https://images.pexels.com/photos/209679/pexels-photo-209679.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Custom calendar for the new year. Practical corporate gift.",
        fullDesc: "Premium desk calendar with company branding. High-quality paper and elegant design. Includes important dates and holidays. Ideal for year-end corporate gifting." 
    },
    { 
        id: 15, 
        name: "Women's Day Hamper", 
        category: "festive", 
        subcategory: "womens-day",
        image: "https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Special hamper for women's day celebration. Thoughtful appreciation gift.",
        fullDesc: "Elegant hamper featuring spa products, premium chocolates, and a personalized note. Perfect for International Women's Day corporate celebrations." 
    },
    { 
        id: 16, 
        name: "Exhibition Giveaway Kit", 
        category: "festive", 
        subcategory: "exhibition",
        image: "https://images.pexels.com/photos/3184405/pexels-photo-3184405.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Branded giveaway items for exhibitions. Promotional corporate gifts.",
        fullDesc: "Complete exhibition kit including branded pens, notepads, tote bags, and brochures. Custom packaging with company logo. Ideal for trade shows and corporate events." 
    },
    { 
        id: 17, 
        name: "Handcrafted Pen Stand", 
        category: "ethic", 
        subcategory: "penstand",
        image: "https://images.pexels.com/photos/160741/pen-holder-stand-desk-160741.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Artisanal pen stand made by local craftsmen. Ethically sourced gift.",
        fullDesc: "Beautifully handcrafted pen stand made by local artisans. Sustainable materials, fair trade certified. Comes with a certificate of authenticity." 
    },
    { 
        id: 18, 
        name: "Abstract Painting", 
        category: "ethic", 
        subcategory: "paintings",
        image: "https://images.pexels.com/photos/2790094/pexels-photo-2790094.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Original artwork by local artists. Unique and meaningful corporate gift.",
        fullDesc: "Original artwork created by local artisans. Each piece is unique and comes with artist bio. Perfect for office decor and client appreciation." 
    },
    { 
        id: 19, 
        name: "Corporate Cap", 
        category: "apparel", 
        subcategory: "caps",
        image: "https://images.pexels.com/photos/270919/pexels-photo-270919.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Custom embroidered caps. Perfect for corporate events and giveaways.",
        fullDesc: "High-quality cotton caps with custom embroidery. Available in multiple colors. Perfect for corporate events, team outings, and promotional giveaways." 
    },
    { 
        id: 20, 
        name: "Premium Jacket", 
        category: "apparel", 
        subcategory: "jackets",
        image: "https://images.pexels.com/photos/2387877/pexels-photo-2387877.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Branded jackets for corporate teams. Professional and stylish.",
        fullDesc: "Premium quality jackets with custom logo embroidery. Available in multiple sizes and colors. Ideal for corporate uniforms and team apparel." 
    },
    { 
        id: 21, 
        name: "Branded T-Shirt", 
        category: "apparel", 
        subcategory: "tshirts",
        image: "https://images.pexels.com/photos/1656684/pexels-photo-1656684.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Comfortable cotton t-shirts with company logo. Perfect for team events.",
        fullDesc: "100% premium cotton t-shirts with custom screen printing. Available in all sizes. Ideal for team building events, corporate sports days, and employee merchandise." 
    },
    { 
        id: 22, 
        name: "Corporate Accessories Set", 
        category: "apparel", 
        subcategory: "accessories",
        image: "https://images.pexels.com/photos/1029150/pexels-photo-1029150.jpeg?auto=compress&cs=tinysrgb&w=400", 
        description: "Complete accessories set including tie, cufflinks, and badge. Premium corporate gift.",
        fullDesc: "Elegant accessories set including silk tie, silver cufflinks, and corporate badge. Luxury packaging. Perfect for senior executive gifting." 
    }
];

// Featured Products for Home Page (6 products - Corporate Focus)
function loadFeaturedProducts() {
    const featured = products.slice(0, 6);
    const container = document.getElementById('featured-products');
    if (container) {
        container.innerHTML = featured.map(product => createProductCard(product)).join('');
        attachProductEvents();
    }
}

// Load All Products for Shop/Products Page
function loadAllProducts() {
    const container = document.getElementById('products-grid');
    if (container) {
        container.innerHTML = products.map(product => createProductCard(product)).join('');
        attachProductEvents();
        attachFilterEvents();
    }
}

// Load Product Detail Page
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
                    <p class="text-gray-600 mb-4">${product.fullDesc || product.description}</p>
                    <div class="flex gap-4">
                        <button data-id="${product.id}" class="add-enquiry-btn bg-amber-500 text-white px-6 py-2 rounded-full hover:bg-amber-600 transition">
                            <i class="fas fa-envelope mr-2"></i>Add to Enquiry
                        </button>
                        <button id="enquire-now-btn" class="bg-gray-800 text-white px-6 py-2 rounded-full hover:bg-gray-900 transition">
                            <i class="fas fa-envelope mr-2"></i>Enquire Now
                        </button>
                    </div>
                    <div class="mt-6 pt-6 border-t border-gray-100">
                        <p class="text-sm text-gray-500 flex items-center gap-2">
                            <i class="fas fa-tag text-amber-500"></i>
                            <span>For pricing and bulk discounts, please enquire</span>
                        </p>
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

// Create Product Card - NO PRICES DISPLAYED
function createProductCard(product) {
    return `
        <div class="product-card bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition transform hover:-translate-y-1">
            <img src="${product.image}" class="h-48 w-full object-cover" alt="${product.name}">
            <div class="p-4">
                <h3 class="font-bold text-lg text-gray-800">${product.name}</h3>
                <p class="text-gray-500 text-sm mt-1">${product.description.substring(0, 80)}...</p>
                <div class="flex gap-2 mt-3">
                    <a href="product-detail.html?id=${product.id}" class="text-amber-600 text-sm font-medium hover:text-amber-800 transition">View Details →</a>
                    <button data-id="${product.id}" class="add-enquiry-btn bg-amber-500 text-white text-sm px-3 py-1 rounded-full hover:bg-amber-600 transition">
                        <i class="fas fa-envelope mr-1"></i>Enquire
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Attach product events for enquiry buttons
function attachProductEvents() {
    document.querySelectorAll('.add-enquiry-btn').forEach(btn => {
        btn.removeEventListener('click', handleAddToEnquiry);
        btn.addEventListener('click', handleAddToEnquiry);
    });
}

// Filter events for shop page
function attachFilterEvents() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const sortSelect = document.getElementById('sort-select');
    
    if (filterBtns.length) {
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
    }
    
    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            let filtered = products;
            displayFilteredProducts(filtered);
        });
    }
}

// Display filtered products (for shop page)
function displayFilteredProducts(productsToShow) {
    const sortValue = document.getElementById('sort-select')?.value;
    let sorted = [...productsToShow];
    
    if (sortValue === 'name') {
        sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
    
    const container = document.getElementById('products-grid');
    if (container) {
        container.innerHTML = sorted.map(product => createProductCard(product)).join('');
        attachProductEvents();
    }
}
// Make products available globally for enquiry system
window.products = products;
// Start the app
document.addEventListener('DOMContentLoaded', loadComponents);