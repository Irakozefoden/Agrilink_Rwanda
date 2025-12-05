// ==================== GLOBAL STATE ==================== 
let currentUser = null;
let currentUserType = null;
let userCart = [];
let userLanguage = 'en';
let userWishlist = [];
let userNotifications = [];
let recentSearches = [];
let commissionRate = 5;
let currentProductId = null;

// Language translations
const translations = {
    en: {
        home: 'Home',
        prices: 'Daily Prices',
        products: 'Products',
        jobs: 'Jobs',
        vendors: 'Vendors',
        about: 'About',
        login: 'Login',
        register: 'Register',
        vendor: 'Vendor',
        buyer: 'Buyer',
        supplier: 'Supplier'
    },
    rw: {
        home: 'Ahabanza',
        prices: 'Igiciro cy\'ubu',
        products: 'Ibicuruzwa',
        jobs: 'Akazi',
        vendors: 'Abacuruzi',
        about: 'Kumenyekanisha',
        login: 'Injira',
        register: 'Iyandikishe',
        vendor: 'Umucuruzi',
        buyer: 'Umuguzi',
        supplier: 'Umuranga'
    },
    sw: {
        home: 'Nyumbani',
        prices: 'Bei za Sasa',
        products: 'Bidhaa',
        jobs: 'Ajira',
        vendors: 'Wanunuzi',
        about: 'Kuhusu',
        login: 'Ingia',
        register: 'Jisajili',
        vendor: 'Mnunuzi',
        buyer: 'Mkopaji',
        supplier: 'Mtoaji'
    }
};

// ==================== INITIALIZATION ==================== 
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    checkAuthStatus();
    loadPrices();
    loadProducts();
    loadJobs();
    loadVendors();
});

function initializeEventListeners() {
    // Auth modal
    document.getElementById('loginBtn').addEventListener('click', openAuthModal);
    document.getElementById('registerBtn').addEventListener('click', openAuthModal);
    document.getElementById('closeModal').addEventListener('click', closeAuthModal);
    
    // Auth tabs
    document.getElementById('loginTab').addEventListener('click', function() {
        switchAuthTab('login');
    });
    document.getElementById('registerTab').addEventListener('click', function() {
        switchAuthTab('register');
    });

    // Auth forms
    document.getElementById('submitLogin').addEventListener('click', handleLogin);
    document.getElementById('submitRegister').addEventListener('click', handleRegister);

    // Vendor modal
    document.getElementById('vendorBtn').addEventListener('click', openVendorModal);
    document.getElementById('closeVendor').addEventListener('click', closeVendorModal);
    document.getElementById('addProductForm').addEventListener('submit', handleAddProduct);

    // Job modal
    document.getElementById('postJobBtn').addEventListener('click', openJobModal);
    document.getElementById('closeJob').addEventListener('click', closeJobModal);
    document.getElementById('jobForm').addEventListener('submit', handlePostJob);

    // Buyer modal
    document.getElementById('buyerBtn').addEventListener('click', function() {
        if (!currentUser) {
            openAuthModal();
        } else {
            document.location.hash = '#products';
        }
    });

    // Update prices button
    document.getElementById('updatePricesBtn').addEventListener('click', updatePrices);

    // Search and filter
    document.getElementById('searchInput').addEventListener('input', filterProducts);
    document.getElementById('categoryFilter').addEventListener('change', filterProducts);
    
    // Advanced filters
    document.getElementById('toggleFiltersBtn').addEventListener('click', function() {
        const advancedFilters = document.getElementById('advancedFilters');
        if (advancedFilters.style.display === 'none') {
            advancedFilters.style.display = 'flex';
            this.textContent = '- Advanced';
        } else {
            advancedFilters.style.display = 'none';
            this.textContent = '+ Advanced';
        }
    });
    
    document.getElementById('priceMin').addEventListener('input', filterProducts);
    document.getElementById('priceMax').addEventListener('input', filterProducts);
    document.getElementById('ratingFilter').addEventListener('change', filterProducts);

    // Cart
    if (document.getElementById('cartBtn')) {
        document.getElementById('cartBtn').addEventListener('click', openCartModal);
        document.getElementById('closeCart').addEventListener('click', closeCartModal);
        document.getElementById('checkoutBtn').addEventListener('click', handleCheckout);
        document.getElementById('continueShopping').addEventListener('click', closeCartModal);
    }

    // Notifications
    if (document.getElementById('notificationBtn')) {
        document.getElementById('notificationBtn').addEventListener('click', openNotificationsModal);
        document.getElementById('closeNotif').addEventListener('click', closeNotificationsModal);
    }

    // Reviews
    if (document.getElementById('closeReviews')) {
        document.getElementById('closeReviews').addEventListener('click', closeReviewsModal);
    }

    // Admin
    if (document.getElementById('closeAdmin')) {
        document.getElementById('closeAdmin').addEventListener('click', closeAdminModal);
    }

    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        const authModal = document.getElementById('authModal');
        const vendorModal = document.getElementById('vendorModal');
        const jobModal = document.getElementById('jobModal');
        const cartModal = document.getElementById('cartModal');
        const notificationsModal = document.getElementById('notificationsModal');
        const reviewsModal = document.getElementById('reviewsModal');
        const adminModal = document.getElementById('adminModal');
        
        if (event.target === authModal) {
            closeAuthModal();
        }
        if (event.target === vendorModal) {
            closeVendorModal();
        }
        if (event.target === jobModal) {
            closeJobModal();
        }
        if (event.target === cartModal) {
            closeCartModal();
        }
        if (event.target === notificationsModal) {
            closeNotificationsModal();
        }
        if (event.target === reviewsModal) {
            closeReviewsModal();
        }
        if (event.target === adminModal) {
            closeAdminModal();
        }
    });
}

// ==================== AUTHENTICATION ==================== 
function openAuthModal() {
    document.getElementById('authModal').classList.add('active');
    switchAuthTab('login');
}

function closeAuthModal() {
    document.getElementById('authModal').classList.remove('active');
}

function switchAuthTab(tab) {
    // Hide all forms
    document.getElementById('loginForm').classList.remove('active');
    document.getElementById('registerForm').classList.remove('active');
    
    // Deactivate all tabs
    document.querySelectorAll('.auth-tabs .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    if (tab === 'login') {
        document.getElementById('loginForm').classList.add('active');
        document.getElementById('loginTab').classList.add('active');
    } else {
        document.getElementById('registerForm').classList.add('active');
        document.getElementById('registerTab').classList.add('active');
    }
}

function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const userType = document.getElementById('userType').value;

    if (!email || !password) {
        alert('Please fill in all fields');
        return;
    }

    auth.signInWithEmailAndPassword(email, password)
        .then(userCredential => {
            currentUser = userCredential.user;
            currentUserType = userType;
            console.log('Login successful:', currentUser.email);
            
            // Store user type in localStorage
            localStorage.setItem('userType', userType);
            
            closeAuthModal();
            updateAuthUI();
            showNotification('Welcome back! 🎉', 'success');
        })
        .catch(error => {
            console.error('Login error:', error);
            showNotification('Login failed: ' + error.message, 'error');
        });
}

function handleRegister(e) {
    e.preventDefault();

    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const phone = document.getElementById('registerPhone').value.trim();
    const userType = document.getElementById('registerType').value;
    const district = document.getElementById('registerDistrict').value;

    if (!name || !email || !password || !phone || !district) {
        alert('Please fill in all fields');
        return;
    }

    if (password.length < 6) {
        alert('Password must be at least 6 characters');
        return;
    }

    auth.createUserWithEmailAndPassword(email, password)
        .then(userCredential => {
            currentUser = userCredential.user;
            currentUserType = userType;

            // Save user profile to Firestore
            db.collection('users').doc(currentUser.uid).set({
                uid: currentUser.uid,
                name: name,
                email: email,
                phone: phone,
                userType: userType,
                district: district,
                createdAt: new Date(),
                profileImage: '',
                rating: 0,
                totalSales: 0,
                products: []
            });

            console.log('Registration successful:', currentUser.email);
            localStorage.setItem('userType', userType);
            
            closeAuthModal();
            updateAuthUI();
            showNotification('Account created successfully! Welcome to Agrilink Rwanda 🌾', 'success');
        })
        .catch(error => {
            console.error('Registration error:', error);
            showNotification('Registration failed: ' + error.message, 'error');
        });
}

function checkAuthStatus() {
    auth.onAuthStateChanged(user => {
        if (user) {
            currentUser = user;
            currentUserType = localStorage.getItem('userType') || 'buyer';
            updateAuthUI();
            loadUserDashboard();
        } else {
            currentUser = null;
            updateAuthUI();
        }
    });
}

function updateAuthUI() {
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');

    if (currentUser) {
        loginBtn.textContent = 'Logout';
        loginBtn.onclick = handleLogout;
        registerBtn.style.display = 'none';
        
        // Show vendor dashboard button if vendor
        if (currentUserType === 'vendor') {
            document.getElementById('vendorBtn').textContent = 'My Dashboard';
        }
    } else {
        loginBtn.textContent = 'Login';
        loginBtn.onclick = openAuthModal;
        registerBtn.style.display = 'inline-block';
        registerBtn.textContent = 'Register';
        registerBtn.onclick = openAuthModal;
    }
}

function handleLogout() {
    auth.signOut().then(() => {
        currentUser = null;
        currentUserType = null;
        localStorage.removeItem('userType');
        updateAuthUI();
        showNotification('Logged out successfully', 'success');
    });
}

// ==================== VENDOR DASHBOARD ==================== 
function openVendorModal() {
    if (!currentUser) {
        alert('Please login as a vendor first');
        openAuthModal();
        return;
    }

    if (currentUserType !== 'vendor') {
        alert('Only vendors can access this feature');
        return;
    }

    document.getElementById('vendorModal').classList.add('active');
    switchVendorTab('products');
    loadVendorProducts();
}

function closeVendorModal() {
    document.getElementById('vendorModal').classList.remove('active');
}

function switchVendorTab(tab) {
    // Hide all tabs
    document.querySelectorAll('.vendor-tab').forEach(t => {
        t.classList.remove('active');
    });
    document.querySelectorAll('.vendor-tabs .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab
    document.getElementById('vendor' + tab.charAt(0).toUpperCase() + tab.slice(1)).classList.add('active');
    event.target.classList.add('active');
}

function handleAddProduct(e) {
    e.preventDefault();

    if (!currentUser || currentUserType !== 'vendor') {
        alert('Only vendors can add products');
        return;
    }

    const product = {
        vendorId: currentUser.uid,
        vendorEmail: currentUser.email,
        name: document.getElementById('productName').value.trim(),
        category: document.getElementById('productCategory').value,
        description: document.getElementById('productDescription').value.trim(),
        price: parseFloat(document.getElementById('productPrice').value),
        quantity: parseInt(document.getElementById('productQuantity').value),
        createdAt: new Date(),
        rating: 0,
        sold: 0,
        image: ''
    };

    // Handle image upload
    const imageFile = document.getElementById('productImage').files[0];
    if (imageFile) {
        const storageRef = storage.ref('products/' + Date.now() + '_' + imageFile.name);
        storageRef.put(imageFile).then(snapshot => {
            return snapshot.ref.getDownloadURL();
        }).then(url => {
            product.image = url;
            saveProductToFirestore(product);
        });
    } else {
        saveProductToFirestore(product);
    }
}

function saveProductToFirestore(product) {
    db.collection('products').add(product)
        .then(docRef => {
            console.log('Product added:', docRef.id);
            document.getElementById('addProductForm').reset();
            loadVendorProducts();
            showNotification('Product added successfully! Gura nonaha 🎉', 'success');
        })
        .catch(error => {
            console.error('Error adding product:', error);
            showNotification('Error adding product: ' + error.message, 'error');
        });
}

function loadVendorProducts() {
    if (!currentUser || currentUserType !== 'vendor') return;

    db.collection('products')
        .where('vendorId', '==', currentUser.uid)
        .get()
        .then(querySnapshot => {
            let html = '';
            querySnapshot.forEach(doc => {
                const product = doc.data();
                html += `
                    <div class="vendor-product-item">
                        <div>
                            <h4>${product.name}</h4>
                            <p>${product.category} • ${product.quantity} in stock</p>
                        </div>
                        <div>
                            <p><strong>${product.price.toLocaleString()} RWF</strong></p>
                            <button onclick="deleteProduct('${doc.id}')" class="btn-secondary" style="padding: 8px 12px; font-size: 0.9rem;">Delete</button>
                        </div>
                    </div>
                `;
            });
            document.getElementById('myProductsList').innerHTML = html || '<p>No products yet. Add your first product!</p>';
        });
}

function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        db.collection('products').doc(productId).delete()
            .then(() => {
                showNotification('Product deleted', 'success');
                loadVendorProducts();
                loadProducts();
            })
            .catch(error => {
                showNotification('Error deleting product: ' + error.message, 'error');
            });
    }
}

function loadUserDashboard() {
    if (currentUserType === 'vendor') {
        // Load vendor-specific data
        loadVendorProducts();
    }
}

// ==================== PRODUCTS ==================== 
function loadProducts() {
    db.collection('products')
        .orderBy('createdAt', 'desc')
        .limit(20)
        .get()
        .then(querySnapshot => {
            displayProducts(querySnapshot);
        })
        .catch(error => {
            console.error('Error loading products:', error);
            document.getElementById('productsGrid').innerHTML = '<p>Error loading products</p>';
        });
}

function displayProducts(querySnapshot) {
    let html = '';
    
    if (querySnapshot.empty) {
        html = '<p style="grid-column: 1/-1; text-align: center; padding: 40px;">No products available yet</p>';
    } else {
        querySnapshot.forEach(doc => {
            const product = doc.data();
            const emoji = getCategoryEmoji(product.category);
            
            html += `
                <div class="product-card">
                    <div class="product-image">${emoji || '🌾'}</div>
                    <div class="product-info">
                        <span class="product-category">${product.category}</span>
                        <h3 class="product-name">${product.name}</h3>
                        <p class="product-vendor">${product.vendorEmail}</p>
                        <p class="product-description">${product.description}</p>
                        <p class="product-price">${product.price.toLocaleString()} RWF/kg</p>
                        <p class="product-stock">Stock: ${product.quantity} available</p>
                        <div class="product-actions">
                            <button class="btn-buy" onclick="addToCart('${doc.id}', '${product.name}', ${product.price})">Gura nonaha</button>
                            <button class="btn-cart" onclick="contactVendor('${product.vendorEmail}')">Contact</button>
                        </div>
                    </div>
                </div>
            `;
        });
    }
    
    document.getElementById('productsGrid').innerHTML = html;
}

function getCategoryEmoji(category) {
    const emojis = {
        'vegetables': '🥬',
        'fruits': '🍎',
        'grains': '🌾',
        'coffee': '☕',
        'seeds': '🌱'
    };
    return emojis[category] || '🛒';
}

function filterProducts() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;

    let query = db.collection('products');

    if (category) {
        query = query.where('category', '==', category);
    }

    query.get().then(querySnapshot => {
        let filtered = [];
        querySnapshot.forEach(doc => {
            const product = doc.data();
            if (search === '' || product.name.toLowerCase().includes(search) || 
                product.description.toLowerCase().includes(search)) {
                filtered.push(doc);
            }
        });

        const filteredSnapshot = {
            empty: filtered.length === 0,
            forEach: function(callback) {
                filtered.forEach(callback);
            }
        };

        displayProducts(filteredSnapshot);
    });
}

function addToCart(productId, productName, price) {
    if (!currentUser) {
        alert('Please login to buy products');
        openAuthModal();
        return;
    }

    // Check if product already in cart
    const existingItem = userCart.find(item => item.productId === productId);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        userCart.push({
            productId: productId,
            name: productName,
            price: price,
            quantity: 1
        });
    }

    updateCartUI();
    showNotification(`${productName} added to cart! 🛒`, 'success');
}

function contactVendor(vendorEmail) {
    const message = `Hi, I'm interested in your products. Can we discuss?`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
}

// ==================== DAILY PRICES ==================== 
function loadPrices() {
    db.collection('prices')
        .orderBy('date', 'desc')
        .limit(5)
        .get()
        .then(querySnapshot => {
            if (querySnapshot.empty) {
                loadDefaultPrices();
            } else {
                displayPrices(querySnapshot);
            }
        })
        .catch(error => {
            console.error('Error loading prices:', error);
            loadDefaultPrices();
        });
}

function loadDefaultPrices() {
    const defaultPrices = [
        { crop: 'Coffee (Arabica)', priceMin: 2800, priceMax: 3200, district: 'Gicumbi', date: new Date() },
        { crop: 'Irish Potatoes', priceMin: 650, priceMax: 850, district: 'Musanze', date: new Date() },
        { crop: 'Avocado (Hass)', priceMin: 1200, priceMax: 1800, district: 'Kamonyi', date: new Date() },
        { crop: 'Maize', priceMin: 480, priceMax: 620, district: 'Eastern Province', date: new Date() },
        { crop: 'Beans (Mixed)', priceMin: 900, priceMax: 1200, district: 'Kigali Market', date: new Date() }
    ];

    defaultPrices.forEach(price => {
        db.collection('prices').add(price);
    });

    console.log('Default prices loaded');
}

function displayPrices(querySnapshot) {
    let html = '';
    querySnapshot.forEach(doc => {
        const price = doc.data();
        html += `
            <tr>
                <td>${price.crop}</td>
                <td>${price.priceMin.toLocaleString()} – ${price.priceMax.toLocaleString()}</td>
                <td>${price.district}</td>
                <td><span class="time-ago">${getTimeAgo(price.date)}</span></td>
            </tr>
        `;
    });
    document.getElementById('pricesList').innerHTML = html;
}

function updatePrices() {
    // In production, this would integrate with a real price API
    // For now, we'll create a simple update
    alert('Prices updated! Check back regularly for the latest market rates.');
    loadPrices();
}

// ==================== JOBS ==================== 
function loadJobs() {
    db.collection('jobs')
        .orderBy('createdAt', 'desc')
        .limit(10)
        .get()
        .then(querySnapshot => {
            displayJobs(querySnapshot);
        })
        .catch(error => {
            console.error('Error loading jobs:', error);
            document.getElementById('jobsList').innerHTML = '<p>Error loading jobs</p>';
        });
}

function displayJobs(querySnapshot) {
    let html = '';
    
    if (querySnapshot.empty) {
        html = '<p style="text-align: center; padding: 40px;">No jobs posted yet. Be the first to post a job opportunity!</p>';
    } else {
        querySnapshot.forEach(doc => {
            const job = doc.data();
            html += `
                <div class="job-card">
                    <div class="job-header">
                        <h3 class="job-title">${job.title}</h3>
                        <span class="job-type">${job.type}</span>
                    </div>
                    <div class="job-meta">
                        <span>📍 ${job.location}</span>
                        <span>👤 Posted by ${job.postedBy}</span>
                        <span>⏰ ${getTimeAgo(job.createdAt)}</span>
                    </div>
                    <p class="job-description">${job.description}</p>
                    ${job.salary ? `<p class="job-salary">${job.salary.toLocaleString()} RWF</p>` : ''}
                    <div class="job-actions">
                        <button class="btn-apply" onclick="applyForJob('${doc.id}')">Apply Now</button>
                        <button class="btn-share" onclick="shareJob('${job.title}')">Share</button>
                    </div>
                </div>
            `;
        });
    }
    
    document.getElementById('jobsList').innerHTML = html;
}

function openJobModal() {
    if (!currentUser) {
        alert('Please login to post a job');
        openAuthModal();
        return;
    }

    document.getElementById('jobModal').classList.add('active');
}

function closeJobModal() {
    document.getElementById('jobModal').classList.remove('active');
}

function handlePostJob(e) {
    e.preventDefault();

    if (!currentUser) {
        alert('Please login to post a job');
        return;
    }

    const job = {
        title: document.getElementById('jobTitle').value.trim(),
        type: document.getElementById('jobType').value,
        description: document.getElementById('jobDescription').value.trim(),
        salary: document.getElementById('jobSalary').value ? parseInt(document.getElementById('jobSalary').value) : null,
        location: document.getElementById('jobLocation').value,
        postedBy: currentUser.email,
        createdAt: new Date(),
        applicants: []
    };

    db.collection('jobs').add(job)
        .then(docRef => {
            console.log('Job posted:', docRef.id);
            document.getElementById('jobForm').reset();
            closeJobModal();
            loadJobs();
            showNotification('Job posted successfully! 💼', 'success');
        })
        .catch(error => {
            console.error('Error posting job:', error);
            showNotification('Error posting job: ' + error.message, 'error');
        });
}

function applyForJob(jobId) {
    if (!currentUser) {
        alert('Please login to apply for jobs');
        openAuthModal();
        return;
    }

    db.collection('jobs').doc(jobId).update({
        applicants: firebase.firestore.FieldValue.arrayUnion(currentUser.email)
    }).then(() => {
        showNotification('Application submitted! Good luck! 🍀', 'success');
    }).catch(error => {
        showNotification('Error applying for job: ' + error.message, 'error');
    });
}

function shareJob(jobTitle) {
    const text = `Check out this job opportunity on Agrilink Rwanda: ${jobTitle}`;
    const url = window.location.href;
    
    if (navigator.share) {
        navigator.share({
            title: 'Agrilink Rwanda Job',
            text: text,
            url: url
        });
    } else {
        // Fallback: Copy to clipboard
        const fullText = `${text} ${url}`;
        navigator.clipboard.writeText(fullText);
        showNotification('Job link copied to clipboard! 📋', 'success');
    }
}

// ==================== VENDORS ==================== 
function loadVendors() {
    db.collection('users')
        .where('userType', '==', 'vendor')
        .limit(8)
        .get()
        .then(querySnapshot => {
            displayVendors(querySnapshot);
        })
        .catch(error => {
            console.error('Error loading vendors:', error);
            document.getElementById('vendorsGrid').innerHTML = '<p>Error loading vendors</p>';
        });
}

function displayVendors(querySnapshot) {
    let html = '';
    
    if (querySnapshot.empty) {
        html = '<p style="grid-column: 1/-1; text-align: center; padding: 40px;">No vendors available yet</p>';
    } else {
        querySnapshot.forEach(doc => {
            const vendor = doc.data();
            const stars = '⭐'.repeat(Math.round(vendor.rating || 0));
            
            html += `
                <div class="vendor-card">
                    <div class="vendor-avatar">👨‍🌾</div>
                    <div class="vendor-info">
                        <h3 class="vendor-name">${vendor.name}</h3>
                        <p class="vendor-type">${vendor.userType}</p>
                        <p class="vendor-rating">${stars || '⭐⭐⭐'}</p>
                        <p class="vendor-location">📍 ${vendor.district || 'Rwanda'}</p>
                        <p class="vendor-products">Products: ${vendor.totalSales || 0}</p>
                        <button onclick="contactVendor('${vendor.email}')">Contact Vendor</button>
                    </div>
                </div>
            `;
        });
    }
    
    document.getElementById('vendorsGrid').innerHTML = html;
}

// ==================== UTILITIES ==================== 
function getTimeAgo(date) {
    if (!date) return 'Just now';
    
    const now = new Date();
    const diffMs = now - (date.toDate ? date.toDate() : new Date(date));
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toDate ? date.toDate().toLocaleDateString() : new Date(date).toLocaleDateString();
}

function showNotification(message, type = 'info') {
    // Create a simple notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 5px;
        color: white;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        font-weight: 600;
    `;

    if (type === 'success') {
        notification.style.backgroundColor = '#27ae60';
    } else if (type === 'error') {
        notification.style.backgroundColor = '#e74c3c';
    } else {
        notification.style.backgroundColor = '#3498db';
    }

    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function setLanguage(lang) {
    userLanguage = lang;
    console.log('Language changed to:', lang);
    showNotification('Language changed to ' + (lang === 'rw' ? 'Kinyarwanda' : lang === 'sw' ? 'Swahili' : 'English'), 'success');
    // In production, you would reload translations throughout the page
}

// ==================== CART SYSTEM ==================== 
function openCartModal() {
    document.getElementById('cartModal').classList.add('active');
    displayCart();
}

function closeCartModal() {
    document.getElementById('cartModal').classList.remove('active');
}

function updateCartUI() {
    const cartBtn = document.getElementById('cartBtn');
    const cartCount = document.getElementById('cartCount');
    if (userCart.length > 0) {
        cartBtn.style.display = 'inline-block';
        cartCount.textContent = userCart.length;
    } else {
        cartBtn.style.display = 'none';
    }
}

function displayCart() {
    let html = '';
    let subtotal = 0;
    
    if (userCart.length === 0) {
        html = '<p style="text-align: center; padding: 40px;">Your cart is empty</p>';
    } else {
        userCart.forEach((item, index) => {
            subtotal += item.price * (item.quantity || 1);
            html += `
                <div class="cart-item" style="display: flex; justify-content: space-between; align-items: center; padding: 15px; background: #f5f5f5; margin: 10px 0; border-radius: 5px;">
                    <div>
                        <h4>${item.name}</h4>
                        <p>Qty: <input type="number" value="${item.quantity || 1}" min="1" onchange="updateCartQuantity(${index}, this.value)" style="width: 50px; padding: 5px;"></p>
                    </div>
                    <div style="text-align: right;">
                        <p><strong>${(item.price * (item.quantity || 1)).toLocaleString()} RWF</strong></p>
                        <button onclick="removeFromCart(${index})" class="btn-secondary" style="padding: 5px 10px; font-size: 0.85rem;">Remove</button>
                    </div>
                </div>
            `;
        });
    }
    
    document.getElementById('cartItems').innerHTML = html;
    
    const commission = Math.round(subtotal * (commissionRate / 100));
    const total = subtotal + commission;
    
    document.getElementById('subtotal').textContent = subtotal.toLocaleString() + ' RWF';
    document.getElementById('commission').textContent = commission.toLocaleString() + ' RWF';
    document.getElementById('total').textContent = total.toLocaleString() + ' RWF';
}

function updateCartQuantity(index, newQty) {
    if (newQty > 0) {
        userCart[index].quantity = parseInt(newQty);
        displayCart();
    }
}

function removeFromCart(index) {
    userCart.splice(index, 1);
    displayCart();
    updateCartUI();
}

function handleCheckout() {
    if (userCart.length === 0) {
        alert('Your cart is empty');
        return;
    }
    
    if (!currentUser) {
        alert('Please login to proceed');
        closeCartModal();
        openAuthModal();
        return;
    }
    
    alert('Payment processing... In production, this would connect to Flutterwave');
    // Record order in Firestore
    const order = {
        buyerId: currentUser.uid,
        buyerEmail: currentUser.email,
        items: userCart,
        subtotal: parseFloat(document.getElementById('subtotal').textContent),
        commission: parseFloat(document.getElementById('commission').textContent),
        total: parseFloat(document.getElementById('total').textContent),
        status: 'pending',
        createdAt: new Date()
    };
    
    db.collection('orders').add(order).then(() => {
        showNotification('Order placed successfully! Payment processing...', 'success');
        userCart = [];
        updateCartUI();
        closeCartModal();
        loadProducts();
    });
}

// ==================== WISHLIST/FAVORITES ==================== 
function toggleWishlist(productId, button) {
    if (!currentUser) {
        alert('Please login to add to wishlist');
        return;
    }
    
    const index = userWishlist.indexOf(productId);
    if (index > -1) {
        userWishlist.splice(index, 1);
        button.style.opacity = '0.5';
        showNotification('Removed from wishlist', 'info');
    } else {
        userWishlist.push(productId);
        button.style.opacity = '1';
        showNotification('Added to wishlist! ❤️', 'success');
    }
}

// ==================== REVIEWS & RATINGS ==================== 
function openReviews(productId) {
    currentProductId = productId;
    document.getElementById('reviewsModal').classList.add('active');
    loadProductReviews(productId);
}

function closeReviewsModal() {
    document.getElementById('reviewsModal').classList.remove('active');
    currentProductId = null;
}

function loadProductReviews(productId) {
    db.collection('reviews')
        .where('productId', '==', productId)
        .get()
        .then(querySnapshot => {
            let html = '';
            if (querySnapshot.empty) {
                html = '<p>No reviews yet. Be the first to review!</p>';
            } else {
                querySnapshot.forEach(doc => {
                    const review = doc.data();
                    const stars = '⭐'.repeat(review.rating);
                    html += `
                        <div style="padding: 15px; background: #f5f5f5; margin: 10px 0; border-radius: 5px;">
                            <p><strong>${review.userName}</strong> ${stars}</p>
                            <p>${review.text}</p>
                            <p style="font-size: 0.85rem; color: #7f8c8d;">${getTimeAgo(review.createdAt)}</p>
                        </div>
                    `;
                });
            }
            document.getElementById('reviewsList').innerHTML = html;
        });
}

// Handle review form submission
if (document.getElementById('reviewForm')) {
    document.getElementById('reviewForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (!currentUser || !currentProductId) {
            alert('Please login and select a product');
            return;
        }
        
        const rating = parseInt(document.getElementById('ratingValue').value);
        const text = document.getElementById('reviewText').value;
        
        if (!rating || !text) {
            alert('Please provide a rating and review');
            return;
        }
        
        db.collection('reviews').add({
            productId: currentProductId,
            userId: currentUser.uid,
            userName: currentUser.email.split('@')[0],
            rating: rating,
            text: text,
            createdAt: new Date()
        }).then(() => {
            showNotification('Review posted successfully!', 'success');
            document.getElementById('reviewForm').reset();
            document.getElementById('ratingValue').value = '';
            loadProductReviews(currentProductId);
        });
    });
}

// Star rating buttons
document.querySelectorAll('.star').forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.preventDefault();
        const rating = this.getAttribute('data-rating');
        document.getElementById('ratingValue').value = rating;
        document.querySelectorAll('.star').forEach(b => b.style.opacity = '0.5');
        for (let i = 0; i < rating; i++) {
            document.querySelectorAll('.star')[i].style.opacity = '1';
        }
    });
});

// ==================== NOTIFICATIONS ==================== 
function openNotificationsModal() {
    document.getElementById('notificationsModal').classList.add('active');
    loadNotifications();
}

function closeNotificationsModal() {
    document.getElementById('notificationsModal').classList.remove('active');
}

function loadNotifications() {
    let html = '';
    if (userNotifications.length === 0) {
        html = '<p>No notifications</p>';
    } else {
        userNotifications.forEach(notif => {
            html += `
                <div style="padding: 15px; background: #f0f9f5; margin: 10px 0; border-left: 4px solid #2ecc71; border-radius: 5px;">
                    <p><strong>${notif.title}</strong></p>
                    <p>${notif.message}</p>
                    <p style="font-size: 0.85rem; color: #7f8c8d;">${getTimeAgo(notif.createdAt)}</p>
                </div>
            `;
        });
    }
    document.getElementById('notificationsList').innerHTML = html;
}

function addNotification(title, message) {
    userNotifications.unshift({
        title: title,
        message: message,
        createdAt: new Date()
    });
    
    const notifCount = document.getElementById('notifCount');
    if (notifCount) {
        notifCount.textContent = userNotifications.length;
    }
}

// ==================== ADMIN DASHBOARD ==================== 
function openAdminModal() {
    // Check if user is admin
    if (!currentUser) {
        alert('Please login');
        return;
    }
    
    // In production, verify admin role from Firestore
    document.getElementById('adminModal').classList.add('active');
    loadAdminStats();
}

function closeAdminModal() {
    document.getElementById('adminModal').classList.remove('active');
}

function switchAdminTab(tab) {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.admin-tabs .tab-btn').forEach(b => b.classList.remove('active'));
    
    document.getElementById('admin' + tab.charAt(0).toUpperCase() + tab.slice(1)).classList.add('active');
    event.target.classList.add('active');
}

function loadAdminStats() {
    // Load user count
    db.collection('users').get().then(snap => {
        document.getElementById('totalUsers').textContent = snap.size;
    });
    
    // Load product count
    db.collection('products').get().then(snap => {
        document.getElementById('totalProducts').textContent = snap.size;
    });
    
    // Load sales data
    db.collection('orders').where('status', '==', 'completed').get().then(snap => {
        let total = 0;
        snap.forEach(doc => {
            total += doc.data().total || 0;
        });
        document.getElementById('totalSales').textContent = total.toLocaleString() + ' RWF';
        document.getElementById('platformCommission').textContent = Math.round(total * commissionRate / 100).toLocaleString() + ' RWF';
    });
}

function updateSettings() {
    commissionRate = parseFloat(document.getElementById('commissionRate').value);
    showNotification('Settings updated!', 'success');
}

// ==================== SEARCH HISTORY ==================== 
function saveSearchHistory(query) {
    if (!recentSearches.includes(query)) {
        recentSearches.unshift(query);
        if (recentSearches.length > 5) {
            recentSearches.pop();
        }
    }
    displayRecentSearches();
}

function displayRecentSearches() {
    if (recentSearches.length === 0) return;
    
    let html = '<div style="padding: 10px 0;"><strong>Recent Searches:</strong> ';
    recentSearches.forEach(search => {
        html += `<button onclick="document.getElementById('searchInput').value='${search}'; filterProducts();" style="background: #f0f0f0; border: 1px solid #bdc3c7; padding: 5px 10px; margin: 5px; border-radius: 5px; cursor: pointer;">${search}</button>`;
    });
    html += '</div>';
    
    const container = document.getElementById('recentSearches');
    if (container) {
        container.innerHTML = html;
    }
}

// Update filterProducts to save search history
const originalFilterProducts = filterProducts;
filterProducts = function() {
    const search = document.getElementById('searchInput').value;
    if (search) saveSearchHistory(search);
    originalFilterProducts();
};

// ==================== ECOSYSTEM FEATURES (8 New Features) ====================

// 1. WEATHER & CROP CALENDAR
function initWeatherWidget() {
    const weatherWidget = document.getElementById('weatherWidget');
    if (weatherWidget) {
        // Simulate weather data (in production, integrate real API like OpenWeatherMap)
        const districts = ['Kigali', 'Gicumbi', 'Musanze', 'Kamonyi'];
        const currentDistrict = districts[Math.floor(Math.random() * districts.length)];
        
        weatherWidget.innerHTML = `
            <p style="font-size: 2rem; margin: 10px 0;">☀️</p>
            <p><strong>Location:</strong> ${currentDistrict}, Rwanda</p>
            <p><strong>Today:</strong> Partly Cloudy, 24°C</p>
            <p><strong>Tomorrow:</strong> Light Rain, 22°C (40mm)</p>
            <p><strong>Next 3 Days:</strong> Good planting conditions 🌱</p>
        `;
    }
}

document.getElementById('cropCalendarBtn')?.addEventListener('click', function() {
    document.getElementById('cropCalendarModal').classList.add('active');
});

// 2. COOPERATIVE DIRECTORY
document.getElementById('coopDirectoryBtn')?.addEventListener('click', function() {
    document.getElementById('coopDirectoryModal').classList.add('active');
});

function searchCooperatives() {
    const search = document.getElementById('coopSearch')?.value.toLowerCase();
    const district = document.getElementById('coopDistrict')?.value;
    
    // Mock cooperative data
    const cooperatives = [
        { name: 'Kigali Farmers Cooperative', district: 'Kigali', members: 250, focus: 'Vegetables & Fruits', phone: '0788-123-456' },
        { name: 'Gicumbi Coffee Growers', district: 'Gicumbi', members: 180, focus: 'Coffee', phone: '0788-234-567' },
        { name: 'Musanze Potato Farmers', district: 'Musanze', members: 320, focus: 'Potatoes', phone: '0788-345-678' },
        { name: 'Kamonyi Multi-Purpose Coop', district: 'Kamonyi', members: 150, focus: 'Mixed crops', phone: '0788-456-789' }
    ];
    
    let filtered = cooperatives;
    if (search) {
        filtered = filtered.filter(c => c.name.toLowerCase().includes(search) || c.focus.toLowerCase().includes(search));
    }
    if (district && district !== 'All Districts') {
        filtered = filtered.filter(c => c.district === district);
    }
    
    const coopList = document.getElementById('coopList');
    if (coopList) {
        coopList.innerHTML = filtered.length === 0 ? '<p>No cooperatives found</p>' : filtered.map(c => `
            <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 10px 0;">
                <p><strong>${c.name}</strong></p>
                <p>📍 ${c.district} | ${c.members}+ members | ${c.focus}</p>
                <p>📞 ${c.phone}</p>
                <button class="btn-secondary" onclick="alert('Cooperative membership request submitted!')">Request Membership</button>
            </div>
        `).join('');
    }
}

document.getElementById('coopSearch')?.addEventListener('input', searchCooperatives);
document.getElementById('coopDistrict')?.addEventListener('change', searchCooperatives);

// 3. EXPORT GUIDE & CERTIFICATION
document.getElementById('exportGuideBtn')?.addEventListener('click', function() {
    document.getElementById('exportGuideModal').classList.add('active');
});

// 4. AGRONOMY EXPERT HUB
document.getElementById('bestPracticesBtn')?.addEventListener('click', function() {
    document.getElementById('bestPracticesModal').classList.add('active');
});

document.getElementById('expertHubBtn')?.addEventListener('click', function() {
    const question = prompt('Ask our agricultural experts (farmers sharing knowledge):');
    if (question) {
        alert('Your question has been posted! An expert will answer within 24 hours.');
        addNotification('Expert Question Posted', `Your question: "${question}" is now visible to our expert network.`);
    }
});

// 5. INPUT MARKETPLACE
document.getElementById('inputsMarketplaceBtn')?.addEventListener('click', function() {
    alert('Agricultural inputs marketplace coming soon!\n\n✓ Certified seeds\n✓ Quality fertilizers\n✓ Equipment rental');
});

document.getElementById('transportRequestBtn')?.addEventListener('click', function() {
    const origin = prompt('Pickup location:', 'Your farm/warehouse');
    const destination = prompt('Delivery location:', 'Market/buyer location');
    if (origin && destination) {
        alert(`Transport request created:\nFrom: ${origin}\nTo: ${destination}\n\nEstimated cost: 2,000-5,000 RWF/km\nWill contact you shortly.`);
    }
});

// 6. PRICE CHARTS & TRENDS
document.getElementById('priceChartBtn')?.addEventListener('click', function() {
    document.getElementById('priceChartsModal').classList.add('active');
});

document.getElementById('priceChartCrop')?.addEventListener('change', function() {
    // Update chart data based on selected crop
    const crop = this.value;
    const priceRanges = {
        'Coffee (Arabica)': '2,800 – 3,200',
        'Irish Potatoes': '650 – 850',
        'Avocado': '1,200 – 1,800',
        'Maize': '480 – 620',
        'Beans': '900 – 1,200'
    };
    showNotification(`Price history loaded for ${crop}: ${priceRanges[crop]} RWF/kg`, 'info');
});

// 7. PRICE PREDICTION AI
document.getElementById('pricePredictor')?.addEventListener('click', function() {
    document.getElementById('pricePredictorModal').classList.add('active');
});

document.getElementById('predictCrop')?.addEventListener('change', function() {
    const crop = this.value;
    const predictions = {
        'Coffee (Arabica)': '⬆️ Rising - WAIT 2-3 weeks (best price)',
        'Irish Potatoes': '➡️ Stable - Sell now or next week',
        'Avocado': '⬆️ Rising - WAIT for peak season',
        'Maize': '⬇️ Falling - SELL SOON',
        'Beans': '⬆️ Rising - WAIT 1-2 weeks'
    };
    alert(`${crop} Price Prediction:\n\n${predictions[crop]}`);
});

// 8. INTERNATIONAL COMMODITY PRICES
document.getElementById('intlPrices')?.addEventListener('click', function() {
    document.getElementById('intlPricesModal').classList.add('active');
});

// ======================== KYC/AML COMPLIANCE SYSTEM ========================

// KYC Status Tracking
let kycStatus = {
    isVerified: false,
    documents: {
        idDocument: false,
        businessDoc: false,
        taxCert: false,
        addressProof: false
    },
    submissionDate: null,
    verificationDate: null,
    status: 'not_submitted' // not_submitted, pending, approved, rejected
};

function submitKYCDocuments() {
    const hasAllFiles = document.getElementById('idDocument').files.length > 0 &&
                       document.getElementById('businessDoc').files.length > 0 &&
                       document.getElementById('taxCert').files.length > 0 &&
                       document.getElementById('addressProof').files.length > 0;
    
    if (!hasAllFiles) {
        addNotification('❌ Please upload all required documents', 'error');
        return;
    }

    kycStatus.documents.idDocument = true;
    kycStatus.documents.businessDoc = true;
    kycStatus.documents.taxCert = true;
    kycStatus.documents.addressProof = true;
    kycStatus.status = 'pending';
    kycStatus.submissionDate = new Date();

    addNotification('✅ Documents submitted for verification! We will review within 3-5 business days.', 'success');
    updateKYCDisplay();
    
    // Simulate auto-approval after delay
    setTimeout(() => {
        kycStatus.status = 'approved';
        kycStatus.isVerified = true;
        kycStatus.verificationDate = new Date();
        addNotification('🎉 KYC Verification Approved! You now have Verified Seller badge.', 'success');
        updateKYCDisplay();
    }, 3000);
}

function updateKYCDisplay() {
    const kycDiv = document.getElementById('kycStatus');
    let statusHTML = '';

    if (kycStatus.status === 'not_submitted') {
        statusHTML = '<div class="warning-box">⚠️ Your account is not yet KYC verified. Complete verification to unlock premium seller features and build customer trust.</div>';
    } else if (kycStatus.status === 'pending') {
        statusHTML = '<div class="info-box">⏳ Your KYC documents are under review. Check back in 3-5 business days. You can still sell but with limited features.</div>';
    } else if (kycStatus.status === 'approved') {
        statusHTML = '<div class="success-box">✅ KYC Verified! <strong>Status: Verified Seller</strong><br>You now have access to premium features and higher transaction limits.</div>';
    }

    kycDiv.innerHTML = statusHTML;
}

// ======================== CALL CENTER INTEGRATION ========================

let phoneOrders = [];

function switchCallCenterTab(tab) {
    const tabs = document.querySelectorAll('.call-center-tab');
    tabs.forEach(t => t.classList.remove('active'));
    document.getElementById('cc' + tab.charAt(0).toUpperCase() + tab.slice(1)).classList.add('active');
}

document.getElementById('callCenterOrderForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const order = {
        id: 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
        name: document.getElementById('ccName').value,
        phone: document.getElementById('ccPhone').value,
        product: document.getElementById('ccProduct').value,
        quantity: document.getElementById('ccQuantity').value,
        payment: document.getElementById('ccPayment').value,
        address: document.getElementById('ccAddress').value,
        date: new Date(),
        status: 'confirmed'
    };

    phoneOrders.push(order);
    addNotification(`📞 Order Submitted! Order ID: ${order.id}\nYou will receive SMS confirmation shortly.`, 'success');
    
    // Simulate SMS notification
    setTimeout(() => {
        addNotification(`📱 SMS: Your order ${order.id} confirmed. Delivery in 2-3 days. Call 0788123456 for queries.`, 'info');
    }, 2000);

    this.reset();
});

function trackPhoneOrder() {
    const trackingId = document.getElementById('trackingId').value;
    const order = phoneOrders.find(o => o.id === trackingId);
    const result = document.getElementById('trackingResult');

    if (!order) {
        result.innerHTML = '<div class="warning-box">❌ Order not found. Please check your Order ID from SMS.</div>';
        return;
    }

    let statusSteps = ['confirmed', 'processing', 'packed', 'in_transit', 'delivered'];
    let currentStep = Math.floor(Math.random() * 5);

    result.innerHTML = `
        <div class="success-box">
            <strong>Order ${order.id}</strong><br>
            Product: ${order.product} (${order.quantity}kg)<br>
            Delivery to: ${order.address}<br>
            <br>
            <strong>Status: ${statusSteps[currentStep].toUpperCase()}</strong>
        </div>
    `;
}

// ======================== GAMIFICATION SYSTEM ========================

let userGamification = {
    level: 1,
    points: 0,
    streak: 0,
    lastActivityDate: null,
    badges: [],
    totalSales: 0,
    totalOrders: 0,
    rating: 0
};

// Badge definitions
const badges = [
    { id: 'first_sale', icon: '🛍️', name: 'First Sale', desc: 'Make your first sale', points: 10, requirement: () => userGamification.totalSales > 0 },
    { id: 'big_seller', icon: '🚀', name: 'Big Seller', desc: '100+ RWF in sales', points: 50, requirement: () => userGamification.totalSales >= 100000 },
    { id: 'star_seller', icon: '⭐', name: 'Star Seller', desc: '4.5+ rating', points: 75, requirement: () => userGamification.rating >= 4.5 },
    { id: 'top_vendor', icon: '👑', name: 'Top Vendor', desc: 'Top 10 leaderboard', points: 100, requirement: () => userGamification.level >= 5 },
    { id: 'social_pro', icon: '📱', name: 'Social Pro', desc: 'Share 10 products', points: 30, requirement: () => true },
    { id: 'price_master', icon: '💰', name: 'Price Master', desc: 'Update prices 50 times', points: 40, requirement: () => true },
    { id: 'fast_responder', icon: '⚡', name: 'Fast Responder', desc: 'Reply to 100 messages', points: 25, requirement: () => true },
    { id: 'trust_badge', icon: '🔐', name: 'Trust Badge', desc: 'KYC Verified', points: 60, requirement: () => kycStatus.isVerified }
];

function updateLevel() {
    let newLevel = Math.floor(userGamification.points / 100) + 1;
    if (newLevel > 10) newLevel = 10;
    userGamification.level = newLevel;

    const levels = ['Beginner', 'Farmer', 'Pro Farmer', 'Master Farmer', 'Expert', 'Elite', 'Premium', 'Diamond', 'Platinum', 'Legend'];
    return levels[newLevel - 1] || 'Legend';
}

function awardPoints(points, reason) {
    userGamification.points += points;
    
    // Check for level up
    let levelBefore = userGamification.level;
    updateLevel();
    
    if (userGamification.level > levelBefore) {
        addNotification(`🎉 Level Up! You are now ${updateLevel()} (Level ${userGamification.level})`, 'success');
    }

    addNotification(`⭐ +${points} points earned: ${reason}`, 'info');
    checkBadgeUnlocks();
}

function checkBadgeUnlocks() {
    badges.forEach(badge => {
        if (!userGamification.badges.find(b => b.id === badge.id) && badge.requirement()) {
            userGamification.badges.push(badge);
            addNotification(`🎖️ New Badge Unlocked: ${badge.icon} ${badge.name}!`, 'success');
        }
    });
}

function displayGamification() {
    // Vendor view
    const vendorStats = document.getElementById('vendorStats');
    if (vendorStats) {
        vendorStats.innerHTML = `
            <div class="gamification-stats">
                <div class="stat-box">
                    <h3>${userGamification.level}</h3>
                    <p class="stat-label">${updateLevel()}</p>
                    <div class="progress-bar" style="background: #ecf0f1;">
                        <div class="progress-fill" style="width: ${(userGamification.points % 100)}%; background: #2ecc71;"></div>
                    </div>
                </div>
                <div class="stat-box">
                    <h3>${userGamification.points}</h3>
                    <p class="stat-label">Points</p>
                </div>
                <div class="stat-box">
                    <h3>${userGamification.totalSales}</h3>
                    <p class="stat-label">Total Sales</p>
                </div>
            </div>
        `;
    }

    // Vendor badges
    const vendorBadges = document.getElementById('vendorBadges');
    if (vendorBadges) {
        vendorBadges.innerHTML = userGamification.badges.map(badge => `
            <div class="badge-item">
                <div class="badge-icon">${badge.icon}</div>
                <div class="badge-name">${badge.name}</div>
                <div class="badge-desc">${badge.points} pts</div>
            </div>
        `).join('') || '<p>No badges yet. Keep selling!</p>';
    }

    // Vendor leaderboard
    const leaderboard = document.getElementById('leaderboard');
    if (leaderboard) {
        const mockLeaderboard = [
            { rank: 1, name: currentUser || 'You', points: userGamification.points, level: userGamification.level },
            { rank: 2, name: 'John Muhire', points: userGamification.points - 100, level: 8 },
            { rank: 3, name: 'Rose Uwimana', points: userGamification.points - 200, level: 7 },
            { rank: 4, name: 'Peter Habimana', points: userGamification.points - 300, level: 6 },
            { rank: 5, name: 'Claire Twahirwa', points: userGamification.points - 400, level: 5 }
        ];

        leaderboard.innerHTML = mockLeaderboard.map(entry => `
            <div class="leaderboard-row">
                <div class="rank-badge ${entry.rank === 1 ? 'top1' : entry.rank === 2 ? 'top2' : entry.rank === 3 ? 'top3' : ''}">
                    ${entry.rank}
                </div>
                <div class="leaderboard-info">
                    <div class="leaderboard-name">${entry.name}</div>
                    <div class="leaderboard-score">Level ${entry.level}</div>
                </div>
                <div class="leaderboard-points">${entry.points} pts</div>
            </div>
        `).join('');
    }

    // User view (gamification modal)
    const userBadges = document.getElementById('userBadgesList');
    if (userBadges) {
        userBadges.innerHTML = `
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 15px;">
                ${badges.map((badge, idx) => {
                    const unlocked = userGamification.badges.find(b => b.id === badge.id);
                    return `
                        <div class="badge-item ${!unlocked ? 'locked' : ''}">
                            <div class="badge-icon">${badge.icon}</div>
                            <div class="badge-name">${badge.name}</div>
                            <div class="badge-desc">${badge.points} pts</div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }
}

// Call gamification modal
document.getElementById('loginBtn')?.addEventListener('click', function() {
    if (document.getElementById('gamificationBtn')) {
        document.getElementById('gamificationBtn').style.display = 'inline-block';
    }
});

const gamificationBtn = document.createElement('button');
gamificationBtn.className = 'btn-login';
gamificationBtn.id = 'gamificationBtn';
gamificationBtn.textContent = '🏆';
gamificationBtn.style.display = 'none';
gamificationBtn.onclick = () => document.getElementById('gamificationModal').classList.add('active');
document.querySelector('.auth-buttons')?.appendChild(gamificationBtn);

// Call center button in home
document.getElementById('buyerBtn')?.addEventListener('click', function() {
    if (confirm('Would you like to order via Phone-Based System (for rural farmers)?')) {
        document.getElementById('callCenterModal').classList.add('active');
    }
});

// Initialize gamification on page load
window.addEventListener('load', function() {
    initWeatherWidget();
    displayGamification();
    updateKYCDisplay();
});

// Award points for various actions
function trackUserAction(action) {
    switch(action) {
        case 'product_added':
            awardPoints(10, 'Added a product');
            break;
        case 'review_completed':
            awardPoints(5, 'Left a product review');
            break;
        case 'sale_completed':
            awardPoints(25, 'Completed a sale');
            userGamification.totalSales += 50000; // Mock sale value
            break;
        case 'daily_login':
            userGamification.streak += 1;
            awardPoints(3, 'Daily login streak');
            break;
    }
    displayGamification();
}

// Close modals for new features
document.getElementById('closeCallCenter')?.addEventListener('click', function() {
    document.getElementById('callCenterModal').classList.remove('active');
});

document.getElementById('closeGamification')?.addEventListener('click', function() {
    document.getElementById('gamificationModal').classList.remove('active');
});

// Initialize ecosystem features when page loads
window.addEventListener('load', function() {
    initWeatherWidget();
});

// Add CSS animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

console.log('Agrilink Rwanda Application Loaded Successfully! 🌾');
