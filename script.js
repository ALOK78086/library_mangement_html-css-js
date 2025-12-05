// Library Management System - Main JavaScript File

// Global variables
let currentUser = null;
let books = [];
let users = [];
let borrowings = [];
let notifications = [];
let activities = [];
let bookRequests = [];
let currentTheme = 'light';

// Constants
const FINE_PER_DAY = 0.50; // $0.50 per day overdue
const DEFAULT_DUE_DAYS = 14; // Default due date is 14 days from issue

// Check browser compatibility
function checkBrowserCompatibility() {
    const issues = [];
    
    if (!window.localStorage) {
        issues.push('localStorage is not supported');
    }
    
    if (!window.JSON) {
        issues.push('JSON is not supported');
    }
    
    if (!Array.prototype.filter) {
        issues.push('Array.filter is not supported');
    }
    
    if (issues.length > 0) {
        console.error('Browser compatibility issues:', issues);
        alert('Your browser may not be fully compatible with this application. Please use a modern browser.');
        return false;
    }
    
    return true;
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    try {
        if (checkBrowserCompatibility()) {
            initializeApp();
        }
    } catch (error) {
        console.error('Error initializing application:', error);
        showNotification('Error initializing application. Please refresh the page.', 'error');
    }
});

function initializeApp() {
    loadData();
    loadTheme();
    setupEventListeners();
    checkAuthStatus();
}

function loadTheme() {
    const savedTheme = localStorage.getItem('library_theme') || 'light';
    currentTheme = savedTheme;
    document.documentElement.setAttribute('data-theme', currentTheme);
    
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        if (currentTheme === 'dark') {
            themeToggle.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
        } else {
            themeToggle.innerHTML = '<i class="fas fa-moon"></i> Dark Mode';
        }
    }
}

// Data Management Functions
function loadData() {
    try {
        // Load data from localStorage
        books = JSON.parse(localStorage.getItem('library_books')) || [];
        users = JSON.parse(localStorage.getItem('library_users')) || [];
        borrowings = JSON.parse(localStorage.getItem('library_borrowings')) || [];
        notifications = JSON.parse(localStorage.getItem('library_notifications')) || [];
        activities = JSON.parse(localStorage.getItem('library_activities')) || [];
        bookRequests = JSON.parse(localStorage.getItem('library_book_requests')) || [];
        
        // Validate and clean data
        validateAndCleanData();
    } catch (error) {
        console.error('Error loading data from localStorage:', error);
        // Initialize with empty arrays if there's an error
        books = [];
        users = [];
        borrowings = [];
        notifications = [];
        activities = [];
        bookRequests = [];
    }
    
    // Initialize with default admin user if no users exist
    if (users.length === 0) {
        const defaultUsers = [
            {
                id: generateId(),
                name: 'Admin User',
                email: 'admin@library.com',
                password: 'admin123',
                role: 'admin',
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                name: 'John Smith',
                email: 'john@student.com',
                password: 'student123',
                role: 'student',
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                name: 'Sarah Johnson',
                email: 'sarah@student.com',
                password: 'student123',
                role: 'student',
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                name: 'Mike Wilson',
                email: 'mike@librarian.com',
                password: 'librarian123',
                role: 'librarian',
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                name: 'Emily Davis',
                email: 'emily@student.com',
                password: 'student123',
                role: 'student',
                createdAt: new Date().toISOString()
            }
        ];
        users.push(...defaultUsers);
        saveUsers();
    }
    
    // Initialize with sample books if no books exist
    if (books.length === 0) {
        const sampleBooks = [
            {
                id: generateId(),
                title: 'The Great Gatsby',
                author: 'F. Scott Fitzgerald',
                isbn: '978-0743273565',
                category: 'literature',
                year: 1925,
                copies: 3,
                availableCopies: 3,
                description: 'A classic American novel about the Jazz Age.',
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                title: 'To Kill a Mockingbird',
                author: 'Harper Lee',
                isbn: '978-0446310789',
                category: 'literature',
                year: 1960,
                copies: 2,
                availableCopies: 2,
                description: 'A powerful story about racial injustice in the American South.',
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                title: '1984',
                author: 'George Orwell',
                isbn: '978-0451524935',
                category: 'fiction',
                year: 1949,
                copies: 4,
                availableCopies: 4,
                description: 'A dystopian novel about totalitarianism and surveillance.',
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                title: 'Pride and Prejudice',
                author: 'Jane Austen',
                isbn: '978-0141439518',
                category: 'romance',
                year: 1813,
                copies: 2,
                availableCopies: 2,
                description: 'A classic romance novel about love and social class in Georgian-era England.',
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                title: 'The Hobbit',
                author: 'J.R.R. Tolkien',
                isbn: '978-0547928241',
                category: 'fantasy',
                year: 1937,
                copies: 3,
                availableCopies: 3,
                description: 'An epic fantasy adventure about a hobbit\'s journey to reclaim a dwarf kingdom.',
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                title: 'The Catcher in the Rye',
                author: 'J.D. Salinger',
                isbn: '978-0316769488',
                category: 'literature',
                year: 1951,
                copies: 2,
                availableCopies: 2,
                description: 'A coming-of-age story about teenage alienation and loss of innocence.',
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                title: 'Brave New World',
                author: 'Aldous Huxley',
                isbn: '978-0060850524',
                category: 'science-fiction',
                year: 1932,
                copies: 2,
                availableCopies: 2,
                description: 'A dystopian novel about a futuristic society controlled by technology and conditioning.',
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                title: 'The Alchemist',
                author: 'Paulo Coelho',
                isbn: '978-0062315007',
                category: 'philosophy',
                year: 1988,
                copies: 3,
                availableCopies: 3,
                description: 'A philosophical novel about following your dreams and listening to your heart.',
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                title: 'The Kite Runner',
                author: 'Khaled Hosseini',
                isbn: '978-1594631931',
                category: 'drama',
                year: 2003,
                copies: 2,
                availableCopies: 2,
                description: 'A powerful story about friendship, betrayal, and redemption in Afghanistan.',
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                title: 'The Book Thief',
                author: 'Markus Zusak',
                isbn: '978-0375842207',
                category: 'historical-fiction',
                year: 2005,
                copies: 2,
                availableCopies: 2,
                description: 'A story about a girl who steals books during Nazi Germany.',
                createdAt: new Date().toISOString()
            }
        ];
        books.push(...sampleBooks);
        saveBooks();
    }
}

function saveData() {
    saveBooks();
    saveUsers();
    saveBorrowings();
    saveNotifications();
    saveActivities();
}

function saveBooks() {
    try {
        localStorage.setItem('library_books', JSON.stringify(books));
    } catch (error) {
        console.error('Error saving books:', error);
        if (error.name === 'QuotaExceededError') {
            showNotification('Storage limit reached. Please clear some data.', 'warning');
        }
    }
}

function saveUsers() {
    try {
        localStorage.setItem('library_users', JSON.stringify(users));
    } catch (error) {
        console.error('Error saving users:', error);
    }
}

function saveBorrowings() {
    try {
        localStorage.setItem('library_borrowings', JSON.stringify(borrowings));
    } catch (error) {
        console.error('Error saving borrowings:', error);
    }
}

function saveNotifications() {
    try {
        localStorage.setItem('library_notifications', JSON.stringify(notifications));
    } catch (error) {
        console.error('Error saving notifications:', error);
    }
}

function saveActivities() {
    try {
        localStorage.setItem('library_activities', JSON.stringify(activities));
    } catch (error) {
        console.error('Error saving activities:', error);
    }
}

// Data validation and cleaning
function validateAndCleanData() {
    // Ensure all arrays are arrays
    if (!Array.isArray(books)) books = [];
    if (!Array.isArray(users)) users = [];
    if (!Array.isArray(borrowings)) borrowings = [];
    if (!Array.isArray(notifications)) notifications = [];
    if (!Array.isArray(activities)) activities = [];
    
    // Clean up borrowings - remove invalid entries
    borrowings = borrowings.filter(borrowing => {
        return borrowing && 
               borrowing.id && 
               borrowing.bookId && 
               borrowing.userId && 
               borrowing.bookTitle && 
               borrowing.userName &&
               borrowing.issueDate &&
               borrowing.dueDate;
    });
    
    // Clean up books - ensure required fields exist
    books = books.filter(book => {
        return book && 
               book.id && 
               book.title && 
               book.author && 
               book.isbn &&
               typeof book.copies === 'number' &&
               typeof book.availableCopies === 'number';
    });
    
    // Clean up users - ensure required fields exist
    users = users.filter(user => {
        return user && 
               user.id && 
               user.name && 
               user.email && 
               user.role;
    });
    
    // Clean up notifications - ensure required fields exist
    notifications = notifications.filter(notification => {
        return notification && 
               notification.id && 
               notification.title && 
               notification.message &&
               notification.type;
    });
    
    // Clean up activities - ensure required fields exist
    activities = activities.filter(activity => {
        return activity && 
               activity.id && 
               activity.message &&
               activity.type;
    });
    
    // Limit data size to prevent storage issues
    if (notifications.length > 100) {
        notifications = notifications.slice(0, 100);
    }
    
    if (activities.length > 200) {
        activities = activities.slice(0, 200);
    }
}

// Function to clear old data when storage is full
function clearOldData() {
    // Keep only recent notifications and activities
    if (notifications.length > 50) {
        notifications = notifications.slice(0, 50);
    }
    
    if (activities.length > 100) {
        activities = activities.slice(0, 100);
    }
    
    saveNotifications();
    saveActivities();
}

// Authentication Functions
function checkAuthStatus() {
    try {
        const savedUser = localStorage.getItem('library_current_user');
        if (savedUser) {
            currentUser = JSON.parse(savedUser);
            showMainApp();
            updateUI();
        } else {
            showAuthModal();
        }
    } catch (error) {
        console.error('Error checking auth status:', error);
        showAuthModal();
    }
}

function showAuthModal() {
    document.getElementById('authModal').classList.add('active');
    document.getElementById('mainApp').classList.add('hidden');
}

function showMainApp() {
    document.getElementById('authModal').classList.remove('active');
    document.getElementById('mainApp').classList.remove('hidden');
}

function switchAuth(type) {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    
    if (type === 'signup') {
        loginForm.classList.remove('active');
        signupForm.classList.add('active');
    } else {
        signupForm.classList.remove('active');
        loginForm.classList.add('active');
    }
}

function login(email, password, role) {
    try {
        const user = users.find(u => 
            u.email.toLowerCase() === email.toLowerCase() && 
            u.password === password && 
            u.role === role
        );
        
        if (user) {
            currentUser = user;
            localStorage.setItem('library_current_user', JSON.stringify(user));
            showMainApp();
            updateUI();
            addActivity('User logged in', 'info');
            return true;
        }
        return false;
    } catch (error) {
        console.error('Error during login:', error);
        return false;
    }
}

function signup(name, email, password, role) {
    // Check if user already exists
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
        return false;
    }
    
    const newUser = {
        id: generateId(),
        name: name,
        email: email,
        password: password,
        role: role,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    saveUsers();
    
    // Auto-login after signup
    currentUser = newUser;
    localStorage.setItem('library_current_user', JSON.stringify(newUser));
    showMainApp();
    updateUI();
    addActivity('New user registered', 'info');
    return true;
}

function logout() {
    currentUser = null;
    localStorage.removeItem('library_current_user');
    showAuthModal();
    addActivity('User logged out', 'info');
}

// Event Listeners
function setupEventListeners() {
    // Auth forms
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('signupForm').addEventListener('submit', handleSignup);
    
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => switchTab(item.dataset.tab));
    });
    
    // Book management
    document.getElementById('addBookForm').addEventListener('submit', handleAddBook);
    document.getElementById('editBookForm').addEventListener('submit', handleEditBook);
    
    // User management
    document.getElementById('addUserForm').addEventListener('submit', handleAddUser);
    
    // Issue/Return
    document.getElementById('issueForm').addEventListener('submit', handleIssueBook);
    
    // Profile
    document.getElementById('profileForm').addEventListener('submit', handleUpdateProfile);
    
    // Book requests
    document.getElementById('bookRequestForm').addEventListener('submit', handleBookRequest);
    
    // Password reset
    document.getElementById('passwordResetForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('resetEmail').value;
        const role = document.getElementById('resetRole').value;
        handlePasswordReset(email, role);
    });
    
    // Search and filters
    document.getElementById('bookSearch').addEventListener('input', filterBooks);
    document.getElementById('categoryFilter').addEventListener('change', filterBooks);
    document.getElementById('statusFilter').addEventListener('change', filterBooks);
    document.getElementById('yearFilter').addEventListener('change', filterBooks);
    
    // Notifications
    document.getElementById('notificationIcon').addEventListener('click', showNotifications);
    
    // My Books tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const section = this.dataset.section;
            switchMyBooksSection(section);
    });
});

    // Close modals when clicking outside
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeModal(e.target.id);
        }
    });
    
    // Setup search suggestions
    setupSearchSuggestions();
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const role = document.getElementById('loginRole').value;
    
    if (login(email, password, role)) {
        showNotification('Login successful!', 'success');
    } else {
        showNotification('Invalid credentials. Please try again.', 'error');
    }
}

function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const role = document.getElementById('signupRole').value;
    
    if (signup(name, email, password, role)) {
        showNotification('Account created successfully!', 'success');
    } else {
        showNotification('Email already exists. Please use a different email.', 'error');
    }
}

// UI Functions
function updateUI() {
    if (!currentUser) return;
    
    // Update header
    document.getElementById('userName').textContent = currentUser.name;
    document.getElementById('userRole').textContent = currentUser.role;
    document.getElementById('dashboardUserName').textContent = currentUser.name;
    
    // Update profile
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;
    document.getElementById('profileRole').textContent = currentUser.role;
    document.getElementById('profileNameInput').value = currentUser.name;
    document.getElementById('profileEmailInput').value = currentUser.email;
    
    // Show/hide admin-only elements
    const adminElements = document.querySelectorAll('.admin-only');
    adminElements.forEach(el => {
        el.style.display = currentUser.role === 'admin' ? 'block' : 'none';
    });
    
    // Update dashboard
    updateDashboard();
    
    // Load current tab
    loadCurrentTab();
}

function updateDashboard() {
    const totalBooks = books.length;
    const availableBooks = books.reduce((sum, book) => sum + book.availableCopies, 0);
    const totalUsers = users.length;
    const overdueBooks = borrowings.filter(b => 
        new Date(b.dueDate) < new Date() && !b.returnDate
    ).length;
    
    document.getElementById('totalBooks').textContent = totalBooks;
    document.getElementById('availableBooks').textContent = availableBooks;
    document.getElementById('totalUsers').textContent = totalUsers;
    document.getElementById('overdueBooks').textContent = overdueBooks;
    
    // Update recent activities
    updateRecentActivities();
    
    // Update notification count
    updateNotificationCount();
}

function updateRecentActivities() {
    const recentActivities = activities.slice(-5).reverse();
    const container = document.getElementById('recentActivities');
    
    if (recentActivities.length === 0) {
        container.innerHTML = '<p class="no-data">No recent activities</p>';
        return;
    }
    
    container.innerHTML = recentActivities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon">
                <i class="fas fa-${getActivityIcon(activity.type)}"></i>
            </div>
            <div class="activity-content">
                <div class="activity-text">${activity.message}</div>
                <div class="activity-time">${formatDate(activity.timestamp)}</div>
            </div>
        </div>
    `).join('');
}

function getActivityIcon(type) {
    const icons = {
        'info': 'info-circle',
        'success': 'check-circle',
        'warning': 'exclamation-triangle',
        'error': 'times-circle'
    };
    return icons[type] || 'info-circle';
}

function updateNotificationCount() {
    const unreadCount = notifications.filter(n => !n.read).length;
    const badge = document.getElementById('notificationCount');
    
    if (unreadCount > 0) {
        badge.textContent = unreadCount;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

// Tab Management
function switchTab(tabId) {
    console.log('Switching to tab:', tabId);
    
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    const navItem = document.querySelector(`[data-tab="${tabId}"]`);
    if (navItem) {
        navItem.classList.add('active');
    } else {
        console.error('Navigation item not found for tab:', tabId);
    }
    
    // Update content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    const tabContent = document.getElementById(tabId);
    if (tabContent) {
        tabContent.classList.add('active');
    } else {
        console.error('Tab content not found for tab:', tabId);
    }
    
    // Load tab content
    loadTabContent(tabId);
}

function loadCurrentTab() {
    const activeTab = document.querySelector('.nav-item.active');
    if (activeTab) {
        loadTabContent(activeTab.dataset.tab);
    }
}

function loadTabContent(tabId) {
    switch (tabId) {
        case 'dashboard':
            updateDashboard();
            break;
        case 'books':
            loadBooks();
            break;
        case 'issue-return':
            loadIssueReturn();
            break;
        case 'my-books':
            loadMyBooks();
            break;
        case 'users':
            loadUsers();
            break;
        case 'reports':
            loadReports();
            break;
        case 'profile':
            loadProfile();
            break;
    }
}

// Book Management
function loadBooks() {
    const container = document.getElementById('booksList');
    
    if (books.length === 0) {
        container.innerHTML = '<p class="no-data">No books available</p>';
        return;
    }

    container.innerHTML = books.map(book => `
        <div class="book-card">
            <div class="book-header">
                <div>
                    <div class="book-title">${book.title}</div>
                    <div class="book-author">by ${book.author}</div>
                </div>
                <span class="book-status ${book.availableCopies > 0 ? 'available' : 'borrowed'}">
                    ${book.availableCopies > 0 ? 'Available' : 'Borrowed'}
                </span>
            </div>
            <div class="book-details">
                <div class="book-detail">
                    <span>ISBN:</span>
                    <span>${book.isbn}</span>
                </div>
                <div class="book-detail">
                    <span>Category:</span>
                    <span>${book.category}</span>
                </div>
                <div class="book-detail">
                    <span>Year:</span>
                    <span>${book.year}</span>
                </div>
                <div class="book-detail">
                    <span>Available:</span>
                    <span>${book.availableCopies}/${book.copies}</span>
                </div>
            </div>
            <div class="book-actions">
                ${currentUser.role !== 'student' ? `
                    <button class="btn btn-primary btn-sm" onclick="editBook('${book.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteBook('${book.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                ` : ''}
                <button class="btn btn-info btn-sm" onclick="viewBookDetails('${book.id}')">
                    <i class="fas fa-eye"></i> Details
                </button>
            </div>
        </div>
    `).join('');
}

function handleAddBook(e) {
    e.preventDefault();
    
    const newBook = {
        id: generateId(),
        title: document.getElementById('bookTitle').value,
        author: document.getElementById('bookAuthor').value,
        isbn: document.getElementById('bookISBN').value,
        category: document.getElementById('bookCategory').value,
        year: parseInt(document.getElementById('bookYear').value),
        copies: parseInt(document.getElementById('bookCopies').value),
        availableCopies: parseInt(document.getElementById('bookCopies').value),
        description: document.getElementById('bookDescription').value,
        createdAt: new Date().toISOString()
    };
    
    books.push(newBook);
    saveBooks();
    
    closeModal('addBookModal');
    e.target.reset();
    loadBooks();
    updateDashboard();
    addActivity(`Book "${newBook.title}" added`, 'success');
    showNotification('Book added successfully!', 'success');
}

function editBook(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;
    
    document.getElementById('editBookId').value = book.id;
    document.getElementById('editBookTitle').value = book.title;
    document.getElementById('editBookAuthor').value = book.author;
    document.getElementById('editBookISBN').value = book.isbn;
    document.getElementById('editBookCategory').value = book.category;
    document.getElementById('editBookYear').value = book.year;
    document.getElementById('editBookCopies').value = book.copies;
    document.getElementById('editBookDescription').value = book.description;
    
    openModal('editBookModal');
}

function handleEditBook(e) {
    e.preventDefault();
    
    const bookId = document.getElementById('editBookId').value;
    const book = books.find(b => b.id === bookId);
    if (!book) return;
    
    const oldTitle = book.title;
    
    book.title = document.getElementById('editBookTitle').value;
    book.author = document.getElementById('editBookAuthor').value;
    book.isbn = document.getElementById('editBookISBN').value;
    book.category = document.getElementById('editBookCategory').value;
    book.year = parseInt(document.getElementById('editBookYear').value);
    book.copies = parseInt(document.getElementById('editBookCopies').value);
    book.description = document.getElementById('editBookDescription').value;
    
    // Adjust available copies if total copies decreased
    const borrowedCount = book.copies - book.availableCopies;
    if (book.copies < borrowedCount) {
        book.availableCopies = 0;
    } else {
        book.availableCopies = book.copies - borrowedCount;
    }
    
    saveBooks();
    
    closeModal('editBookModal');
    loadBooks();
    updateDashboard();
    addActivity(`Book "${oldTitle}" updated`, 'info');
    showNotification('Book updated successfully!', 'success');
}

function deleteBook(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;
    
    // Check if book is currently borrowed
    const isBorrowed = borrowings.some(b => b.bookId === bookId && !b.returnDate);
    if (isBorrowed) {
        showNotification('Cannot delete book that is currently borrowed', 'error');
        return;
    }

    showConfirmation(
        `Are you sure you want to delete "${book.title}"?`,
        () => {
            books = books.filter(b => b.id !== bookId);
            saveBooks();
            loadBooks();
            updateDashboard();
            addActivity(`Book "${book.title}" deleted`, 'warning');
            showNotification('Book deleted successfully!', 'success');
        }
    );
}

function filterBooks() {
    const searchTerm = document.getElementById('bookSearch').value.toLowerCase();
    const categoryFilter = document.getElementById('categoryFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const yearFilter = document.getElementById('yearFilter').value;
    
    const filteredBooks = books.filter(book => {
        const matchesSearch = book.title.toLowerCase().includes(searchTerm) ||
                            book.author.toLowerCase().includes(searchTerm) ||
                            book.isbn.toLowerCase().includes(searchTerm);
        
        const matchesCategory = !categoryFilter || book.category === categoryFilter;
        
        const matchesStatus = !statusFilter || 
                            (statusFilter === 'available' && book.availableCopies > 0) ||
                            (statusFilter === 'borrowed' && book.availableCopies === 0);
        
        let matchesYear = true;
        if (yearFilter) {
            const bookYear = book.year;
            switch (yearFilter) {
                case '2020-2024': matchesYear = bookYear >= 2020; break;
                case '2010-2019': matchesYear = bookYear >= 2010 && bookYear < 2020; break;
                case '2000-2009': matchesYear = bookYear >= 2000 && bookYear < 2010; break;
                case '1990-1999': matchesYear = bookYear >= 1990 && bookYear < 2000; break;
                case '1980-1989': matchesYear = bookYear >= 1980 && bookYear < 1990; break;
                case '1970-1979': matchesYear = bookYear >= 1970 && bookYear < 1980; break;
                case '1960-1969': matchesYear = bookYear >= 1960 && bookYear < 1970; break;
                case '1950-1959': matchesYear = bookYear >= 1950 && bookYear < 1960; break;
                case '1940-1949': matchesYear = bookYear >= 1940 && bookYear < 1950; break;
                case '1900-1939': matchesYear = bookYear >= 1900 && bookYear < 1940; break;
            }
        }
        
        return matchesSearch && matchesCategory && matchesStatus && matchesYear;
    });
    
    const container = document.getElementById('booksList');
    
    if (filteredBooks.length === 0) {
        container.innerHTML = '<p class="no-data">No books found matching your criteria</p>';
        return;
    }
    
    container.innerHTML = filteredBooks.map(book => `
        <div class="book-card">
            <div class="book-header">
                <div>
                    <div class="book-title">${book.title}</div>
                    <div class="book-author">by ${book.author}</div>
                </div>
                <span class="book-status ${book.availableCopies > 0 ? 'available' : 'borrowed'}">
                    ${book.availableCopies > 0 ? 'Available' : 'Borrowed'}
                </span>
            </div>
            <div class="book-details">
                <div class="book-detail">
                    <span>ISBN:</span>
                    <span>${book.isbn}</span>
                </div>
                <div class="book-detail">
                    <span>Category:</span>
                    <span>${book.category}</span>
                </div>
                <div class="book-detail">
                    <span>Year:</span>
                    <span>${book.year}</span>
                </div>
                <div class="book-detail">
                    <span>Available:</span>
                    <span>${book.availableCopies}/${book.copies}</span>
                </div>
            </div>
            <div class="book-actions">
                ${currentUser.role !== 'student' ? `
                    <button class="btn btn-primary btn-sm" onclick="editBook('${book.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteBook('${book.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                ` : ''}
                <button class="btn btn-info btn-sm" onclick="viewBookDetails('${book.id}')">
                    <i class="fas fa-eye"></i> Details
                </button>
            </div>
        </div>
    `).join('');
}

// Enhanced search with auto-suggestions
function setupSearchSuggestions() {
    const searchInput = document.getElementById('bookSearch');
    const suggestionsContainer = document.getElementById('searchSuggestions');
    
    if (!searchInput || !suggestionsContainer) return;
    
    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        
        if (searchTerm.length < 2) {
            suggestionsContainer.classList.add('hidden');
            return;
        }
        
        const suggestions = books.filter(book => 
            book.title.toLowerCase().includes(searchTerm) ||
            book.author.toLowerCase().includes(searchTerm) ||
            book.isbn.toLowerCase().includes(searchTerm)
        ).slice(0, 5);
        
        if (suggestions.length > 0) {
            suggestionsContainer.innerHTML = suggestions.map(book => `
                <div class="search-suggestion-item" onclick="selectSuggestion('${book.title}')">
                    <strong>${book.title}</strong> by ${book.author}
                </div>
            `).join('');
            suggestionsContainer.classList.remove('hidden');
        } else {
            suggestionsContainer.classList.add('hidden');
        }
    });
    
    // Hide suggestions when clicking outside
    document.addEventListener('click', function(e) {
        if (!searchInput.contains(e.target) && !suggestionsContainer.contains(e.target)) {
            suggestionsContainer.classList.add('hidden');
        }
    });
}

function selectSuggestion(title) {
    document.getElementById('bookSearch').value = title;
    document.getElementById('searchSuggestions').classList.add('hidden');
    filterBooks();
}

// Issue/Return Management
function loadIssueReturn() {
    console.log('Loading Issue/Return section...');
    console.log('Available users:', users);
    
    // Populate book select
    const availableBooks = books.filter(book => book.availableCopies > 0);
    const bookSelect = document.getElementById('issueBookSelect');
    
    if (bookSelect) {
        bookSelect.innerHTML = '<option value="">Choose a book...</option>' +
            availableBooks.map(book => `
                <option value="${book.id}">${book.title} by ${book.author} (${book.availableCopies} available)</option>
            `).join('');
        console.log('Book select populated with', availableBooks.length, 'books');
    } else {
        console.error('Book select element not found');
    }
    
    // Populate user select - show all users, not just students
    const allUsers = users.filter(user => user.role !== 'admin'); // Show librarians and students
    const userSelect = document.getElementById('issueUserSelect');
    
    if (userSelect) {
        userSelect.innerHTML = '<option value="">Choose a user...</option>' +
            allUsers.map(user => `
                <option value="${user.id}">${user.name} (${user.email}) - ${user.role}</option>
            `).join('');
        console.log('User select populated with', allUsers.length, 'users');
    } else {
        console.error('User select element not found');
    }
    
    // Set default dates
    const today = new Date().toISOString().split('T')[0];
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + DEFAULT_DUE_DAYS);
    
    const issueDateInput = document.getElementById('issueDate');
    const dueDateInput = document.getElementById('dueDate');
    
    if (issueDateInput) issueDateInput.value = today;
    if (dueDateInput) dueDateInput.value = dueDate.toISOString().split('T')[0];
    
    // Load borrowed books for return
    loadBorrowedBooksForReturn();
}

function handleIssueBook(e) {
    e.preventDefault();
    
    const bookId = document.getElementById('issueBookSelect').value;
    const userId = document.getElementById('issueUserSelect').value;
    const issueDate = document.getElementById('issueDate').value;
    const dueDate = document.getElementById('dueDate').value;

    if (!bookId || !userId) {
        showNotification('Please select both a book and a user', 'error');
        return;
    }

    const book = books.find(b => b.id === bookId);
    const user = users.find(u => u.id === userId);
    
    if (!book || !user) {
        showNotification('Invalid book or user selection', 'error');
        return;
    }

    if (book.availableCopies <= 0) {
        showNotification('This book is not available for borrowing', 'error');
        return;
    }
    
    // Create borrowing record
    const borrowing = {
        id: generateId(),
                bookId: bookId,
        userId: userId,
        bookTitle: book.title,
        userName: user.name,
        issueDate: issueDate,
                dueDate: dueDate,
                returnDate: null,
        fine: 0,
        createdAt: new Date().toISOString()
    };
    
    borrowings.push(borrowing);
    book.availableCopies--;
    
    saveBorrowings();
    saveBooks();
    
    e.target.reset();
    loadIssueReturn();
    updateDashboard();
    addActivity(`Book "${book.title}" issued to ${user.name}`, 'success');
    showNotification('Book issued successfully!', 'success');
    
    // Check for overdue notifications
    checkOverdueBooks();
}

function loadBorrowedBooksForReturn() {
    const borrowedBooks = borrowings.filter(b => !b.returnDate);
    const container = document.getElementById('borrowedBooksList');
    
    if (borrowedBooks.length === 0) {
        container.innerHTML = '<p class="no-data">No books currently borrowed</p>';
        return;
    }
    
    container.innerHTML = borrowedBooks.map(borrowing => {
        const book = books.find(b => b.id === borrowing.bookId);
        const user = users.find(u => u.id === borrowing.userId);
        const isOverdue = new Date(borrowing.dueDate) < new Date();
        const fine = isOverdue ? calculateFine(borrowing.dueDate) : 0;
        const daysUntilDue = getDaysUntilDue(borrowing.dueDate);
        const statusClass = isOverdue ? 'overdue' : (daysUntilDue <= 3 ? 'warning' : 'normal');
        
        return `
            <div class="borrowed-book-item ${statusClass}">
                <div class="borrowed-book-header">
                    <div class="borrowed-book-title">${borrowing.bookTitle}</div>
                    <div class="borrowed-book-status ${statusClass}">
                        ${isOverdue ? 'OVERDUE' : (daysUntilDue <= 3 ? 'DUE SOON' : 'ACTIVE')}
                    </div>
                </div>
                <div class="borrowed-book-details">
                    <div class="detail-row">
                        <span class="detail-label"><i class="fas fa-user"></i> Borrower:</span>
                        <span class="detail-value">${borrowing.userName}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label"><i class="fas fa-calendar-plus"></i> Issue Date:</span>
                        <span class="detail-value">${formatDate(borrowing.issueDate)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label"><i class="fas fa-calendar-check"></i> Due Date:</span>
                        <span class="detail-value">${formatDate(borrowing.dueDate)}</span>
                    </div>
                    ${isOverdue ? `
                        <div class="detail-row overdue-alert">
                            <span class="detail-label"><i class="fas fa-exclamation-triangle"></i> Overdue by:</span>
                            <span class="detail-value">${getDaysOverdue(borrowing.dueDate)} days</span>
                        </div>
                    ` : daysUntilDue <= 3 ? `
                        <div class="detail-row warning-alert">
                            <span class="detail-label"><i class="fas fa-clock"></i> Due in:</span>
                            <span class="detail-value">${daysUntilDue} days</span>
                        </div>
                    ` : ''}
                    ${fine > 0 ? `
                        <div class="detail-row fine-alert">
                            <span class="detail-label"><i class="fas fa-dollar-sign"></i> Fine:</span>
                            <span class="detail-value">$${fine.toFixed(2)}</span>
                        </div>
                    ` : ''}
                </div>
                <div class="borrowed-book-actions">
                    <button class="btn btn-success btn-sm" onclick="returnBook('${borrowing.id}')">
                        <i class="fas fa-undo"></i> Return Book
                    </button>
                    ${fine > 0 ? `
                        <button class="btn btn-warning btn-sm" onclick="collectFine('${borrowing.id}', ${fine})">
                            <i class="fas fa-dollar-sign"></i> Collect Fine
                        </button>
                    ` : ''}
                    <button class="btn btn-info btn-sm" onclick="extendDueDate('${borrowing.id}')">
                        <i class="fas fa-calendar-plus"></i> Extend
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function returnBook(borrowingId) {
    const borrowing = borrowings.find(b => b.id === borrowingId);
    if (!borrowing) return;
    
    const book = books.find(b => b.id === borrowing.bookId);
    if (!book) return;
    
    borrowing.returnDate = new Date().toISOString().split('T')[0];
    borrowing.fine = calculateFine(borrowing.dueDate);
    
    book.availableCopies++;
    
    saveBorrowings();
    saveBooks();
    
    loadBorrowedBooksForReturn();
    updateDashboard();
    addActivity(`Book "${borrowing.bookTitle}" returned by ${borrowing.userName}`, 'success');
    showNotification('Book returned successfully!', 'success');
}

function collectFine(borrowingId, fineAmount) {
    const borrowing = borrowings.find(b => b.id === borrowingId);
    if (!borrowing) return;
    
    borrowing.fine = 0; // Mark fine as collected
    
    saveBorrowings();
    loadBorrowedBooksForReturn();
    addActivity(`Fine of $${fineAmount.toFixed(2)} collected for "${borrowing.bookTitle}"`, 'success');
    showNotification('Fine collected successfully!', 'success');
}

function extendDueDate(borrowingId) {
    const borrowing = borrowings.find(b => b.id === borrowingId);
    if (!borrowing) return;
    
    // Extend by 7 more days
    const currentDueDate = new Date(borrowing.dueDate);
    currentDueDate.setDate(currentDueDate.getDate() + 7);
    borrowing.dueDate = currentDueDate.toISOString().split('T')[0];
    
    saveBorrowings();
    loadBorrowedBooksForReturn();
    addActivity(`Due date extended for "${borrowing.bookTitle}"`, 'info');
    showNotification('Due date extended by 7 days!', 'success');
}

// My Books (for students)
function loadMyBooks() {
    if (currentUser.role === 'student') {
        const myBorrowings = borrowings.filter(b => b.userId === currentUser.id && !b.returnDate);
        const container = document.getElementById('myBorrowedBooks');
        
        if (myBorrowings.length === 0) {
            container.innerHTML = '<p class="no-data">You haven\'t borrowed any books yet</p>';
            return;
        }
        
        container.innerHTML = myBorrowings.map(borrowing => {
            const isOverdue = new Date(borrowing.dueDate) < new Date() && !borrowing.returnDate;
            const fine = isOverdue ? calculateFine(borrowing.dueDate) : 0;
            
            return `
                <div class="my-book-card ${isOverdue ? 'overdue' : ''}">
                    <div class="my-book-title">${borrowing.bookTitle}</div>
                    <div class="my-book-author">Borrowed on ${formatDate(borrowing.issueDate)}</div>
                    <div class="my-book-details">
                        <div class="my-book-detail">
                            <span>Due Date:</span>
                            <span>${formatDate(borrowing.dueDate)}</span>
                        </div>
                        <div class="my-book-detail">
                            <span>Status:</span>
                            <span>${borrowing.returnDate ? 'Returned' : (isOverdue ? 'Overdue' : 'Active')}</span>
                        </div>
                        ${borrowing.returnDate ? `
                            <div class="my-book-detail">
                                <span>Return Date:</span>
                                <span>${formatDate(borrowing.returnDate)}</span>
                            </div>
                        ` : ''}
                    </div>
                    ${fine > 0 ? `
                        <div class="my-book-fine">
                            <i class="fas fa-exclamation-triangle"></i>
                            Overdue Fine: $${fine.toFixed(2)}
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }
}

function switchMyBooksSection(section) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-section="${section}"]`).classList.add('active');
    
    // Update sections
    document.querySelectorAll('.my-books-section').forEach(s => {
        s.classList.remove('active');
    });
    document.getElementById(`my${section.charAt(0).toUpperCase() + section.slice(1)}`).classList.add('active');
    
    // Load content based on section
    switch (section) {
        case 'borrowed':
            loadMyBooks();
            break;
        case 'requests':
            loadMyBookRequests();
            break;
        case 'history':
            loadMyBorrowingHistory();
            break;
    }
}

// User Management (Admin only)
function loadUsers() {
    if (currentUser.role !== 'admin') return;
    
    const container = document.getElementById('usersList');
    
    if (users.length === 0) {
        container.innerHTML = '<p class="no-data">No users found</p>';
        return;
    }
    
    container.innerHTML = users.map(user => `
        <div class="user-card">
            <div class="user-header">
                <div class="user-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="user-info">
                    <h3>${user.name}</h3>
                    <div class="user-email">${user.email}</div>
                    <span class="role-badge">${user.role}</span>
                </div>
            </div>
            <div class="user-actions">
                <button class="btn btn-primary btn-sm" onclick="editUser('${user.id}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                ${user.id !== currentUser.id ? `
                    <button class="btn btn-danger btn-sm" onclick="deleteUser('${user.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

function handleAddUser(e) {
    e.preventDefault();
    
    const newUser = {
        id: generateId(),
        name: document.getElementById('newUserName').value,
        email: document.getElementById('newUserEmail').value,
        password: document.getElementById('newUserPassword').value,
        role: document.getElementById('newUserRole').value,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    saveUsers();
    
    closeModal('addUserModal');
    e.target.reset();
    loadUsers();
    updateDashboard();
    addActivity(`User "${newUser.name}" added`, 'success');
    showNotification('User added successfully!', 'success');
}

// Reports (Admin only)
function loadReports() {
    if (currentUser.role !== 'admin') return;
    
    // Borrowing statistics
    const totalBorrowings = borrowings.length;
    const activeBorrowings = borrowings.filter(b => !b.returnDate).length;
    const returnedBorrowings = borrowings.filter(b => b.returnDate).length;
    const overdueBorrowings = borrowings.filter(b => 
        new Date(b.dueDate) < new Date() && !b.returnDate
    ).length;
    
    const statsContainer = document.getElementById('borrowingStats');
    statsContainer.innerHTML = `
        <div class="stat-item">
            <span class="stat-label">Total Borrowings:</span>
            <span class="stat-value">${totalBorrowings}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Active Borrowings:</span>
            <span class="stat-value">${activeBorrowings}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Returned Books:</span>
            <span class="stat-value">${returnedBorrowings}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Overdue Books:</span>
            <span class="stat-value">${overdueBorrowings}</span>
        </div>
    `;
    
    // Overdue books
    const overdueBooks = borrowings.filter(b => 
        new Date(b.dueDate) < new Date() && !b.returnDate
    );
    
    const overdueContainer = document.getElementById('overdueList');
    if (overdueBooks.length === 0) {
        overdueContainer.innerHTML = '<p class="no-data">No overdue books</p>';
    } else {
        overdueContainer.innerHTML = overdueBooks.map(borrowing => {
            const daysOverdue = getDaysOverdue(borrowing.dueDate);
            const fine = calculateFine(borrowing.dueDate);
            
            return `
                <div class="overdue-item">
                    <div class="overdue-title">${borrowing.bookTitle}</div>
                    <div class="overdue-details">
                        Borrowed by: ${borrowing.userName}<br>
                        Due Date: ${formatDate(borrowing.dueDate)}<br>
                        Days Overdue: ${daysOverdue}<br>
                        Fine: $${fine.toFixed(2)}
                    </div>
                </div>
            `;
        }).join('');
    }
    
    // Fine statistics
    const totalFines = borrowings.reduce((sum, b) => sum + b.fine, 0);
    const collectedFines = borrowings.filter(b => b.returnDate).reduce((sum, b) => sum + b.fine, 0);
    const pendingFines = totalFines - collectedFines;
    
    const fineContainer = document.getElementById('fineStats');
    fineContainer.innerHTML = `
        <div class="stat-item">
            <span class="stat-label">Total Fines Generated:</span>
            <span class="stat-value">$${totalFines.toFixed(2)}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Fines Collected:</span>
            <span class="stat-value">$${collectedFines.toFixed(2)}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Pending Fines:</span>
            <span class="stat-value">$${pendingFines.toFixed(2)}</span>
        </div>
    `;
}

function generateReport() {
    const reportData = {
        generatedAt: new Date().toISOString(),
        totalBooks: books.length,
        totalUsers: users.length,
        totalBorrowings: borrowings.length,
        overdueBooks: borrowings.filter(b => new Date(b.dueDate) < new Date() && !b.returnDate).length,
        totalFines: borrowings.reduce((sum, b) => sum + b.fine, 0),
        books: books,
        borrowings: borrowings
    };
    
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `library_report_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    showNotification('Report generated and downloaded!', 'success');
}

// Profile Management
function loadProfile() {
    // Profile is already loaded in updateUI()
}

function handleUpdateProfile(e) {
    e.preventDefault();
    
    const newName = document.getElementById('profileNameInput').value;
    const newEmail = document.getElementById('profileEmailInput').value;
    const newPassword = document.getElementById('profilePassword').value;
    
    // Check if email is already taken by another user
    const emailExists = users.find(u => 
        u.email.toLowerCase() === newEmail.toLowerCase() && u.id !== currentUser.id
    );
    
    if (emailExists) {
        showNotification('Email already exists. Please use a different email.', 'error');
        return;
    }
    
    // Update user data
    currentUser.name = newName;
    currentUser.email = newEmail;
    if (newPassword) {
        currentUser.password = newPassword;
    }
    
    // Update in users array
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
    }
    
    saveUsers();
    localStorage.setItem('library_current_user', JSON.stringify(currentUser));
    
    updateUI();
    addActivity('Profile updated', 'info');
    showNotification('Profile updated successfully!', 'success');
}

// Notifications
function showNotifications() {
    const container = document.getElementById('notificationsList');
    
    if (notifications.length === 0) {
        container.innerHTML = '<p class="no-data">No notifications</p>';
    } else {
        container.innerHTML = notifications.map(notification => `
            <div class="notification-item">
                <div class="notification-icon ${notification.type}">
                    <i class="fas fa-${getNotificationIcon(notification.type)}"></i>
                </div>
                <div class="notification-content">
                    <h4>${notification.title}</h4>
                    <p>${notification.message}</p>
                    <div class="notification-time">${formatDate(notification.timestamp)}</div>
                </div>
            </div>
        `).join('');
    }
    
    // Mark notifications as read
    notifications.forEach(n => n.read = true);
    saveNotifications();
    updateNotificationCount();
    
    openModal('notificationsModal');
}

function getNotificationIcon(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'times-circle',
        'warning': 'exclamation-triangle',
        'info': 'info-circle'
    };
    return icons[type] || 'info-circle';
}

function showNotification(message, type = 'info') {
    const notification = {
        id: generateId(),
        title: type.charAt(0).toUpperCase() + type.slice(1),
        message: message,
        type: type,
        read: false,
        timestamp: new Date().toISOString()
    };
    
    notifications.unshift(notification);
    if (notifications.length > 50) {
        notifications = notifications.slice(0, 50);
    }
    
    saveNotifications();
    updateNotificationCount();
    
    // Show toast notification
    showToast(message, type);
}

function showToast(message, type) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

// Utility Functions
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString();
}

function calculateFine(dueDate) {
    const due = new Date(dueDate);
    const today = new Date();
    const daysOverdue = Math.floor((today - due) / (1000 * 60 * 60 * 24));
    return Math.max(0, daysOverdue * FINE_PER_DAY);
}

function getDaysOverdue(dueDate) {
    const due = new Date(dueDate);
    const today = new Date();
    return Math.floor((today - due) / (1000 * 60 * 60 * 24));
}

function getDaysUntilDue(dueDate) {
    const due = new Date(dueDate);
    const today = new Date();
    return Math.floor((due - today) / (1000 * 60 * 60 * 24));
}

function addActivity(message, type = 'info') {
    const activity = {
        id: generateId(),
        message: message,
        type: type,
        timestamp: new Date().toISOString()
    };
    
    activities.push(activity);
    if (activities.length > 100) {
        activities = activities.slice(-100);
    }
    
    saveActivities();
}

function checkOverdueBooks() {
    const overdueBooks = borrowings.filter(b => 
        new Date(b.dueDate) < new Date() && !b.returnDate
    );
    
    overdueBooks.forEach(borrowing => {
        const fine = calculateFine(borrowing.dueDate);
        const notification = {
            id: generateId(),
            title: 'Overdue Book',
            message: `"${borrowing.bookTitle}" is overdue. Fine: $${fine.toFixed(2)}`,
            type: 'warning',
            read: false,
            timestamp: new Date().toISOString()
        };
        
        // Check if notification already exists
        const exists = notifications.some(n => 
            n.message.includes(borrowing.bookTitle) && 
            n.type === 'warning' && 
            !n.read
        );
        
        if (!exists) {
            notifications.unshift(notification);
        }
    });
    
    saveNotifications();
    updateNotificationCount();
}

// Modal Functions
function openModal(modalId) {
    try {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
        } else {
            console.error(`Modal with id '${modalId}' not found`);
        }
    } catch (error) {
        console.error('Error opening modal:', error);
    }
}

function closeModal(modalId) {
    try {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
        }
    } catch (error) {
        console.error('Error closing modal:', error);
    }
}

function showConfirmation(message, callback) {
    try {
        const messageElement = document.getElementById('confirmationMessage');
        const buttonElement = document.getElementById('confirmActionBtn');
        
        if (messageElement && buttonElement) {
            messageElement.textContent = message;
            buttonElement.onclick = () => {
                try {
                    callback();
                } catch (error) {
                    console.error('Error in confirmation callback:', error);
                    showNotification('An error occurred while processing your request.', 'error');
                }
                closeModal('confirmationModal');
            };
            openModal('confirmationModal');
        } else {
            console.error('Confirmation modal elements not found');
            // Fallback to browser confirm
            if (confirm(message)) {
                callback();
            }
        }
    } catch (error) {
        console.error('Error showing confirmation:', error);
        // Fallback to browser confirm
        if (confirm(message)) {
            callback();
        }
    }
}

// Missing functions that are referenced in HTML
function viewBookDetails(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;
    
    showNotification(`Book Details: ${book.title} by ${book.author}`, 'info');
    // You can expand this to show more detailed information in a modal
}

function editUser(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    
    showNotification(`Edit user functionality for ${user.name}`, 'info');
    // You can expand this to show an edit user modal
}

function deleteUser(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    
    // Check if user has borrowed books
    const hasBorrowedBooks = borrowings.some(b => b.userId === userId && !b.returnDate);
    if (hasBorrowedBooks) {
        showNotification('Cannot delete user with active borrowed books', 'error');
        return;
    }
    
    showConfirmation(
        `Are you sure you want to delete user "${user.name}"?`,
        () => {
            users = users.filter(u => u.id !== userId);
            saveUsers();
            loadUsers();
            updateDashboard();
            addActivity(`User "${user.name}" deleted`, 'warning');
            showNotification('User deleted successfully!', 'success');
        }
    );
}

// Global functions for onclick handlers
window.switchAuth = switchAuth;
window.logout = logout;
window.openModal = openModal;
window.closeModal = closeModal;
window.switchTab = switchTab;
window.editBook = editBook;
window.deleteBook = deleteBook;
window.returnBook = returnBook;
window.collectFine = collectFine;
window.showNotifications = showNotifications;
window.generateReport = generateReport;
window.viewBookDetails = viewBookDetails;
window.editUser = editUser;
window.deleteUser = deleteUser;
window.extendDueDate = extendDueDate;
window.showPasswordReset = showPasswordReset;
window.toggleTheme = toggleTheme;

// Password Reset Functionality
function showPasswordReset() {
    openModal('passwordResetModal');
}

function handlePasswordReset(email, role) {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.role === role);
    if (user) {
        // Generate a simple reset code (in real app, this would be emailed)
        const resetCode = Math.random().toString(36).substring(2, 8).toUpperCase();
        user.resetCode = resetCode;
        user.resetCodeExpiry = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
        saveUsers();
        
        showNotification(`Password reset code: ${resetCode} (valid for 30 minutes)`, 'info');
        closeModal('passwordResetModal');
    } else {
        showNotification('User not found with the provided email and role', 'error');
    }
}

// Theme Toggle Functionality
function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('library_theme', currentTheme);
    
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        if (currentTheme === 'dark') {
            themeToggle.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
        } else {
            themeToggle.innerHTML = '<i class="fas fa-moon"></i> Dark Mode';
        }
    }
    
    showNotification(`${currentTheme.charAt(0).toUpperCase() + currentTheme.slice(1)} mode enabled`, 'info');
}

// Book Request Functionality
function handleBookRequest(e) {
    e.preventDefault();
    
    const request = {
        id: generateId(),
        userId: currentUser.id,
        userName: currentUser.name,
        bookTitle: document.getElementById('requestBookTitle').value,
        bookAuthor: document.getElementById('requestBookAuthor').value,
        reason: document.getElementById('requestBookReason').value,
        priority: document.getElementById('requestPriority').value,
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    
    bookRequests.push(request);
    saveBookRequests();
    
    closeModal('bookRequestModal');
    e.target.reset();
    
    addActivity(`Book request submitted: "${request.bookTitle}"`, 'info');
    showNotification('Book request submitted successfully!', 'success');
    
    // Update the requests tab if we're on it
    if (document.querySelector('[data-section="requests"].active')) {
        loadMyBookRequests();
    }
}

function loadMyBookRequests() {
    if (currentUser.role !== 'student') return;
    
    const myRequests = bookRequests.filter(r => r.userId === currentUser.id);
    const container = document.getElementById('myBookRequests');
    
    if (myRequests.length === 0) {
        container.innerHTML = '<p class="no-data">No book requests submitted yet</p>';
        return;
    }
    
    container.innerHTML = myRequests.map(request => `
        <div class="book-request-card ${request.status}">
            <div class="request-header">
                <h3>${request.bookTitle}</h3>
                <span class="request-status ${request.status}">${request.status.toUpperCase()}</span>
            </div>
            <div class="request-details">
                <p><strong>Author:</strong> ${request.bookAuthor}</p>
                <p><strong>Reason:</strong> ${request.reason}</p>
                <p><strong>Priority:</strong> ${request.priority}</p>
                <p><strong>Submitted:</strong> ${formatDate(request.createdAt)}</p>
            </div>
        </div>
    `).join('');
}

function loadMyBorrowingHistory() {
    if (currentUser.role !== 'student') return;
    
    const myHistory = borrowings.filter(b => b.userId === currentUser.id && b.returnDate);
    const container = document.getElementById('myBorrowingHistory');
    
    if (myHistory.length === 0) {
        container.innerHTML = '<p class="no-data">No borrowing history yet</p>';
        return;
    }
    
    container.innerHTML = myHistory.map(borrowing => `
        <div class="history-card">
            <div class="history-title">${borrowing.bookTitle}</div>
            <div class="history-details">
                <p><strong>Borrowed:</strong> ${formatDate(borrowing.issueDate)}</p>
                <p><strong>Returned:</strong> ${formatDate(borrowing.returnDate)}</p>
                <p><strong>Fine Paid:</strong> $${borrowing.fine.toFixed(2)}</p>
            </div>
        </div>
    `).join('');
}

// Save and load book requests
function saveBookRequests() {
    try {
        localStorage.setItem('library_book_requests', JSON.stringify(bookRequests));
    } catch (error) {
        console.error('Error saving book requests:', error);
    }
}

function loadBookRequests() {
    try {
        bookRequests = JSON.parse(localStorage.getItem('library_book_requests')) || [];
    } catch (error) {
        console.error('Error loading book requests:', error);
        bookRequests = [];
    }
}
