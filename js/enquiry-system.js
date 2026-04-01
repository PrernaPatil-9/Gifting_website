// Enquiry System using localStorage
let enquiryItems = [];

function loadEnquiryFromStorage() {
    const stored = localStorage.getItem('gift_enquiry_items');
    if (stored) {
        try {
            enquiryItems = JSON.parse(stored);
        } catch(e) {
            enquiryItems = [];
        }
    } else {
        enquiryItems = [];
    }
    updateEnquiryBadge();
    updateEnquiryButtons();
}

function saveEnquiryToStorage() {
    localStorage.setItem('gift_enquiry_items', JSON.stringify(enquiryItems));
    updateEnquiryBadge();
    updateEnquiryButtons();
}

function handleAddToEnquiry(e) {
    const productId = parseInt(e.currentTarget.dataset.id);
    const product = products.find(p => p.id === productId);
    
    if (product) {
        if (!enquiryItems.some(item => item.id === productId)) {
            enquiryItems.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image
            });
            saveEnquiryToStorage();
            showToast(`${product.name} added to enquiry!`, 'success');
            e.currentTarget.innerHTML = '<i class="fas fa-check-circle mr-1"></i>Added';
            e.currentTarget.classList.add('bg-green-600');
            
            // Open the enquiry modal automatically after adding product
            setTimeout(() => {
                openEnquiryModal();
            }, 300);
        } else {
            showToast(`${product.name} is already in your enquiry`, 'info');
            // Even if product already exists, open the modal
            openEnquiryModal();
        }
    }
}

function removeFromEnquiry(productId) {
    enquiryItems = enquiryItems.filter(item => item.id !== productId);
    saveEnquiryToStorage();
    showToast('Product removed from enquiry', 'info');
}

function updateEnquiryButtons() {
    document.querySelectorAll('.add-enquiry-btn').forEach(btn => {
        const pid = parseInt(btn.dataset.id);
        if (enquiryItems.some(item => item.id === pid)) {
            btn.innerHTML = '<i class="fas fa-check-circle mr-1"></i>Added';
            btn.classList.add('bg-green-600');
            btn.classList.remove('bg-amber-500', 'hover:bg-amber-600');
        } else {
            btn.innerHTML = '<i class="fas fa-cart-plus mr-1"></i>Add to Enquiry';
            btn.classList.remove('bg-green-600');
            btn.classList.add('bg-amber-500', 'hover:bg-amber-600');
        }
    });
}

function updateEnquiryBadge() {
    const badge = document.getElementById('enquiry-badge');
    if (badge) {
        badge.textContent = enquiryItems.length;
    }
}

function openEnquiryModal() {
    const modal = document.getElementById('enquiry-modal');
    if (modal) {
        // Populate products in modal with Indian Rupees
        const productsListDiv = document.getElementById('modal-products-list');
        if (productsListDiv) {
            if (enquiryItems.length === 0) {
                productsListDiv.innerHTML = '<p class="text-gray-400 italic">No products added yet. Browse our shop and add gifts!</p>';
            } else {
                productsListDiv.innerHTML = enquiryItems.map(item => `
                    <div class="flex justify-between items-center border-b pb-2 mb-2">
                        <div>
                            <span class="font-medium">${item.name}</span>
                            <span class="text-amber-600 ml-2 font-semibold">₹${item.price.toLocaleString('en-IN')}</span>
                        </div>
                        <button class="remove-enquiry-item text-red-500 hover:text-red-700 text-sm" data-id="${item.id}">
                            <i class="fas fa-trash"></i> Remove
                        </button>
                    </div>
                `).join('');
                
                // Add remove functionality
                document.querySelectorAll('.remove-enquiry-item').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const id = parseInt(btn.dataset.id);
                        removeFromEnquiry(id);
                        openEnquiryModal(); // Refresh modal
                    });
                });
            }
        }
        
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        // Prevent body scrolling when modal is open
        document.body.style.overflow = 'hidden';
    }
}

function closeEnquiryModal() {
    const modal = document.getElementById('enquiry-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.body.style.overflow = 'auto';
    }
}

function showToast(message, type = 'success') {
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-2';
        document.body.appendChild(toastContainer);
    }
    
    const toast = document.createElement('div');
    const bgColor = type === 'success' ? 'bg-green-600' : type === 'error' ? 'bg-red-600' : 'bg-blue-600';
    toast.className = `${bgColor} text-white px-5 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-bounce`;
    toast.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i> ${message}`;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// Initialize enquiry system
document.addEventListener('DOMContentLoaded', () => {
    loadEnquiryFromStorage();
    window.openEnquiryModal = openEnquiryModal;
    window.closeEnquiryModal = closeEnquiryModal;
    window.removeFromEnquiry = removeFromEnquiry;
});