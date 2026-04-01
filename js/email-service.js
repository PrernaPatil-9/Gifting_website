// EmailJS Configuration
// Sign up at https://www.emailjs.com/ and replace with your credentials
const EMAILJS_CONFIG = {
    PUBLIC_KEY: 'YOUR_EMAILJS_PUBLIC_KEY', // Replace with your actual key
    SERVICE_ID: 'YOUR_SERVICE_ID', // Replace with your service ID
    TEMPLATE_ID: 'YOUR_TEMPLATE_ID' // Replace with your template ID
};

// Initialize EmailJS
emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);

async function sendEnquiryEmail(formData, productsList) {
    const templateParams = {
        to_email: 'client@example.com', // Replace with client's email
        from_name: formData.name,
        from_email: formData.email,
        phone: formData.phone,
        message: formData.message || 'No additional message',
        products: productsList,
        enquiry_date: new Date().toLocaleString()
    };
    
    try {
        const response = await emailjs.send(
            EMAILJS_CONFIG.SERVICE_ID,
            EMAILJS_CONFIG.TEMPLATE_ID,
            templateParams
        );
        console.log('Email sent successfully:', response);
        return true;
    } catch (error) {
        console.error('Email send failed:', error);
        // Fallback to FormSubmit
        return await sendViaFormSubmit(formData, productsList);
    }
}

async function sendViaFormSubmit(formData, productsList) {
    const formEndpoint = 'https://formsubmit.co/ajax/YOUR_CLIENT_EMAIL@example.com'; // Replace with client email
    
    const payload = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message: `Products: ${productsList}\n\nAdditional Message: ${formData.message || 'N/A'}`,
        _subject: 'New Gift Enquiry - GiftHaven',
        _captcha: 'false'
    };
    
    try {
        const response = await fetch(formEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (response.ok) {
            console.log('FormSubmit success');
            return true;
        }
        throw new Error('FormSubmit failed');
    } catch (error) {
        console.error('All email methods failed:', error);
        return false;
    }
}

async function handleModalEnquirySubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('modal-name')?.value.trim();
    const email = document.getElementById('modal-email')?.value.trim();
    const phone = document.getElementById('modal-phone')?.value.trim();
    const message = document.getElementById('modal-message')?.value;
    
    if (!name || !email || !phone) {
        showToast('Please fill all required fields (*)', 'error');
        return;
    }
    
    if (enquiryItems.length === 0) {
        showToast('No products selected! Add gifts to your enquiry first.', 'error');
        return;
    }
    
    const productsList = enquiryItems.map(item => `${item.name} ($${item.price})`).join(', ');
    const formData = { name, email, phone, message };
    
    const success = await sendEnquiryEmail(formData, productsList);
    
    if (success) {
        showToast('Enquiry sent successfully! We will contact you soon.', 'success');
        // Optional: Clear enquiry after sending
        // enquiryItems = [];
        // saveEnquiryToStorage();
        const modal = document.getElementById('enquiry-modal');
        if (modal) {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }
        e.target.reset();
    } else {
        showToast('Failed to send enquiry. Please try again later.', 'error');
    }
}

// Contact form handler
document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const name = document.getElementById('contact-name')?.value;
            const email = document.getElementById('contact-email')?.value;
            const phone = document.getElementById('contact-phone')?.value;
            const message = document.getElementById('contact-message')?.value;
            
            if (!name || !email || !message) {
                showToast('Please fill all required fields', 'error');
                return;
            }
            
            const formData = { name, email, phone, message };
            const success = await sendEnquiryEmail(formData, 'Contact Form Message');
            
            if (success) {
                showToast('Message sent successfully!', 'success');
                contactForm.reset();
            } else {
                showToast('Failed to send message', 'error');
            }
        });
    }
});