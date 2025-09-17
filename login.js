// API endpoints (replace with your backend URLs)
        const API_BASE = 'https://your-backend-url.com/api';
        const USERS_API = `${API_BASE}/users`;
        const LOGIN_API = `${API_BASE}/login`;
        const ITEMS_API = `${API_BASE}/items`;
        const FAVORITES_API = `${API_BASE}/favorites`;
        const OFFERS_API = `${API_BASE}/offers`;

        // State
        let currentUser = null;
        let items = [];
        let favorites = [];
        let offers = [];
        let filteredItems = [];
        let recentlyViewed = [];
        let currentView = 'home';
        let currentItemForOffer = null;

        // DOM Elements
        const elements = {
            postItemBtn: document.getElementById('postItemBtn'),
            viewItemsBtn: document.getElementById('viewItemsBtn'),
            themeToggle: document.getElementById('themeToggle'),
            authSection: document.getElementById('authSection'),
            homeSection: document.getElementById('homeSection'),
            postItemSection: document.getElementById('postItemSection'),
            myItemsSection: document.getElementById('myItemsSection'),
            loginForm: document.getElementById('loginForm'),
            registerForm: document.getElementById('registerForm'),
            loginFormElement: document.getElementById('loginFormElement'),
            registerFormElement: document.getElementById('registerFormElement'),
            showRegisterBtn: document.getElementById('showRegisterBtn'),
            showLoginBtn: document.getElementById('showLoginBtn'),
            navButtons: document.getElementById('navButtons'),
            userMenu: document.getElementById('userMenu'),
            userProfileBtn: document.getElementById('userProfileBtn'),
            userDropdown: document.getElementById('userDropdown'),
            userNameDisplay: document.getElementById('userNameDisplay'),
            dropdownUserName: document.getElementById('dropdownUserName'),
            dropdownUserEmail: document.getElementById('dropdownUserEmail'),
            logoutBtn: document.getElementById('logoutBtn'),
            myItemsBtn: document.getElementById('myItemsBtn'),
            myOffersBtn: document.getElementById('myOffersBtn'),
            settingsBtn: document.getElementById('settingsBtn'),
            itemsGrid: document.getElementById('itemsGrid'),
            myItemsGrid: document.getElementById('myItemsGrid'),
            totalItemsCount: document.getElementById('totalItemsCount'),
            totalOffersCount: document.getElementById('totalOffersCount'),
            favoritesCount: document.getElementById('favoritesCount'),
            postItemForm: document.getElementById('postItemForm'),
            searchInput: document.getElementById('searchInput'),
            suggestions: document.getElementById('suggestions'),
            categoryFilter: document.getElementById('categoryFilter'),
            conditionFilter: document.getElementById('conditionFilter'),
            sortFilter: document.getElementById('sortFilter'),
            itemModal: document.getElementById('itemModal'),
            closeModal: document.getElementById('closeModal'),
            modalBody: document.getElementById('modalBody'),
            modalTitle: document.getElementById('modalTitle'),
            recentlyViewedGrid: document.getElementById('recentlyViewedGrid'),
            recentlyViewedSection: document.getElementById('recentlyViewedSection'),
            offerModal: document.getElementById('offerModal'),
            closeOfferModal: document.getElementById('closeOfferModal'),
            submitOffer: document.getElementById('submitOffer'),
            toast: document.getElementById('toast'),
            itemPhoto: document.getElementById('itemPhoto'),
            imagePreview: document.getElementById('imagePreview')
        };

        // Theme Management
        function loadTheme() {
            const savedTheme = localStorage.getItem('theme') || 'light';
            document.documentElement.setAttribute('data-theme', savedTheme);
            elements.themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
        }
        function toggleTheme() {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            elements.themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
        }

        // Auth UI
        function showAuthSection() {
            elements.authSection.style.display = 'block';
            elements.homeSection.style.display = 'none';
            elements.postItemSection.style.display = 'none';
            elements.myItemsSection.style.display = 'none';
            elements.navButtons.style.display = 'none';
        }
        function showMainApp() {
            elements.authSection.style.display = 'none';
            elements.navButtons.style.display = 'flex';
            showHome();
        }
        function showHome() {
            currentView = 'home';
            elements.homeSection.style.display = 'block';
            elements.postItemSection.style.display = 'none';
            elements.myItemsSection.style.display = 'none';
        }
        function showPostItem() {
            currentView = 'post';
            elements.homeSection.style.display = 'none';
            elements.postItemSection.style.display = 'block';
            elements.myItemsSection.style.display = 'none';
        }
        function showMyItems() {
            currentView = 'myItems';
            elements.homeSection.style.display = 'none';
            elements.postItemSection.style.display = 'none';
            elements.myItemsSection.style.display = 'block';
        }
        function showLoginForm() {
            elements.loginForm.classList.remove('hidden');
            elements.registerForm.classList.add('hidden');
        }
        function showRegisterForm() {
            elements.loginForm.classList.add('hidden');
            elements.registerForm.classList.remove('hidden');
        }

        // Auth API
        async function register(userData) {
            if (userData.password !== userData.confirmPassword) {
                showToast('Passwords do not match', 'error');
                return;
            }
            try {
                const res = await fetch(USERS_API, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(userData)
                });
                if (!res.ok) throw new Error('Registration failed');
                currentUser = await res.json();
                showToast('Account created successfully! Welcome! 🎉');
                showMainApp();
                updateUserDisplay();
                await fetchItems();
                await fetchFavorites();
                renderItems();
            } catch (err) {
                showToast(err.message || 'Registration failed', 'error');
            }
        }
        async function login(credentials) {
            try {
                const res = await fetch(LOGIN_API, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(credentials)
                });
                if (!res.ok) throw new Error('Invalid credentials');
                currentUser = await res.json();
                showToast(`Welcome back, ${currentUser.name}! 👋`);
                showMainApp();
                updateUserDisplay();
                await fetchItems();
                await fetchFavorites();
                renderItems();
            } catch (err) {
                showToast(err.message || 'Login failed', 'error');
            }
        }
        function logout() {
            currentUser = null;
            showToast('Logged out successfully!');
            showAuthSection();
        }
        function updateUserDisplay() {
            if (currentUser) {
                elements.userNameDisplay.textContent = `👤 ${currentUser.name.split(' ')[0]}`;
                elements.dropdownUserName.textContent = currentUser.name;
                elements.dropdownUserEmail.textContent = currentUser.email;
            }
        }

        // Items API
        async function fetchItems() {
            try {
                const res = await fetch(ITEMS_API);
                items = await res.json();
                filteredItems = [...items];
            } catch {
                items = [];
                filteredItems = [];
            }
        }
        async function addItem(itemData) {
            try {
                const res = await fetch(ITEMS_API, {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${currentUser.token}`
                    },
                    body: JSON.stringify(itemData)
                });
                const newItem = await res.json();
                items.unshift(newItem);
                filteredItems = [...items];
                renderItems();
                showToast('Item posted successfully! 🎉');
            } catch {
                showToast('Failed to post item', 'error');
            }
        }
        async function deleteItem(itemId) {
            try {
                await fetch(`${ITEMS_API}/${itemId}`, { method: 'DELETE' });
                items = items.filter(item => item.id !== itemId);
                filteredItems = [...items];
                renderItems();
                showToast('Item deleted successfully!');
            } catch {
                showToast('Failed to delete item', 'error');
            }
        }
        async function fetchFavorites() {
            try {
                const res = await fetch(FAVORITES_API, {
                    headers: { 'Authorization': `Bearer ${currentUser.token}` }
                });
                favorites = await res.json();
            } catch {
                favorites = [];
            }
        }
        async function toggleFavorite(itemId) {
            try {
                const isFav = favorites.includes(itemId);
                await fetch(`${FAVORITES_API}/${itemId}`, {
                    method: isFav ? 'DELETE' : 'POST',
                    headers: { 'Authorization': `Bearer ${currentUser.token}` }
                });
                if (isFav) {
                    favorites = favorites.filter(id => id !== itemId);
                } else {
                    favorites.push(itemId);
                }
                renderItems();
            } catch {
                showToast('Failed to update favorites', 'error');
            }
        }

        // Offers API
        async function submitOffer() {
            const offerAmount = document.getElementById('offerAmount').value;
            const offerMessage = document.getElementById('offerMessage').value;
            if (!offerAmount || parseFloat(offerAmount) <= 0) {
                showToast('Please enter a valid offer amount', 'error');
                return;
            }
            try {
                await fetch(OFFERS_API, {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${currentUser.token}`
                    },
                    body: JSON.stringify({
                        itemId: currentItemForOffer,
                        amount: parseFloat(offerAmount),
                        message: offerMessage
                    })
                });
                elements.offerModal.classList.remove('show');
                showToast('Offer submitted successfully! The seller will be notified.');
            } catch {
                showToast('Failed to submit offer', 'error');
            }
        }

        // Search and Filter Functions
        function performSearch(query) {
            if (!query.trim()) {
                applyFilters();
                return;
            }
            const searchQuery = query.toLowerCase();
            filteredItems = items.filter(item =>
                item.name.toLowerCase().includes(searchQuery) ||
                item.description.toLowerCase().includes(searchQuery) ||
                item.category.toLowerCase().includes(searchQuery)
            );
            renderItems();
        }
        function showSearchSuggestions(query) {
            if (!query.trim()) {
                elements.suggestions.style.display = 'none';
                return;
            }
            const searchQuery = query.toLowerCase();
            const suggestions = [];
            items.forEach(item => {
                if (item.name.toLowerCase().includes(searchQuery) && 
                    !suggestions.includes(item.name)) {
                    suggestions.push(item.name);
                }
            });
            const limitedSuggestions = suggestions.slice(0, 5);
            if (limitedSuggestions.length > 0) {
                elements.suggestions.innerHTML = limitedSuggestions
                    .map(suggestion => `<div class="suggestion-item">${suggestion}</div>`)
                    .join('');
                elements.suggestions.style.display = 'block';
            } else {
                elements.suggestions.style.display = 'none';
            }
        }
        function applyFilters() {
            let filtered = [...items];
            const searchQuery = elements.searchInput.value.toLowerCase().trim();
            if (searchQuery) {
                filtered = filtered.filter(item =>
                    item.name.toLowerCase().includes(searchQuery) ||
                    item.description.toLowerCase().includes(searchQuery) ||
                    item.category.toLowerCase().includes(searchQuery)
                );
            }
            const categoryFilter = elements.categoryFilter.value;
            if (categoryFilter) {
                filtered = filtered.filter(item => item.category === categoryFilter);
            }
            const conditionFilter = elements.conditionFilter.value;
            if (conditionFilter) {
                filtered = filtered.filter(item => item.condition === conditionFilter);
            }
            const sortBy = elements.sortFilter.value;
            switch (sortBy) {
                case 'price-low':
                    filtered.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
                    break;
                case 'price-high':
                    filtered.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
                    break;
                case 'newest':
                default:
                    filtered.sort((a, b) => new Date(b.datePosted) - new Date(a.datePosted));
                    break;
            }
            filteredItems = filtered;
            renderItems();
        }

        // Rendering Functions
        function renderItems() {
            if (filteredItems.length === 0) {
                elements.itemsGrid.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">📦</div>
                        <h3>No items found</h3>
                        <p>Try adjusting your search or filters</p>
                    </div>
                `;
                return;
            }
            elements.itemsGrid.innerHTML = filteredItems.map(item => `
                <div class="item-card" onclick="openItemModal('${item.id}')">
                    ${item.canDelete ? `<button class="delete-btn" onclick="event.stopPropagation(); deleteItem('${item.id}')">&times;</button>` : ''}
                    <button class="favorite-btn ${favorites.includes(item.id) ? 'active' : ''}" 
                            onclick="event.stopPropagation(); toggleFavorite('${item.id}')">
                        ${favorites.includes(item.id) ? '❤️' : '🤍'}
                    </button>
                    ${item.image ? 
                        `<img src="${item.image}" alt="${item.name}" class="item-image">` :
                        `<div class="item-image">📦</div>`
                    }
                    <div class="item-content">
                        <div class="item-header">
                            <div>
                                <h3 class="item-name">${item.name}</h3>
                                <span class="condition-tag condition-${item.condition.toLowerCase()}">${item.condition}</span>
                            </div>
                            <div class="item-price">₹${parseFloat(item.price).toLocaleString()}</div>
                        </div>
                        <p class="item-description">${item.description}</p>
                        <div class="item-actions">
                            <button class="btn btn-primary btn-small" onclick="event.stopPropagation(); contactSeller('${item.contactDetails}')">
                                💬 Message
                            </button>
                            <button class="btn btn-secondary btn-small" onclick="event.stopPropagation(); makeOffer('${item.id}')">
                                💰 Make Offer
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');
        }

        // Modal Functions
        window.openItemModal = function(itemId) {
            const item = items.find(i => i.id === itemId);
            if (!item) return;
            elements.modalTitle.textContent = item.name;
            elements.modalBody.innerHTML = `
                ${item.image ? 
                    `<img src="${item.image}" alt="${item.name}" class="modal-image">` :
                    `<div class="modal-image">📦</div>`
                }
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                    <h2 style="color: var(--primary-color); font-size: 1.5rem;">₹${parseFloat(item.price).toLocaleString()}</h2>
                    <span class="condition-tag condition-${item.condition.toLowerCase()}">${item.condition}</span>
                </div>
                <div style="margin-bottom: 1rem;">
                    <strong>Category:</strong> ${item.category}
                </div>
                <div style="margin-bottom: 1rem;">
                    <strong>Description:</strong>
                    <p style="margin-top: 0.5rem; color: var(--text-secondary);">${item.description}</p>
                </div>
                <div style="margin-bottom: 1.5rem;">
                    <strong>Posted:</strong> ${new Date(item.datePosted).toLocaleDateString()}
                </div>
                <div style="display: flex; gap: 1rem;">
                    <button class="btn btn-primary" onclick="contactSeller('${item.contactDetails}')">
                        💬 Contact Seller
                    </button>
                    <button class="btn btn-secondary" onclick="makeOffer('${item.id}')">
                        💰 Make Offer
                    </button>
                    <button class="btn btn-secondary" onclick="toggleFavorite('${item.id}'); this.innerHTML = '${favorites.includes(item.id) ? '🤍 Remove from Favorites' : '❤️ Add to Favorites'}'">
                        ${favorites.includes(item.id) ? '❤️ Remove from Favorites' : '🤍 Add to Favorites'}
                    </button>
                </div>
            `;
            elements.itemModal.classList.add('show');
        };

        function closeModal() {
            elements.itemModal.classList.remove('show');
            elements.offerModal.classList.remove('show');
        }

        // Contact and Offer Functions
        window.contactSeller = function(contactDetails) {
            const contact = contactDetails.toLowerCase();
            let contactUrl = '';
            if (contact.includes('@')) {
                contactUrl = `mailto:${contactDetails}`;
            } else if (contact.includes('whatsapp') || contact.includes('wa')) {
                const phoneNumber = contactDetails.replace(/\D/g, '');
                contactUrl = `https://wa.me/${phoneNumber}`;
            } else {
                const phoneNumber = contactDetails.replace(/\D/g, '');
                contactUrl = `tel:${phoneNumber}`;
            }
            window.open(contactUrl, '_blank');
            showToast('Opening contact method...');
        };

        window.makeOffer = function(itemId) {
            currentItemForOffer = itemId;
            elements.offerModal.classList.add('show');
            document.getElementById('offerAmount').value = '';
            document.getElementById('offerMessage').value = '';
        };

        // Form Handling
        function handleImageUpload(event) {
            const file = event.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    elements.imagePreview.src = e.target.result;
                    elements.imagePreview.classList.remove('hidden');
                };
                reader.readAsDataURL(file);
            }
        }
        async function handleFormSubmit(event) {
            event.preventDefault();
            const formData = {
                name: document.getElementById('itemName').value,
                description: document.getElementById('itemDescription').value,
                price: document.getElementById('itemPrice').value,
                condition: document.getElementById('itemCondition').value,
                category: document.getElementById('itemCategory').value,
                contactDetails: document.getElementById('contactDetails').value,
                image: elements.imagePreview.src || null
            };
            await addItem(formData);
            elements.postItemForm.reset();
            elements.imagePreview.classList.add('hidden');
            elements.imagePreview.src = '';
            showHome();
        }

        // Utility Functions
        function showToast(message, type = 'success') {
            elements.toast.textContent = message;
            elements.toast.className = `toast ${type} show`;
            setTimeout(() => {
                elements.toast.classList.remove('show');
            }, 3000);
        }

        // Event Listeners Setup
        function setupEventListeners() {
            elements.postItemBtn.addEventListener('click', showPostItem);
            elements.viewItemsBtn.addEventListener('click', showHome);
            elements.themeToggle.addEventListener('click', toggleTheme);

            elements.showRegisterBtn.addEventListener('click', showRegisterForm);
            elements.showLoginBtn.addEventListener('click', showLoginForm);

            elements.loginFormElement.addEventListener('submit', async (e) => {
                e.preventDefault();
                await login({
                    emailOrUsername: document.getElementById('loginEmail').value,
                    password: document.getElementById('loginPassword').value
                });
            });

            elements.registerFormElement.addEventListener('submit', async (e) => {
                e.preventDefault();
                await register({
                    name: document.getElementById('registerName').value,
                    email: document.getElementById('registerEmail').value,
                    phone: document.getElementById('registerPhone').value,
                    room: document.getElementById('registerRoom').value,
                    password: document.getElementById('registerPassword').value,
                    confirmPassword: document.getElementById('registerConfirmPassword').value
                });
            });

            elements.logoutBtn.addEventListener('click', logout);

            elements.userProfileBtn.addEventListener('click', () => {
                elements.userDropdown.classList.toggle('show');
            });

            elements.myItemsBtn.addEventListener('click', showMyItems);

            elements.searchInput.addEventListener('input', (e) => {
                showSearchSuggestions(e.target.value);
                performSearch(e.target.value);
            });
            elements.searchInput.addEventListener('blur', () => {
                setTimeout(() => {
                    elements.suggestions.style.display = 'none';
                }, 200);
            });
            elements.suggestions.addEventListener('click', (e) => {
                if (e.target.classList.contains('suggestion-item')) {
                    elements.searchInput.value = e.target.textContent;
                    elements.suggestions.style.display = 'none';
                    performSearch(e.target.textContent);
                }
            });
            elements.categoryFilter.addEventListener('change', applyFilters);
            elements.conditionFilter.addEventListener('change', applyFilters);
            elements.sortFilter.addEventListener('change', applyFilters);

            elements.postItemForm.addEventListener('submit', handleFormSubmit);
            elements.itemPhoto.addEventListener('change', handleImageUpload);

            elements.closeModal.addEventListener('click', closeModal);
            elements.closeOfferModal.addEventListener('click', closeModal);
            elements.submitOffer.addEventListener('click', submitOffer);

            elements.itemModal.addEventListener('click', (e) => {
                if (e.target === elements.itemModal) {
                    closeModal();
                }
            });
            elements.offerModal.addEventListener('click', (e) => {
                if (e.target === elements.offerModal) {
                    closeModal();
                }
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    closeModal();
                }
            });
        }

        // Initialize the application
        loadTheme();
        showAuthSection();
        setupEventListeners();