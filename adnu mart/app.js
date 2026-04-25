// --- DATABASE MOCK ---
let dbProducts = [
    { 
        id: 1, name: "Fresh Baked Cookies", category: "food", desc: "Assorted cookies sold per box. Perfect for study sessions!", 
        sellerUsername: "@baker_guy", sellerEmail: "baker@gbox.adnu.edu.ph", phone: "09123456789", email: "", 
        reviewList: [
            { rater: "@student1", stars: 5, comment: "These are amazing! Highly recommend." },
            { rater: "@hungry_freshman", stars: 4, comment: "A bit too sweet, but still good." }
        ] 
    },
    { 
        id: 2, name: "CS Tutoring Services", category: "services", desc: "HTML, CSS, JS help. I can help debug your code.", 
        sellerUsername: "@code_master", sellerEmail: "coder@gbox.adnu.edu.ph", phone: "", email: "helpme@gmail.com", 
        reviewList: [] 
    }
];

let currentUser = {
    email: null,
    name: null,
    username: null
};

// --- HELPER FUNCTION ---
// Calculates the average rating for a given product
function getAverageRating(product) {
    if (product.reviewList.length === 0) return 0;
    const total = product.reviewList.reduce((sum, r) => sum + r.stars, 0);
    return total / product.reviewList.length;
}

// Wait for HTML to load before running scripts
document.addEventListener('DOMContentLoaded', () => {

    const sections = document.querySelectorAll('.page-section');
    const navLinks = document.querySelectorAll('.nav-links a');
    const userNav = document.getElementById('userNav');
    const loginSection = document.getElementById('loginSection');
    const profileSetupSection = document.getElementById('profileSetupSection');
    const loginForm = document.getElementById('loginForm');
    const profileForm = document.getElementById('profileForm');
    const emailInput = document.getElementById('emailInput');
    const errorMsg = document.getElementById('errorMsg');

    emailInput.addEventListener('input', () => {
        errorMsg.classList.add('hidden');
    });

    // --- STEP 1: EMAIL VERIFICATION ---
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault(); 
        const email = emailInput.value.trim().toLowerCase();
        
        if (email.endsWith('@gbox.adnu.edu.ph')) {
            currentUser.email = email; 
            errorMsg.classList.add('hidden');
            
            loginSection.classList.add('hidden');
            profileSetupSection.classList.remove('hidden');
        } else {
            errorMsg.classList.remove('hidden');
        }
    });

    // --- STEP 2: PROFILE SETUP ---
    profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        currentUser.name = document.getElementById('profileName').value.trim();
        let rawUsername = document.getElementById('profileUsername').value.trim();
        
        currentUser.username = rawUsername.startsWith('@') ? rawUsername : '@' + rawUsername;
        
        document.getElementById('currentUser').innerText = currentUser.username;
        document.getElementById('welcomeText').innerText = `Welcome to AdNU Mart, ${currentUser.name}!`;

        profileSetupSection.classList.add('hidden');
        userNav.classList.remove('hidden');
        
        updateDashboardStats();
        renderRecommendedFeed(); // Load the recommended items
        window.navigateTo('homeSection');
    });

    // --- LOGOUT LOGIC ---
    document.getElementById('logoutBtn').addEventListener('click', () => {
        currentUser = { email: null, name: null, username: null }; 
        
        emailInput.value = '';
        document.getElementById('profileName').value = '';
        document.getElementById('profileUsername').value = '';
        
        userNav.classList.add('hidden');
        sections.forEach(sec => sec.classList.add('hidden'));
        profileSetupSection.classList.add('hidden');
        loginSection.classList.remove('hidden');
    });

    // --- NAVIGATION LOGIC ---
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            window.navigateTo(link.getAttribute('data-target'));
        });
    });

    window.navigateTo = function(targetId) {
        navLinks.forEach(link => link.classList.remove('active'));
        document.querySelector(`[data-target="${targetId}"]`).classList.add('active');

        sections.forEach(sec => sec.classList.add('hidden'));
        document.getElementById(targetId).classList.remove('hidden');

        if (targetId === 'searchSection') renderSearchFeed();
        if (targetId === 'reviewSection') renderReviewFeed();
        if (targetId === 'homeSection') {
            updateDashboardStats();
            renderRecommendedFeed(); // Refresh recommendations every time they visit Home
        }
    };

    // --- HOME PAGE LOGIC (NEW: Recommended Feed) ---
    function updateDashboardStats() {
        document.getElementById('statListings').innerText = dbProducts.length;
    }

    function renderRecommendedFeed() {
        const container = document.getElementById('recommendedFeed');
        container.innerHTML = '';

        // Sort all products by average rating (highest first)
        const sortedProducts = [...dbProducts].sort((a, b) => getAverageRating(b) - getAverageRating(a));

        // Grab the top 3 products that have at least 1 review
        const topProducts = sortedProducts.filter(p => p.reviewList.length > 0).slice(0, 3);

        if (topProducts.length === 0) {
            container.innerHTML = '<p style="color: gray;">No rated products yet. Be the first to leave a review!</p>';
            return;
        }

        topProducts.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';
            
            const avgRating = getAverageRating(product).toFixed(1);
            const phoneDisplay = product.phone ? `<p><strong>Phone:</strong> ${product.phone}</p>` : '';
            const emailDisplay = product.email ? `<p><strong>Alt Email:</strong> ${product.email}</p>` : '';

            card.innerHTML = `
                <div>
                    <div style="display: flex; justify-content: space-between; align-items: start;">
                        <h4>${product.name}</h4>
                        <span style="color: var(--adnu-yellow); font-weight: bold; font-size: 1.2rem;">⭐ ${avgRating}</span>
                    </div>
                    <span class="tag">${product.category.toUpperCase()}</span>
                </div>
                
                <button id="recBuyBtn-${product.id}" class="btn-primary w-100 mt-1" onclick="window.revealRecStepOne(${product.id})">Buy/Acquire</button>

                <div id="recStepOne-${product.id}" class="product-details hidden">
                    <p style="margin-bottom: 1rem;"><strong>About:</strong> ${product.desc}</p>
                    <button id="recContactBtn-${product.id}" class="btn-secondary w-100" onclick="window.revealRecStepTwo(${product.id})">Contact Seller</button>
                    
                    <div id="recStepTwo-${product.id}" class="seller-box hidden">
                        <p><strong>Username:</strong> ${product.sellerUsername}</p>
                        <p><strong>Gbox:</strong> ${product.sellerEmail}</p>
                        ${phoneDisplay}
                        ${emailDisplay}
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    }

    // Step Logic specifically for the Recommended Feed
    window.revealRecStepOne = function(productId) {
        document.getElementById(`recBuyBtn-${productId}`).classList.add('hidden'); 
        document.getElementById(`recStepOne-${productId}`).classList.remove('hidden'); 
    };

    window.revealRecStepTwo = function(productId) {
        document.getElementById(`recContactBtn-${productId}`).classList.add('hidden'); 
        document.getElementById(`recStepTwo-${productId}`).classList.remove('hidden'); 
    };

    // --- SELL SECTION LOGIC ---
    document.getElementById('postBtn').addEventListener('click', () => {
        const name = document.getElementById('productName').value;
        const desc = document.getElementById('productDesc').value;
        const category = document.getElementById('productCategory').value;
        const phone = document.getElementById('productPhone').value;
        const email = document.getElementById('productEmail').value;

        if (name && desc) {
            dbProducts.unshift({
                id: Date.now(), name: name, category: category, desc: desc,
                sellerUsername: currentUser.username, 
                sellerEmail: currentUser.email, 
                phone: phone, email: email, 
                reviewList: [] 
            });
            
            document.getElementById('productName').value = '';
            document.getElementById('productDesc').value = '';
            document.getElementById('productPhone').value = '';
            document.getElementById('productEmail').value = '';
            
            alert("Product posted successfully!");
            window.navigateTo('searchSection'); 
        } else {
            alert("Please fill out the required Name and Description fields.");
        }
    });

    // --- SEARCH / MARKETPLACE LOGIC ---
    function renderSearchFeed() {
        const container = document.getElementById('searchFeed');
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const categoryFilter = document.getElementById('categoryFilter').value;

        container.innerHTML = ''; 

        const filteredProducts = dbProducts.filter(product => {
            const matchesSearch = product.name.toLowerCase().includes(searchTerm) || product.desc.toLowerCase().includes(searchTerm);
            const matchesCat = categoryFilter === 'all' || product.category === categoryFilter;
            return matchesSearch && matchesCat;
        });

        filteredProducts.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';
            
            const phoneDisplay = product.phone ? `<p><strong>Phone:</strong> ${product.phone}</p>` : '';
            const emailDisplay = product.email ? `<p><strong>Alt Email:</strong> ${product.email}</p>` : '';

            card.innerHTML = `
                <div>
                    <h4>${product.name}</h4>
                    <span class="tag">${product.category.toUpperCase()}</span>
                </div>
                
                <button id="buyBtn-${product.id}" class="btn-primary w-100 mt-1" onclick="window.revealStepOne(${product.id})">Buy/Acquire</button>

                <div id="stepOne-${product.id}" class="product-details hidden">
                    <p style="margin-bottom: 1rem;"><strong>About:</strong> ${product.desc}</p>
                    <button id="contactBtn-${product.id}" class="btn-secondary w-100" onclick="window.revealStepTwo(${product.id})">Contact Seller</button>
                    
                    <div id="stepTwo-${product.id}" class="seller-box hidden">
                        <p><strong>Username:</strong> ${product.sellerUsername}</p>
                        <p><strong>Gbox:</strong> ${product.sellerEmail}</p>
                        ${phoneDisplay}
                        ${emailDisplay}
                    </div>
                </div>

                <button class="rating-btn" onclick="window.navigateTo('reviewSection')">See Rate & Review</button>
            `;
            container.appendChild(card);
        });
    }

    window.revealStepOne = function(productId) {
        document.getElementById(`buyBtn-${productId}`).classList.add('hidden'); 
        document.getElementById(`stepOne-${productId}`).classList.remove('hidden'); 
    };

    window.revealStepTwo = function(productId) {
        document.getElementById(`contactBtn-${productId}`).classList.add('hidden'); 
        document.getElementById(`stepTwo-${productId}`).classList.remove('hidden'); 
    };

    document.getElementById('searchInput').addEventListener('input', renderSearchFeed);
    document.getElementById('categoryFilter').addEventListener('change', renderSearchFeed);

    // --- REVIEWS LOGIC ---
    function renderReviewFeed() {
        const container = document.getElementById('reviewFeed');
        container.innerHTML = ''; 

        dbProducts.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';
            
            let avgRating = "No ratings yet";
            let totalReviews = product.reviewList.length;
            if (totalReviews > 0) {
                avgRating = getAverageRating(product).toFixed(1) + " ⭐";
            }

            let pastReviewsHTML = '';
            if (totalReviews > 0) {
                pastReviewsHTML = product.reviewList.map(review => `
                    <div class="review-item">
                        <strong>${review.rater} (${review.stars} ⭐)</strong>
                        <span>"${review.comment}"</span>
                    </div>
                `).join('');
            } else {
                pastReviewsHTML = `<p style="font-size: 0.85rem; color: gray;">Be the first to leave a review!</p>`;
            }

            card.innerHTML = `
                <div>
                    <h4>${product.name}</h4>
                    <div class="seller" style="font-size: 0.8rem; margin-bottom:0.5rem;">Sold by: ${product.sellerUsername}</div>
                    <p style="margin-bottom: 1rem;"><strong>Average Rating:</strong> ${avgRating} (${totalReviews} reviews)</p>
                </div>
                
                <button class="btn-outline w-100" onclick="window.toggleReviewPanel(${product.id})">See Rate and Review</button>
                
                <div id="reviewPanel-${product.id}" class="review-panel hidden">
                    <div class="review-list">
                        ${pastReviewsHTML}
                    </div>
                    
                    <div class="write-review-form" style="border-top: 1px solid #ccc; padding-top: 10px; margin-top: 10px;">
                        <h4 style="font-size: 0.9rem; margin-bottom: 5px;">Leave a Review</h4>
                        <select id="starSelect-${product.id}" class="full-width-select" style="margin-bottom: 5px; padding: 5px;">
                            <option value="5">5 Stars - Excellent</option>
                            <option value="4">4 Stars - Good</option>
                            <option value="3">3 Stars - Average</option>
                            <option value="2">2 Stars - Poor</option>
                            <option value="1">1 Star - Terrible</option>
                        </select>
                        <textarea id="commentBox-${product.id}" placeholder="Write your feedback..." style="margin-bottom: 5px;"></textarea>
                        <button class="btn-secondary w-100" onclick="window.submitReview(${product.id})">Post Review</button>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    }

    window.toggleReviewPanel = function(productId) {
        const panel = document.getElementById(`reviewPanel-${productId}`);
        panel.classList.toggle('hidden');
    };

    window.submitReview = function(productId) {
        const stars = parseInt(document.getElementById(`starSelect-${productId}`).value);
        const comment = document.getElementById(`commentBox-${productId}`).value.trim();
        const product = dbProducts.find(p => p.id === productId);

        if (comment !== "") {
            product.reviewList.push({
                rater: currentUser.username,
                stars: stars,
                comment: comment
            });
            
            renderReviewFeed();
            document.getElementById(`reviewPanel-${productId}`).classList.remove('hidden');
        } else {
            alert("Please type a comment before posting your review.");
        }
    };
});