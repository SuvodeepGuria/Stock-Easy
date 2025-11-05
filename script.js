// --- FIREBASE AND AUTH SETUP (Using Mock Storage for Frontend Demo) ---
// IMPORTANT: For a real application, replace all localStorage usage with Firebase Firestore logic.
// However, per the instructions, since this is purely a frontend demo and Firestore setup is not provided
// for HTML-only context, we continue using window.location and localStorage for mock auth state.

// Utility to safely retrieve the current page name
// 
function getCurrentPage() {
    return window.location.pathname.split('/').pop();
}

// --- CORE UI INTERACTIVITY ---

document.addEventListener('DOMContentLoaded', function () {
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');

    // Mobile menu toggle
    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', function () {
            navMenu.classList.toggle('active');
            mobileToggle.classList.toggle('active');
            // Close profile dropdown if open
            const profileDropdown = document.getElementById("profileDropdown");
            if (profileDropdown) profileDropdown.style.display = "none";
        });
    }

    // Smooth scrolling for navigation links (mostly for index.html)
    const navLinks = document.querySelectorAll('a[href^="#"]');
    navLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);

            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add navbar background on scroll
    window.addEventListener('scroll', function () {
        const navbar = document.querySelector('.navbar');
        if (navbar) {
            if (window.scrollY > 50) {
                // Apply subtle translucent background with blur
                navbar.style.background = 'rgba(255, 255, 255, 0.95)';
                navbar.style.backdropFilter = 'blur(10px)';
            } else {
                // Return to solid white when at the top
                navbar.style.background = '#ffffff';
                navbar.style.backdropFilter = 'none';
            }
        }
    });

    // Initialize page-specific functionality
    initializePageLogic();
});

// --- AUTHENTICATION & PROFILE LOGIC ---

// Check login state and update UI
function updateAuthUI() {
    const loggedIn = localStorage.getItem("loggedIn") === "true";
    const authButtons = document.getElementById("auth-buttons");
    const profileSection = document.getElementById("profile-section");
    const profileBtn = document.getElementById("profileBtn");
    const profileDropdown = document.getElementById("profileDropdown");

    if (authButtons) authButtons.style.display = loggedIn ? "none" : "flex";
    if (profileSection) profileSection.style.display = loggedIn ? "block" : "none";

    // Profile dropdown toggle
    if (profileBtn && profileDropdown) {
        profileBtn.removeEventListener("click", toggleProfileDropdown); // Remove previous listener to prevent duplication
        profileBtn.addEventListener("click", toggleProfileDropdown);
    }
}

function toggleProfileDropdown() {
    const profileDropdown = document.getElementById("profileDropdown");
    if (profileDropdown) {
        profileDropdown.style.display =
            profileDropdown.style.display === "block" ? "none" : "block";
    }
}

function logout() {
    // In a real app, this would call a backend sign-out function
    localStorage.removeItem("loggedIn");
    // Simulate logging out
    window.location.href = "index.html";
}

// --- FORM VALIDATION UTILITIES ---

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePassword(password) {
    // Requires minimum 6 characters (as per project spec)
    return password.length >= 6;
}

function validateRequired(value) {
    return value.trim() !== '';
}

function showAlert(message, type = 'success') {
    // Clear previous alerts
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());

    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;

    const form = document.querySelector('form');
    // Find the closest card/form container to insert the alert
    const formCard = document.querySelector('.form-card');
    
    if (formCard) {
        formCard.insertBefore(alertDiv, formCard.firstChild);

        setTimeout(() => {
            alertDiv.remove();
        }, 5000);
    } else {
        console.error('Could not find form container to display alert.');
    }
}

// --- AUTH FORM HANDLERS (MOCK) ---

function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (!validateRequired(email) || !validateEmail(email)) {
        showAlert('Please enter a valid email address.', 'error');
        return;
    }

    if (!validateRequired(password) || !validatePassword(password)) {
        showAlert('Password must be at least 6 characters long.', 'error');
        return;
    }

    const submitBtn = document.querySelector('.form-submit');
    const originalText = submitBtn ? submitBtn.textContent : 'Login';
    if (submitBtn) {
        submitBtn.textContent = 'Signing In...';
        submitBtn.disabled = true;
    }

    // Simulate Admin Verification Check and Login (1.5s delay)
    setTimeout(() => {
        // Mock successful login state
        localStorage.setItem("loggedIn", "true");
        showAlert('Login successful! Redirecting to dashboard...', 'success');
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
            
        }, 1000); // 1 second for redirection
    }, 1500); // 1.5 second for API simulation
}

function handleRegister(event) {
    event.preventDefault();

    const formData = {
        shopName: document.getElementById('shopName').value,
        ownerName: document.getElementById('ownerName').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
        confirmPassword: document.getElementById('confirmPassword').value,
        aadharNumber: document.getElementById('aadharNumber').value, // Government ID
        certificateNumber: document.getElementById('certificateNumber').value,
        address: document.getElementById('address').value
    };

    // Validation
    const requiredFields = ['shopName', 'ownerName', 'email', 'password', 'confirmPassword', 'aadharNumber', 'certificateNumber', 'address'];
    
    for (const key of requiredFields) {
        if (!validateRequired(formData[key])) {
            showAlert(`${key.replace(/([A-Z])/g, ' $1').toLowerCase()} is required`, 'error');
            return;
        }
    }

    if (!validateEmail(formData.email)) {
        showAlert('Please enter a valid email address', 'error');
        return;
    }

    if (!validatePassword(formData.password)) {
        showAlert('Password must be at least 6 characters long (bcrypt-ready)', 'error');
        return;
    }

    if (formData.password !== formData.confirmPassword) {
        showAlert('Passwords do not match', 'error');
        return;
    }

    if (formData.aadharNumber.length !== 12 || isNaN(formData.aadharNumber)) {
        showAlert('Aadhar number (Government ID) must be 12 digits', 'error');
        return;
    }

    const submitBtn = document.querySelector('.form-submit');
    if (submitBtn) {
        submitBtn.textContent = 'Creating Account...';
        submitBtn.disabled = true;
    }

    // Simulate Registration and Admin Pending State (2s delay)
    setTimeout(() => {
        showAlert('Registration successful! Account pending verification by Admin.', 'success');
        
        // Clear form after successful submission simulation
        document.querySelector('form').reset();
        
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
    }, 2000);
}

// --- SALES PAGE LOGIC ---

// Mock stock data sorted by FEFO (First Expiry, First Out)
const MOCK_STOCK = [
    { name: 'Paracetamol 500mg', batch: 'B003', expiry: '2024-05-10', price: 120, stock: 50 }, // Expiring soonest
    { name: 'Paracetamol 500mg', batch: 'B001', expiry: '2024-06-15', price: 120, stock: 100 },
    { name: 'Paracetamol 650mg', batch: 'B002', expiry: '2024-07-20', price: 150, stock: 75 },
    { name: 'Amoxicillin 250mg', batch: 'A101', expiry: '2025-01-30', price: 210, stock: 90 },
    { name: 'Amoxicillin 250mg', batch: 'A102', expiry: '2025-03-01', price: 220, stock: 60 },
];

function searchMedicine() {
    const input = document.getElementById('medicineSearch');
    if (!input) return;
    
    const medicineName = input.value.toLowerCase();
    const suggestionsDiv = document.getElementById('medicineSuggestions');

    if (medicineName.length > 1 && suggestionsDiv) {
        const filteredSuggestions = MOCK_STOCK
            .filter(item => item.name.toLowerCase().includes(medicineName))
            // Sort by expiry date for FEFO
            .sort((a, b) => new Date(a.expiry) - new Date(b.expiry));

        let suggestionsHTML = '<div class="suggestions-list">';
        
        if (filteredSuggestions.length === 0) {
            suggestionsHTML += '<div class="suggestion-item" style="color: var(--error-color);">No stock found or expired.</div>';
        } else {
            filteredSuggestions.forEach(item => {
                const expiryDate = new Date(item.expiry);
                const isNearExpiry = (expiryDate.getTime() - Date.now()) < (30 * 24 * 60 * 60 * 1000); // Less than 30 days
                
                let expiryStyle = isNearExpiry ? 'style="color: var(--error-color); font-weight: 700;"' : '';
                let fefoLabel = (filteredSuggestions[0].batch === item.batch) ? '<span style="color: var(--primary-orange); font-weight: 700;"> (FEFO Priority)</span>' : '';

                suggestionsHTML += `
                    <div class="suggestion-item" onclick="selectMedicine('${item.name}', '${item.batch}', ${item.price}, ${item.stock}, '${item.expiry}')">
                        <strong>${item.name}</strong> - Batch: ${item.batch}
                        <span ${expiryStyle}>Expiry: ${item.expiry}</span> ${fefoLabel}
                        - Stock: ${item.stock} - ₹${item.price}
                    </div>
                `;
            });
        }
        
        suggestionsHTML += '</div>';
        suggestionsDiv.innerHTML = suggestionsHTML;
        suggestionsDiv.style.display = 'block';

    } else if (suggestionsDiv) {
        suggestionsDiv.style.display = 'none';
        // Clear selected details when input is cleared
        document.getElementById('selectedBatch').textContent = 'N/A';
        document.getElementById('unitPrice').textContent = '0.00';
        document.getElementById('stockAvailable').textContent = '0';
        document.getElementById('expiryDate').textContent = 'N/A';
        calculateTotal();
    }
}

function selectMedicine(name, batch, price, stock, expiry) {
    const suggestionsDiv = document.getElementById('medicineSuggestions');
    if (suggestionsDiv) suggestionsDiv.style.display = 'none';

    document.getElementById('medicineSearch').value = name;
    document.getElementById('selectedBatch').textContent = batch;
    document.getElementById('unitPrice').textContent = price.toFixed(2);
    document.getElementById('stockAvailable').textContent = stock;
    document.getElementById('expiryDate').textContent = expiry;
    document.getElementById('quantity').value = 1; // Default to 1

    calculateTotal();
}

function calculateTotal() {
    const quantity = parseInt(document.getElementById('quantity').value) || 0;
    const unitPrice = parseFloat(document.getElementById('unitPrice').textContent) || 0;
    const discount = parseFloat(document.getElementById('discount').value) || 0;
    const stock = parseInt(document.getElementById('stockAvailable').textContent) || 0;
    const totalAmountEl = document.getElementById('totalAmount');
    
    if (totalAmountEl) {
        if (quantity > stock) {
            totalAmountEl.textContent = 'ERROR: Out of Stock!';
            totalAmountEl.style.color = 'var(--error-color)';
            document.querySelector('.generate-bill-btn').disabled = true;
            return;
        } else {
            totalAmountEl.style.color = 'var(--primary-orange-dark)';
            document.querySelector('.generate-bill-btn').disabled = false;
        }

        const subtotal = quantity * unitPrice;
        const discountAmount = (subtotal * discount) / 100;
        const total = subtotal - discountAmount;

        totalAmountEl.textContent = total.toFixed(2);
    }
}

function generateBill() {
    const medicineName = document.getElementById('medicineSearch').value;
    const quantity = document.getElementById('quantity').value;
    const customerName = document.getElementById('customerName').value;
    const totalAmount = document.getElementById('totalAmount').textContent;
    
    if (totalAmount.startsWith('ERROR') || !medicineName || !quantity || !customerName) {
        showAlert('Please fill all fields and correct any stock errors.', 'error');
        return;
    }

    // Generate bill receipt in a new window/tab
    const billWindow = window.open('', '_blank');
    const billContent = `
        <html>
            <head>
                <title>Bill Receipt | StockEasy</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 30px; margin: 0; background: #f9f9f9;}
                    .receipt { max-width: 400px; margin: 0 auto; padding: 20px; border: 1px dashed #333; background: white; box-shadow: 0 0 10px rgba(0,0,0,0.1); }
                    .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #333; padding-bottom: 10px;}
                    .header h2 { margin: 0; color: #ff5722; font-size: 1.5rem; }
                    .details p { margin: 5px 0; font-size: 0.9rem; }
                    .item-table { width: 100%; border-collapse: collapse; margin-top: 15px; }
                    .item-table th, .item-table td { text-align: left; padding: 8px 0; border-bottom: 1px solid #eee; font-size: 0.9rem;}
                    .total-line { margin-top: 20px; border-top: 2px solid #333; padding-top: 10px; font-size: 1.1rem;}
                    .total-line span { float: right; font-weight: bold; }
                    .footer-note { margin-top: 30px; text-align: center; font-size: 0.85rem; color: #666; }
                </style>
            </head>
            <body>
                <div class="receipt">
                    <div class="header">
                        <h2>StockEasy Pharmacy</h2>
                        <p>Your Trusted Local Med Shop Partner</p>
                        <p>Date: ${new Date().toLocaleDateString()} | Time: ${new Date().toLocaleTimeString()}</p>
                    </div>
                    <div class="details">
                        <p><strong>Customer:</strong> ${customerName || 'Walk-in'}</p>
                        <p><strong>Bill ID:</strong> ${Math.random().toString(36).substring(2, 9).toUpperCase()}</p>
                    </div>
                    
                    <table class="item-table">
                        <thead>
                            <tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>${medicineName} (${document.getElementById('selectedBatch').textContent})</td>
                                <td>${quantity}</td>
                                <td>₹${document.getElementById('unitPrice').textContent}</td>
                                <td>₹${(parseFloat(document.getElementById('unitPrice').textContent) * quantity).toFixed(2)}</td>
                            </tr>
                        </tbody>
                    </table>

                    <div class="total-line">
                        Discount (${document.getElementById('discount').value}%): <span>- ₹${((parseFloat(document.getElementById('unitPrice').textContent) * quantity) - totalAmount).toFixed(2)}</span>
                    </div>
                    <div class="total-line" style="font-size: 1.4rem; color: #e64a19;">
                        NET PAYABLE: <span>₹${totalAmount}</span>
                    </div>

                    <div class="footer-note">
                        <p>Thank you for shopping with us!</p>
                        <p>StockEasy - FEFO Priority Sales</p>
                    </div>
                </div>
            </body>
        </html>
    `;

    billWindow.document.write(billContent);
    billWindow.document.close();
    // Use a small delay before printing to allow content to render
    setTimeout(() => {
        billWindow.print();
        billWindow.close();
    }, 500);
    
    // Simulate successful transaction logging
    showAlert('Bill generated successfully! Transaction logged.', 'success');
}


// --- PAGE INITIALIZER ---

function initializePageLogic() {
    updateAuthUI();

    const currentPage = getCurrentPage();

    switch (currentPage) {
        case 'login.html':
            const loginForm = document.querySelector('form');
            if (loginForm) {
                loginForm.addEventListener('submit', handleLogin);
            }
            break;

        case 'register.html':
            const registerForm = document.querySelector('form');
            if (registerForm) {
                registerForm.addEventListener('submit', handleRegister);
            }
            break;

        case 'sales.html':
            const medicineSearch = document.getElementById('medicineSearch');
            const quantityInput = document.getElementById('quantity');
            const discountInput = document.getElementById('discount');
            
            if (medicineSearch) {
                medicineSearch.addEventListener('input', searchMedicine);
            }
            if (quantityInput) {
                quantityInput.addEventListener('input', calculateTotal);
            }
            if (discountInput) {
                discountInput.addEventListener('input', calculateTotal);
            }
            // Bind generate bill button
            const billBtn = document.querySelector('.generate-bill-btn');
            if(billBtn) {
                billBtn.addEventListener('click', generateBill);
            }
            break;

        case 'profile.html':
            // Add handler for profile update/delete if needed
            break;
            
        case 'dashboard.html':
            // Call chart and data loading functions here
            break;
            
        default:
            // Generic page initializers
            break;
    }
}