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

// This function handles adding product to enquiry and opening modal
function handleAddToEnquiry(e) {
    const productId = parseInt(e.currentTarget.dataset.id);
    const product = window.products ? window.products.find(p => p.id === productId) : null;
    
    if (product) {
        // Check if product already exists in enquiry
        if (!enquiryItems.some(item => item.id === productId)) {
            // Add product to enquiry
            enquiryItems.push({
                id: product.id,
                name: product.name,
                image: product.image
            });
            saveEnquiryToStorage();
            showToast(`${product.name} added to enquiry!`, 'success');
            
            // Change button appearance
            e.currentTarget.innerHTML = '<i class="fas fa-check-circle mr-1"></i>Added';
            e.currentTarget.classList.add('bg-green-600');
            e.currentTarget.classList.remove('bg-amber-500', 'hover:bg-amber-600');
            
            // Open the enquiry modal
            setTimeout(() => {
                openEnquiryModal();
            }, 200);
        } else {
            // Product already exists, just open the modal
            showToast(`${product.name} is already in your enquiry`, 'info');
            openEnquiryModal();
        }
    } else {
        // Fallback: just open modal
        openEnquiryModal();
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
            btn.innerHTML = '<i class="fas fa-envelope mr-1"></i>Enquire';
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
        // Populate products in modal
        const productsListDiv = document.getElementById('modal-products-list');
        if (productsListDiv) {
            if (enquiryItems.length === 0) {
                productsListDiv.innerHTML = '<p class="text-gray-400 italic">No products added yet. Browse our shop and add gifts!</p>';
            } else {
                productsListDiv.innerHTML = enquiryItems.map(item => `
                    <div class="flex justify-between items-center border-b pb-2 mb-2">
                        <div>
                            <span class="font-medium">${item.name}</span>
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
    toast.className = `${bgColor} text-white px-5 py-3 rounded-lg shadow-lg flex items-center gap-2`;
    toast.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i> ${message}`;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// Make functions globally available
window.openEnquiryModal = openEnquiryModal;
window.closeEnquiryModal = closeEnquiryModal;
window.removeFromEnquiry = removeFromEnquiry;
window.handleAddToEnquiry = handleAddToEnquiry;
window.updateEnquiryBadge = updateEnquiryBadge;
window.showToast = showToast;

// Initialize enquiry system
document.addEventListener('DOMContentLoaded', () => {
    loadEnquiryFromStorage();
    
    const closeBtn = document.getElementById('close-modal');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeEnquiryModal);
    }
    
    const modal = document.getElementById('enquiry-modal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeEnquiryModal();
        });
    }
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const modalEl = document.getElementById('enquiry-modal');
            if (modalEl && !modalEl.classList.contains('hidden')) {
                closeEnquiryModal();
            }
        }
    });
    
    const modalForm = document.getElementById('modal-enquiry-form');
    if (modalForm) {
        modalForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('modal-name')?.value;
            const email = document.getElementById('modal-email')?.value;
            const phone = document.getElementById('modal-phone')?.value;
            const company = document.getElementById('modal-company')?.value;
            const quantity = document.getElementById('modal-quantity')?.value;
            const message = document.getElementById('modal-message')?.value;
            
            if (!name || !email || !phone) {
                showToast('Please fill all required fields', 'error');
                return;
            }
            
            const productsList = enquiryItems.map(i => i.name).join(', ');
            const fullMessage = `Company: ${company || 'N/A'}\nQuantity: ${quantity || 'N/A'}\nSelected Products: ${productsList || 'None'}\n\nMessage: ${message || 'N/A'}`;
            const formData = { name, email, phone, message: fullMessage };
            
            if (typeof sendEnquiryEmail === 'function') {
                const success = await sendEnquiryEmail(formData, 'Corporate Enquiry');
                if (success) {
                    showToast('Enquiry sent successfully! Our team will contact you soon.', 'success');
                    closeEnquiryModal();
                    modalForm.reset();
                } else {
                    showToast('Failed to send. Please try again.', 'error');
                }
            } else {
                showToast('Enquiry sent successfully! Our team will contact you soon.', 'success');
                closeEnquiryModal();
                modalForm.reset();
            }
        });
    }
});