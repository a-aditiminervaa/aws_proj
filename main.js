// Global Variables and State Management
        let items = JSON.parse(localStorage.getItem('hostel_items') || '[]');
        let recentlyViewed = JSON.parse(localStorage.getItem('recently_viewed') || '[]');
        let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        let offers = JSON.parse(localStorage.getItem('offers') || '[]');
        let currentView = 'home';
        let filteredItems = [...items];
        let currentItemForOffer = null;

        // DOM Elements
        const elements = {
            postItemBtn: document.getElementById('postItemBtn'),
            viewItemsBtn: document.getElementById('viewItemsBtn'),
            themeToggle: document.getElementById('themeToggle'),
            homeSection: document.getElementById('homeSection'),
            postItemSection: document.getElementById('postItemSection'),
            itemsGrid: document.getElementById('itemsGrid'),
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

        // Initialize App
        function init() {
            loadTheme();
            renderItems();
            renderRecentlyViewed();
            setupEventListeners();
            
            // Add sample data if empty
            if (items.length === 0) {
                addSampleData();
            }
        }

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

        // Navigation
        function showHome() {
            currentView = 'home';
            elements.homeSection.style.display = 'block';
            elements.postItemSection.style.display = 'none';
            elements.viewItemsBtn.classList.add('btn-primary');
            elements.viewItemsBtn.classList.remove('btn-secondary');
            elements.postItemBtn.classList.add('btn-secondary');
            elements.postItemBtn.classList.remove('btn-primary');
        }

        function showPostItem() {
            currentView = 'post';
            elements.homeSection.style.display = 'none';
            elements.postItemSection.style.display = 'block';
            elements.postItemBtn.classList.add('btn-primary');
            elements.postItemBtn.classList.remove('btn-secondary');
            elements.viewItemsBtn.classList.add('btn-secondary');
            elements.viewItemsBtn.classList.remove('btn-primary');
        }

        // Item Management
        function generateItemId() {
            return 'item_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        }

        function saveItems() {
            localStorage.setItem('hostel_items', JSON.stringify(items));
        }

        function addItem(itemData) {
            const newItem = {
                id: generateItemId(),
                ...itemData,
                datePosted: new Date().toISOString(),
                postedBy: 'current_user' // In a real app, this would be the logged-in user
            };
            
            items.unshift(newItem);
            saveItems();
            applyFilters();
            renderItems();
            showToast('Item posted successfully! 🎉');
        }

        function deleteItem(itemId) {
            if (confirm('Are you sure you want to delete this item?')) {
                items = items.filter(item => item.id !== itemId);
                saveItems();
                applyFilters();
                renderItems();
                showToast('Item deleted successfully!');
            }
        }

        function toggleFavorite(itemId) {
            const index = favorites.indexOf(itemId);
            if (index > -1) {
                favorites.splice(index, 1);
            } else {
                favorites.push(itemId);
            }
            localStorage.setItem('favorites', JSON.stringify(favorites));
            renderItems(); // Re-render to update heart icons
        }

        // Recently Viewed Management
        function addToRecentlyViewed(item) {
            // Remove item if already exists
            recentlyViewed = recentlyViewed.filter(viewedItem => viewedItem.id !== item.id);
            
            // Add to beginning of array
            recentlyViewed.unshift(item);
            
            // Keep only last 6 items
            if (recentlyViewed.length > 6) {
                recentlyViewed = recentlyViewed.slice(0, 6);
            }
            
            localStorage.setItem('recently_viewed', JSON.stringify(recentlyViewed));
            renderRecentlyViewed();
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
            
            // Get unique suggestions from item names
            items.forEach(item => {
                if (item.name.toLowerCase().includes(searchQuery) && 
                    !suggestions.includes(item.name)) {
                    suggestions.push(item.name);
                }
            });
            
            // Limit to 5 suggestions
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
            
            // Apply search filter
            const searchQuery = elements.searchInput.value.toLowerCase().trim();
            if (searchQuery) {
                filtered = filtered.filter(item =>
                    item.name.toLowerCase().includes(searchQuery) ||
                    item.description.toLowerCase().includes(searchQuery) ||
                    item.category.toLowerCase().includes(searchQuery)
                );
            }
            
            // Apply category filter
            const categoryFilter = elements.categoryFilter.value;
            if (categoryFilter) {
                filtered = filtered.filter(item => item.category === categoryFilter);
            }
            
            // Apply condition filter
            const conditionFilter = elements.conditionFilter.value;
            if (conditionFilter) {
                filtered = filtered.filter(item => item.condition === conditionFilter);
            }
            
            // Apply sorting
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
                    ${item.postedBy === 'current_user' ? `<button class="delete-btn" onclick="event.stopPropagation(); deleteItem('${item.id}')">&times;</button>` : ''}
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

        function renderRecentlyViewed() {
            if (recentlyViewed.length === 0) {
                elements.recentlyViewedSection.style.display = 'none';
                return;
            }
            
            elements.recentlyViewedSection.style.display = 'block';
            elements.recentlyViewedGrid.innerHTML = recentlyViewed.map(item => `
                <div class="recently-viewed-item" onclick="openItemModal('${item.id}')">
                    ${item.image ? 
                        `<img src="${item.image}" alt="${item.name}" class="recently-viewed-image">` :
                        `<div class="recently-viewed-image">📦</div>`
                    }
                    <div class="recently-viewed-info">
                        <h4>${item.name}</h4>
                        <p>₹${parseFloat(item.price).toLocaleString()}</p>
                    </div>
                </div>
            `).join('');
        }

        // Modal Functions
        function openItemModal(itemId) {
            const item = items.find(i => i.id === itemId);
            if (!item) return;
            
            addToRecentlyViewed(item);
            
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
        }

        function closeModal() {
            elements.itemModal.classList.remove('show');
            elements.offerModal.classList.remove('show');
        }

        // Contact and Offer Functions
        function contactSeller(contactDetails) {
            // Determine contact method and create appropriate link
            const contact = contactDetails.toLowerCase();
            let contactUrl = '';
            
            if (contact.includes('@')) {
                // Email
                contactUrl = `mailto:${contactDetails}`;
            } else if (contact.includes('whatsapp') || contact.includes('wa')) {
                // WhatsApp
                const phoneNumber = contactDetails.replace(/\D/g, '');
                contactUrl = `https://wa.me/${phoneNumber}`;
            } else {
                // Phone
                const phoneNumber = contactDetails.replace(/\D/g, '');
                contactUrl = `tel:${phoneNumber}`;
            }
            
            // Open in new window/tab
            window.open(contactUrl, '_blank');
            showToast('Opening contact method...');
        }

        function makeOffer(itemId) {
            currentItemForOffer = itemId;
            elements.offerModal.classList.add('show');
            document.getElementById('offerAmount').value = '';
            document.getElementById('offerMessage').value = '';
        }

        function submitOffer() {
            const offerAmount = document.getElementById('offerAmount').value;
            const offerMessage = document.getElementById('offerMessage').value;
            
            if (!offerAmount || parseFloat(offerAmount) <= 0) {
                showToast('Please enter a valid offer amount', 'error');
                return;
            }
            
            const offer = {
                id: generateItemId(),
                itemId: currentItemForOffer,
                amount: parseFloat(offerAmount),
                message: offerMessage,
                dateSubmitted: new Date().toISOString(),
                status: 'pending'
            };
            
            offers.push(offer);
            localStorage.setItem('offers', JSON.stringify(offers));
            
            elements.offerModal.classList.remove('show');
            showToast('Offer submitted successfully! The seller will be notified.');
        }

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

        function handleFormSubmit(event) {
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
            
            addItem(formData);
            
            // Reset form
            elements.postItemForm.reset();
            elements.imagePreview.classList.add('hidden');
            elements.imagePreview.src = '';
            
            // Switch to home view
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

        function addSampleData() {
            const sampleItems = [
                {
                    id: 'sample1',
                    name: 'Engineering Textbook - Computer Networks',
                    description: 'Well-maintained textbook for Computer Networks course. All pages intact, minimal highlighting.',
                    price: '450',
                    condition: 'Good',
                    category: 'Books',
                    contactDetails: 'whatsapp: 9876543210',
                    datePosted: new Date(Date.now() - 86400000).toISOString(),
                    postedBy: 'other_user',
                    image: null
                },
                {
                    id: 'sample2',
                    name: 'Gaming Laptop - ASUS ROG',
                    description: 'High-performance gaming laptop with RTX 3060, 16GB RAM, perfect for gaming and programming.',
                    price: '65000',
                    condition: 'New',
                    category: 'Electronics',
                    contactDetails: 'email: seller@example.com',
                    datePosted: new Date(Date.now() - 172800000).toISOString(),
                    postedBy: 'other_user',
                    image: null
                },
                {
                    id: 'sample3',
                    name: 'Study Table with Chair',
                    description: 'Wooden study table with comfortable chair. Perfect for hostel room, very stable and spacious.',
                    price: '2500',
                    condition: 'Used',
                    category: 'Furniture',
                    contactDetails: 'phone: 9988776655',
                    datePosted: new Date(Date.now() - 259200000).toISOString(),
                    postedBy: 'other_user',
                    image: null
                },
                {
                    id: 'sample4',
                    name: 'Winter Jacket - Brand New',
                    description: 'Never worn winter jacket, size L. Perfect for cold weather, very warm and stylish.',
                    price: '1200',
                    condition: 'New',
                    category: 'Clothes',
                    contactDetails: 'whatsapp: 8877665544',
                    datePosted: new Date(Date.now() - 345600000).toISOString(),
                    postedBy: 'other_user',
                    image: null
                }
            ];
            
            items = sampleItems;
            filteredItems = [...items];
            saveItems();
            renderItems();
        }

        // Event Listeners Setup
        function setupEventListeners() {
            // Navigation
            elements.postItemBtn.addEventListener('click', showPostItem);
            elements.viewItemsBtn.addEventListener('click', showHome);
            elements.themeToggle.addEventListener('click', toggleTheme);
            
            // Search and Filters
            elements.searchInput.addEventListener('input', (e) => {
                showSearchSuggestions(e.target.value);
                performSearch(e.target.value);
            });
            
            elements.searchInput.addEventListener('blur', () => {
                // Delay hiding suggestions to allow clicking on them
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
            
            // Form
            elements.postItemForm.addEventListener('submit', handleFormSubmit);
            elements.itemPhoto.addEventListener('change', handleImageUpload);
            
            // Modals
            elements.closeModal.addEventListener('click', closeModal);
            elements.closeOfferModal.addEventListener('click', closeModal);
            elements.submitOffer.addEventListener('click', submitOffer);
            
            // Click outside modal to close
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
            
            // Keyboard shortcuts
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    closeModal();
                }
            });
        }

        // Initialize the application
        init();