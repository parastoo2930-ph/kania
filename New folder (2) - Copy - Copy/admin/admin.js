// مدیریت پنل مدیریت کانیا مارکت
document.addEventListener('DOMContentLoaded', function() {
    console.log('پنل مدیریت کانیا مارکت بارگذاری شد');
    
    // مقداردهی اولیه
    initializeAdminPanel();
    
    // بارگذاری داده‌های نمونه
    loadSampleData();
});

// State Manager برای مدیریت حالت برنامه
class StateManager {
    constructor() {
        this.state = {
            products: [],
            orders: [],
            customers: [],
            staff: [],
            notifications: [],
            user: null,
            settings: {}
        };
        this.subscribers = [];
    }
    
    setState(key, value) {
        this.state[key] = value;
        this.notifySubscribers(key, value);
    }
    
    getState(key) {
        return this.state[key];
    }
    
    subscribe(key, callback) {
        this.subscribers.push({ key, callback });
    }
    
    notifySubscribers(key, value) {
        this.subscribers.forEach(sub => {
            if (sub.key === key || sub.key === '*') {
                sub.callback(value, key);
            }
        });
    }
}

// API Service برای ارتباط با سرور
class ApiService {
    constructor(baseURL = '/api') {
        this.baseURL = baseURL;
    }
    
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.getAuthToken()}`
            },
            ...options
        };
        
        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('API Request failed:', error);
            ErrorHandler.handleAPIError(error);
            throw error;
        }
    }
    
    getAuthToken() {
        return localStorage.getItem('adminToken') || '';
    }
    
    // متدهای محصولات
    async getProducts(filters = {}) {
        const query = new URLSearchParams(filters).toString();
        return this.request(`/products?${query}`);
    }
    
    async createProduct(productData) {
        return this.request('/products', {
            method: 'POST',
            body: JSON.stringify(productData)
        });
    }
    
    async updateProduct(id, productData) {
        return this.request(`/products/${id}`, {
            method: 'PUT',
            body: JSON.stringify(productData)
        });
    }
    
    async deleteProduct(id) {
        return this.request(`/products/${id}`, {
            method: 'DELETE'
        });
    }
    
    // متدهای سفارشات
    async getOrders(filters = {}) {
        const query = new URLSearchParams(filters).toString();
        return this.request(`/orders?${query}`);
    }
    
    async updateOrderStatus(id, status) {
        return this.request(`/orders/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status })
        });
    }
    
    // متدهای مشتریان
    async getCustomers(filters = {}) {
        const query = new URLSearchParams(filters).toString();
        return this.request(`/customers?${query}`);
    }
    
    // متدهای پرسنل
    async getStaff() {
        return this.request('/staff');
    }
    
    async createStaff(staffData) {
        return this.request('/staff', {
            method: 'POST',
            body: JSON.stringify(staffData)
        });
    }
    
    async updateStaff(id, staffData) {
        return this.request(`/staff/${id}`, {
            method: 'PUT',
            body: JSON.stringify(staffData)
        });
    }
    
    async deleteStaff(id) {
        return this.request(`/staff/${id}`, {
            method: 'DELETE'
        });
    }
}

// سیستم کش برای بهینه‌سازی
class CacheManager {
    constructor() {
        this.cache = new Map();
        this.defaultTTL = 5 * 60 * 1000; // 5 دقیقه
    }
    
    set(key, value, ttl = this.defaultTTL) {
        const item = {
            value,
            expiry: Date.now() + ttl
        };
        this.cache.set(key, item);
    }
    
    get(key) {
        const item = this.cache.get(key);
        
        if (!item) return null;
        
        if (Date.now() > item.expiry) {
            this.cache.delete(key);
            return null;
        }
        
        return item.value;
    }
    
    delete(key) {
        this.cache.delete(key);
    }
    
    clear() {
        this.cache.clear();
    }
}

// سیستم اعتبارسنجی فرم
class FormValidator {
    static validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    static validatePhone(phone) {
        const phoneRegex = /^09[0-9]{9}$/;
        return phoneRegex.test(phone.replace(/[^\d]/g, ''));
    }
    
    static validateRequired(value) {
        return value && value.trim().length > 0;
    }
    
    static validateMinLength(value, minLength) {
        return value && value.length >= minLength;
    }
    
    static validateProductForm(formData) {
        const errors = {};
        
        if (!this.validateRequired(formData.name)) {
            errors.name = 'نام محصول الزامی است';
        }
        
        if (!formData.price || formData.price <= 0) {
            errors.price = 'قیمت باید بزرگتر از صفر باشد';
        }
        
        if (!this.validateRequired(formData.category)) {
            errors.category = 'دسته‌بندی الزامی است';
        }
        
        if (formData.stock < 0) {
            errors.stock = 'موجودی نمی‌تواند منفی باشد';
        }
        
        if (!this.validateRequired(formData.description)) {
            errors.description = 'توضیحات محصول الزامی است';
        }
        
        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    }
    
    static validateStaffForm(formData) {
        const errors = {};
        
        if (!this.validateRequired(formData.name)) {
            errors.name = 'نام و نام خانوادگی الزامی است';
        }
        
        if (!this.validateRequired(formData.role)) {
            errors.role = 'سمت الزامی است';
        }
        
        if (!this.validateEmail(formData.email)) {
            errors.email = 'ایمیل معتبر نیست';
        }
        
        if (!this.validatePhone(formData.phone)) {
            errors.phone = 'شماره تلفن معتبر نیست';
        }
        
        if (!this.validateMinLength(formData.password, 6)) {
            errors.password = 'رمز عبور باید حداقل ۶ کاراکتر باشد';
        }
        
        if (formData.password !== formData.confirmPassword) {
            errors.confirmPassword = 'رمز عبور و تکرار آن مطابقت ندارند';
        }
        
        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    }
}

// سیستم گزارش‌گیری
class ReportGenerator {
    static generateSalesReport(data, options = {}) {
        const {
            format = 'pdf',
            dateRange = 'monthly',
            includeCharts = true
        } = options;
        
        const reportData = this.processSalesData(data, dateRange);
        
        if (format === 'pdf') {
            return this.generatePDF(reportData, includeCharts);
        } else if (format === 'excel') {
            return this.generateExcel(reportData);
        }
        
        return reportData;
    }
    
    static processSalesData(data, dateRange) {
        const processed = {
            summary: {
                totalSales: data.reduce((sum, item) => sum + item.amount, 0),
                totalOrders: data.length,
                averageOrderValue: data.length > 0 ? data.reduce((sum, item) => sum + item.amount, 0) / data.length : 0
            },
            trends: this.calculateTrends(data, dateRange),
            topProducts: this.getTopProducts(data)
        };
        
        return processed;
    }
    
    static calculateTrends(data, dateRange) {
        // منطق محاسبه روندها
        return [];
    }
    
    static getTopProducts(data) {
        // منطق دریافت محصولات پرفروش
        return [];
    }
    
    static generatePDF(data, includeCharts) {
        console.log('Generating PDF report...', data);
        // در حالت واقعی از کتابخانه jsPDF استفاده می‌شود
        return 'pdf-report-url';
    }
    
    static generateExcel(data) {
        console.log('Generating Excel report...', data);
        // در حالت واقعی از کتابخانه SheetJS استفاده می‌شود
        return 'excel-report-url';
    }
}

// سیستم مدیریت خطا
class ErrorHandler {
    static handleAPIError(error) {
        console.error('API Error:', error);
        
        const errorMap = {
            401: 'دسترسی غیرمجاز - لطفاً مجدداً وارد شوید',
            403: 'شما دسترسی لازم برای این عملیات را ندارید',
            404: 'منبع مورد نظر یافت نشد',
            500: 'خطای سرور - لطفاً بعداً تلاش کنید',
            'NETWORK_ERROR': 'خطای اتصال به اینترنت'
        };
        
        const message = errorMap[error.status] || errorMap[error.code] || 'خطای ناشناخته رخ داده است';
        
        showToast(message, 'error');
        
        if (error.status === 401) {
            logout();
        }
    }
    
    static handleValidationError(errors) {
        Object.values(errors).forEach(error => {
            showToast(error, 'error');
        });
    }
}

// سیستم ردیابی فعالیت‌ها
class ActivityTracker {
    static track(event, data = {}) {
        const activity = {
            event,
            timestamp: new Date().toISOString(),
            user: localStorage.getItem('adminUser'),
            ...data
        };
        
        const activities = JSON.parse(localStorage.getItem('adminActivities') || '[]');
        activities.push(activity);
        localStorage.setItem('adminActivities', JSON.stringify(activities.slice(-100)));
        
        console.log('Activity tracked:', activity);
    }
    
    static getRecentActivities(limit = 10) {
        const activities = JSON.parse(localStorage.getItem('adminActivities') || '[]');
        return activities.slice(-limit).reverse();
    }
}

// نمونه‌های سراسری
const stateManager = new StateManager();
const apiService = new ApiService();
const cacheManager = new CacheManager();

// تابع مقداردهی اولیه پنل مدیریت
function initializeAdminPanel() {
    initializeAuthSystem();
    initializeNavigation();
    initializeDashboard();
    initializeProductsSection();
    initializeOrdersSection();
    initializeCustomersSection();
    initializeStaffSection();
    initializeAnalyticsSection();
    initializeNotificationSystem();
    
    // نمایش تاریخ جاری
    updateCurrentDate();
    
    // بروزرسانی وضعیت سیستم
    updateSystemStatus();
    
    // subscribe به تغییرات state
    stateManager.subscribe('products', (products) => {
        console.log('Products updated:', products);
    });
    
    stateManager.subscribe('orders', (orders) => {
        console.log('Orders updated:', orders);
    });
}

// سیستم احراز هویت بهبود یافته
function initializeAuthSystem() {
    const authModal = document.getElementById('authModal');
    const loginForm = document.getElementById('loginForm');
    const togglePassword = document.getElementById('togglePassword');
    const logoutBtn = document.getElementById('logoutBtn');
    const quickAccessBtn = document.querySelector('.btn[onclick="quickAdminAccess()"]');
    
    // بررسی وضعیت لاگین با سیستم امن
    const authData = getSecureStorage('adminAuth');
    if (authData && authData.loggedIn) {
        hideAuthModal();
        showAdminPanel();
        stateManager.setState('user', authData.user);
        showToast(`خوش آمدید ${authData.user.name}!`, 'success');
    } else {
        showAuthModal();
    }
    
    // نمایش/مخفی کردن رمز عبور
    if (togglePassword) {
        togglePassword.addEventListener('click', function() {
            const passwordInput = document.getElementById('loginPassword');
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    }
    
    // فرم لاگین
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const username = document.getElementById('loginUsername').value;
            const password = document.getElementById('loginPassword').value;
            
            try {
                // شبیه‌سازی احراز هویت
                if ((username === 'admin' || username === 'manager') && password) {
                    const userData = {
                        id: 1,
                        username: username,
                        name: username === 'admin' ? 'مدیر سیستم' : 'ناظر فروش',
                        role: username === 'admin' ? 'admin' : 'manager',
                        permissions: ['read', 'write', 'delete']
                    };
                    
                    setSecureStorage('adminAuth', {
                        loggedIn: true,
                        user: userData,
                        loginTime: Date.now()
                    });
                    
                    localStorage.setItem('adminToken', 'simulated-jwt-token');
                    stateManager.setState('user', userData);
                    
                    hideAuthModal();
                    showAdminPanel();
                    ActivityTracker.track('USER_LOGIN', { username });
                    showToast('ورود موفقیت‌آمیز بود!', 'success');
                } else {
                    showToast('نام کاربری یا رمز عبور اشتباه است', 'error');
                }
            } catch (error) {
                ErrorHandler.handleAPIError(error);
            }
        });
    }
    
    // ورود سریع مدیریت
    if (quickAccessBtn) {
        quickAccessBtn.addEventListener('click', function(e) {
            e.preventDefault();
            quickAdminAccess();
        });
    }
    
    // دکمه خروج
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
}

// سیستم ذخیره‌سازی امن
function setSecureStorage(key, value) {
    // استفاده از سیستم جدید اگر موجود باشد
    if (window.SecureStorage && typeof window.SecureStorage.set === 'function') {
        window.SecureStorage.set(key, value, 24); // 24 ساعت
        return;
    }
    
    // Fallback امن
    try {
        const data = {
            value: value,
            timestamp: Date.now(),
            expires: Date.now() + (24 * 60 * 60 * 1000)
        };
        sessionStorage.setItem(`km_${key}`, JSON.stringify(data));
    } catch (error) {
        console.warn('ذخیره‌سازی با خطا مواجه شد:', error);
        // ذخیره در متغیر global به عنوان آخرین راه‌حل
        if (!window._km_fallback) window._km_fallback = {};
        window._km_fallback[key] = value;
    }
}

function getSecureStorage(key) {
    // استفاده از سیستم جدید اگر موجود باشد
    if (window.SecureStorage && typeof window.SecureStorage.get === 'function') {
        return window.SecureStorage.get(key);
    }
    
    // Fallback امن
    try {
        const stored = sessionStorage.getItem(`km_${key}`);
        if (!stored) {
            // چک کردن fallback global
            if (window._km_fallback && window._km_fallback[key]) {
                return window._km_fallback[key];
            }
            return null;
        }
        
        const data = JSON.parse(stored);
        
        // بررسی انقضا
        if (data.expires && Date.now() > data.expires) {
            sessionStorage.removeItem(`km_${key}`);
            return null;
        }
        
        return data.value;
    } catch (error) {
        console.warn('خواندن با خطا مواجه شد:', error);
        return null;
    }
}

// نمایش مودال احراز هویت
function showAuthModal() {
    const authModal = document.getElementById('authModal');
    if (authModal) {
        authModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

// مخفی کردن مودال احراز هویت
function hideAuthModal() {
    const authModal = document.getElementById('authModal');
    if (authModal) {
        authModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

// نمایش پنل مدیریت
function showAdminPanel() {
    const header = document.querySelector('.admin-navbar');
    const sidebar = document.getElementById('adminSidebar');
    const main = document.getElementById('adminMain');
    
    if (header) header.style.display = 'flex';
    if (sidebar) sidebar.style.display = 'flex';
    if (main) main.style.display = 'block';
    
    // بروزرسانی اطلاعات کاربر در نوار بالا
    const user = stateManager.getState('user');
    if (user) {
        const userWelcome = document.getElementById('userWelcome');
        if (userWelcome) {
            userWelcome.textContent = `خوش آمدید، ${user.name}`;
        }
    }
}

// ورود سریع مدیریت
function quickAdminAccess() {
    const adminKey = prompt('لطفاً کلید دسترسی مدیریت را وارد کنید:');
    
    // کلیدهای معتبر (در آینده از سرور بگیر)
    const validKeys = [
        'Kania@Market2024!',
        'Admin#Secure123',
        'KM@Access2024'
    ];
    
    if (validKeys.includes(adminKey)) {
        // تاخیر تصادفی برای جلوگیری از brute force
        setTimeout(() => {
            const userData = {
                id: 1,
                username: 'admin',
                name: 'مدیر سیستم',
                role: 'admin',
                permissions: ['read', 'write', 'delete'],
                quickAccess: true
            };
            
            setSecureStorage('adminAuth', {
                loggedIn: true,
                user: userData,
                loginTime: Date.now(),
                source: 'quick_access'
            });
            
            // استفاده از sessionStorage به جای localStorage
            sessionStorage.setItem('adminToken', 'temp_' + Date.now() + '_' + Math.random().toString(36).substr(2));
            
            stateManager.setState('user', userData);
            hideAuthModal();
            showAdminPanel();
            
            // لاگ امنیتی
            console.log('🔐 دسترسی سریع استفاده شد در:', new Date().toLocaleString('fa-IR'));
            
            showToast('دسترسی مدیریت فعال شد!', 'success');
        }, Math.random() * 500 + 100); // تاخیر 100-600ms
    } else {
        showToast('کلید دسترسی نامعتبر است!', 'error');
        // لاگ خطا
        console.warn('⚠️ تلاش ناموفق دسترسی سریع');
    }
}

// خروج از سیستم
function logout() {
    ActivityTracker.track('USER_LOGOUT');
    
    localStorage.removeItem('adminAuth');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    cacheManager.clear();
    stateManager.setState('user', null);
    
    location.reload();
}

// سیستم ناوبری
function initializeNavigation() {
    const navToggle = document.getElementById('navToggle');
    const adminSidebar = document.getElementById('adminSidebar');
    const sidebarCollapse = document.getElementById('sidebarCollapse');
    const menuItems = document.querySelectorAll('.menu-item');
    const sidebarSearch = document.getElementById('sidebarSearch');
    
    // دکمه همبرگر برای موبایل
    if (navToggle && adminSidebar) {
        navToggle.addEventListener('click', function() {
            adminSidebar.classList.toggle('active');
        });
    }
    
    // جمع کردن سایدبار
    if (sidebarCollapse && adminSidebar) {
        sidebarCollapse.addEventListener('click', function() {
            adminSidebar.classList.toggle('collapsed');
            document.querySelector('.admin-main').classList.toggle('collapsed');
        });
    }
    
    // مدیریت آیتم‌های منو
    menuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            const section = this.getAttribute('data-section');
            
            if (section) {
                menuItems.forEach(i => i.classList.remove('active'));
                this.classList.add('active');
                showSection(section);
                updateBreadcrumb(this.querySelector('span').textContent);
                ActivityTracker.track('NAVIGATION', { section });
            }
        });
    });
    
    // جستجو در منو
    if (sidebarSearch) {
        sidebarSearch.addEventListener('input', function() {
            const query = this.value.toLowerCase();
            menuItems.forEach(item => {
                const text = item.querySelector('span').textContent.toLowerCase();
                if (text.includes(query)) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    }
    
    // بستن منو هنگام کلیک خارج
    document.addEventListener('click', function(e) {
        if (adminSidebar && !adminSidebar.contains(e.target) && navToggle && !navToggle.contains(e.target)) {
            adminSidebar.classList.remove('active');
        }
    });
}

// نمایش بخش‌های مختلف
function showSection(sectionId) {
    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    loadSectionData(sectionId);
}

// بروزرسانی breadcrumb
function updateBreadcrumb(sectionName) {
    const breadcrumb = document.getElementById('breadcrumb');
    if (breadcrumb) {
        breadcrumb.innerHTML = `<span>${sectionName}</span>`;
    }
}

// سیستم داشبورد
function initializeDashboard() {
    const refreshBtn = document.querySelector('.btn[onclick="refreshDashboard()"]');
    const generateReportBtn = document.querySelector('.btn[onclick="generateReport()"]');
    
    if (refreshBtn) {
        refreshBtn.addEventListener('click', refreshDashboard);
    }
    
    if (generateReportBtn) {
        generateReportBtn.addEventListener('click', generateReport);
    }
    
    loadDashboardData();
}

// بروزرسانی داشبورد
async function refreshDashboard() {
    showLoading();
    
    try {
        // پاک کردن کش مربوط به داشبورد
        cacheManager.delete('dashboardData');
        
        // بارگذاری مجدد داده‌ها
        await loadDashboardData();
        showToast('داده‌های داشبورد بروزرسانی شد', 'success');
        ActivityTracker.track('DASHBOARD_REFRESH');
    } catch (error) {
        ErrorHandler.handleAPIError(error);
    } finally {
        hideLoading();
    }
}

// تولید گزارش
function generateReport() {
    showLoading();
    
    setTimeout(() => {
        hideLoading();
        
        const reportData = stateManager.getState('orders') || [];
        const report = ReportGenerator.generateSalesReport(reportData, {
            format: 'pdf',
            dateRange: 'monthly'
        });
        
        showToast('گزارش با موفقیت تولید شد', 'success');
        ActivityTracker.track('REPORT_GENERATED', { type: 'sales' });
        
        // ایجاد لینک دانلود
        const link = document.createElement('a');
        link.href = report;
        link.download = 'گزارش_کانیا_مارکت.pdf';
        link.click();
    }, 2000);
}

// بارگذاری داده‌های داشبورد
async function loadDashboardData() {
    // بررسی کش
    const cachedData = cacheManager.get('dashboardData');
    if (cachedData) {
        updateDashboardUI(cachedData);
        return;
    }
    
    try {
        // شبیه‌سازی دریافت داده از API
        const dashboardData = {
            totalOrders: 24,
            totalRevenue: 3450000,
            totalProducts: 156,
            totalCustomers: 1248,
            recentOrders: [
                { id: 'ORD-001', customer: 'علیرضا محمدی', amount: 150000, status: 'pending' },
                { id: 'ORD-002', customer: 'فاطمه کریمی', amount: 230000, status: 'completed' },
                { id: 'ORD-003', customer: 'محمد رضایی', amount: 85000, status: 'pending' }
            ]
        };
        
        // ذخیره در کش
        cacheManager.set('dashboardData', dashboardData);
        
        // بروزرسانی state
        stateManager.setState('orders', dashboardData.recentOrders);
        
        updateDashboardUI(dashboardData);
    } catch (error) {
        ErrorHandler.handleAPIError(error);
    }
}

function updateDashboardUI(data) {
    // آمار کلی
    updateStat('totalOrders', data.totalOrders);
    updateStat('totalRevenue', data.totalRevenue);
    updateStat('totalProducts', data.totalProducts);
    updateStat('totalCustomers', data.totalCustomers);
    
    // سفارش‌های اخیر
    loadRecentOrders(data.recentOrders);
    
    // نمودارها
    initializeCharts();
}

// بروزرسانی آمار
function updateStat(statId, value) {
    const statElement = document.getElementById(statId);
    if (statElement) {
        animateCount(statElement, value);
    }
}

// انیمیشن شمارش
function animateCount(element, target) {
    const current = parseInt(element.textContent.replace(/,/g, '')) || 0;
    const targetNum = typeof target === 'string' ? parseInt(target.replace(/,/g, '')) : target;
    const duration = 1000;
    const steps = 60;
    const stepValue = (targetNum - current) / steps;
    let currentStep = 0;
    
    const timer = setInterval(() => {
        currentStep++;
        const newValue = Math.floor(current + (stepValue * currentStep));
        
        if (currentStep >= steps || newValue >= targetNum) {
            element.textContent = typeof target === 'string' ? target : targetNum.toLocaleString();
            clearInterval(timer);
        } else {
            element.textContent = newValue.toLocaleString();
        }
    }, duration / steps);
}

// بارگذاری سفارش‌های اخیر
function loadRecentOrders(orders = []) {
    const ordersList = document.getElementById('recentOrdersList');
    if (!ordersList) return;
    
    const ordersToShow = orders.length > 0 ? orders : [
        { id: 'ORD-001', customer: 'علیرضا محمدی', amount: '۱۵۰,۰۰۰', status: 'pending' },
        { id: 'ORD-002', customer: 'فاطمه کریمی', amount: '۲۳۰,۰۰۰', status: 'completed' },
        { id: 'ORD-003', customer: 'محمد رضایی', amount: '۸۵,۰۰۰', status: 'pending' }
    ];
    
    ordersList.innerHTML = ordersToShow.map(order => `
        <div class="order-item">
            <div class="order-avatar">
                ${order.customer.charAt(0)}
            </div>
            <div class="order-info">
                <h4>${order.customer}</h4>
                <p>${order.id} - ${order.amount} تومان</p>
            </div>
            <div class="order-status ${order.status}">
                ${order.status === 'pending' ? 'در انتظار' : 'تکمیل شده'}
            </div>
        </div>
    `).join('');
}

// سیستم محصولات
function initializeProductsSection() {
    const addProductBtn = document.getElementById('addProductBtn');
    const cancelProductBtn = document.getElementById('cancelProductBtn');
    const productForm = document.getElementById('productForm');
    const productSearch = document.getElementById('productSearch');
    const categoryFilter = document.getElementById('categoryFilter');
    const productImage = document.getElementById('productImage');
    
    if (addProductBtn) {
        addProductBtn.addEventListener('click', function() {
            showProductForm();
        });
    }
    
    if (cancelProductBtn) {
        cancelProductBtn.addEventListener('click', function() {
            hideProductForm();
        });
    }
    
    if (productForm) {
        productForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveProduct();
        });
    }
    
    if (productSearch) {
        productSearch.addEventListener('input', filterProducts);
    }
    
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterProducts);
    }
    
    if (productImage) {
        productImage.addEventListener('input', function() {
            previewImage(this.value, 'imagePreview');
        });
    }
    
    loadProductsTable();
}

// نمایش فرم محصول
function showProductForm(productData = null) {
    const formContainer = document.getElementById('productFormContainer');
    const formTitle = document.getElementById('productFormTitle');
    const submitText = document.getElementById('productSubmitText');
    
    if (formContainer) {
        formContainer.classList.remove('hidden');
        
        if (productData) {
            formTitle.textContent = 'ویرایش محصول';
            submitText.textContent = 'بروزرسانی محصول';
            fillProductForm(productData);
        } else {
            formTitle.textContent = 'افزودن محصول جدید';
            submitText.textContent = 'ذخیره محصول';
            document.getElementById('productForm').reset();
            document.getElementById('imagePreview').innerHTML = '';
        }
        
        formContainer.scrollIntoView({ behavior: 'smooth' });
    }
}

// پر کردن فرم محصول
function fillProductForm(productData) {
    document.getElementById('productName').value = productData.name || '';
    document.getElementById('productPrice').value = productData.price || '';
    document.getElementById('productCategory').value = productData.category || '';
    document.getElementById('productStock').value = productData.stock || '';
    document.getElementById('productImage').value = productData.image || '';
    document.getElementById('productDescription').value = productData.description || '';
    
    if (productData.image) {
        previewImage(productData.image, 'imagePreview');
    }
}

// پیش‌نمایش تصویر
function previewImage(url, previewId) {
    const preview = document.getElementById(previewId);
    if (!preview) return;
    
    if (url) {
        preview.innerHTML = `<img src="${url}" alt="پیش‌نمایش محصول" onerror="this.style.display='none'">`;
    } else {
        preview.innerHTML = '';
    }
}

// مخفی کردن فرم محصول
function hideProductForm() {
    const formContainer = document.getElementById('productFormContainer');
    if (formContainer) {
        formContainer.classList.add('hidden');
    }
}

// ذخیره محصول
async function saveProduct() {
    const formData = {
        name: document.getElementById('productName').value,
        price: parseInt(document.getElementById('productPrice').value),
        category: document.getElementById('productCategory').value,
        stock: parseInt(document.getElementById('productStock').value),
        image: document.getElementById('productImage').value,
        description: document.getElementById('productDescription').value
    };
    
    // اعتبارسنجی
    const validation = FormValidator.validateProductForm(formData);
    if (!validation.isValid) {
        ErrorHandler.handleValidationError(validation.errors);
        return;
    }
    
    showLoading();
    
    try {
        // شبیه‌سازی ذخیره‌سازی
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // پاک کردن کش محصولات
        cacheManager.delete('products');
        
        hideProductForm();
        showToast('محصول با موفقیت ذخیره شد', 'success');
        ActivityTracker.track('PRODUCT_SAVED', { productName: formData.name });
        
        // بروزرسانی جدول محصولات
        loadProductsTable();
    } catch (error) {
        ErrorHandler.handleAPIError(error);
    } finally {
        hideLoading();
    }
}

// فیلتر محصولات
function filterProducts() {
    const searchTerm = document.getElementById('productSearch').value.toLowerCase();
    const categoryFilter = document.getElementById('categoryFilter').value;
    
    // در حالت واقعی اینجا درخواست به سرور ارسال می‌شود
    console.log('جستجو:', searchTerm, 'دسته‌بندی:', categoryFilter);
    loadProductsTable();
}

// بارگذاری جدول محصولات
async function loadProductsTable() {
    const tableBody = document.getElementById('productsTableBody');
    if (!tableBody) return;
    
    // بررسی کش
    const cachedProducts = cacheManager.get('products');
    if (cachedProducts) {
        renderProductsTable(cachedProducts);
        return;
    }
    
    try {
        // شبیه‌سازی دریافت محصولات
        const sampleProducts = [
            {
                id: 1,
                name: 'نوشابه کوکاکولا',
                category: 'نوشیدنی‌ها',
                price: '۱۵,۰۰۰',
                stock: 45,
                status: 'active'
            },
            {
                id: 2,
                name: 'شیر پاستوریزه',
                category: 'لبنیات',
                price: '۲۵,۰۰۰',
                stock: 23,
                status: 'active'
            }
        ];
        
        // ذخیره در کش
        cacheManager.set('products', sampleProducts);
        
        // بروزرسانی state
        stateManager.setState('products', sampleProducts);
        
        renderProductsTable(sampleProducts);
    } catch (error) {
        ErrorHandler.handleAPIError(error);
    }
}

function renderProductsTable(products) {
    const tableBody = document.getElementById('productsTableBody');
    if (!tableBody) return;
    
    tableBody.innerHTML = products.map(product => `
        <tr>
            <td>
                <div class="table-image" style="background-color: #0a5d36; color: white; display: flex; align-items: center; justify-content: center; border-radius: 8px; width: 50px; height: 50px; font-weight: bold;">
                    ${product.name ? product.name.charAt(0) : '?'}
                </div>
            </td>
            <td>${product.name}</td>
            <td>${product.category}</td>
            <td>${product.price} تومان</td>
            <td>${product.stock}</td>
            <td>
                <span class="status-badge ${product.status}">
                    ${product.status === 'active' ? 'فعال' : 'غیرفعال'}
                </span>
            </td>
            <td>
                <div class="table-actions-inline">
                    <button class="btn btn-sm btn-outline" onclick="editProduct(${product.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteProduct(${product.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    updateProductsCount(products.length);
}

// ویرایش محصول
async function editProduct(productId) {
    showLoading();
    
    try {
        // شبیه‌سازی دریافت اطلاعات محصول
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const productData = {
            id: productId,
            name: 'نوشابه کوکاکولا',
            price: 15000,
            category: 'beverages',
            stock: 45,
            image: '',
            description: 'نوشابه گازدار کوکاکولا'
        };
        
        showProductForm(productData);
        ActivityTracker.track('PRODUCT_EDIT', { productId });
        showToast(`اطلاعات محصول #${productId} بارگذاری شد`, 'info');
    } catch (error) {
        ErrorHandler.handleAPIError(error);
    } finally {
        hideLoading();
    }
}

// حذف محصول
async function deleteProduct(productId) {
    if (!confirm(`آیا از حذف محصول #${productId} اطمینان دارید؟ این عمل غیرقابل بازگشت است.`)) {
        return;
    }
    
    showLoading();
    
    try {
        // شبیه‌سازی حذف
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // پاک کردن کش
        cacheManager.delete('products');
        
        showToast('محصول با موفقیت حذف شد', 'success');
        ActivityTracker.track('PRODUCT_DELETED', { productId });
        
        // بروزرسانی جدول
        loadProductsTable();
    } catch (error) {
        ErrorHandler.handleAPIError(error);
    } finally {
        hideLoading();
    }
}

// بروزرسانی تعداد محصولات
function updateProductsCount(count) {
    const countElement = document.getElementById('productsCount');
    const totalCountElement = document.getElementById('totalProductsCount');
    
    if (countElement) countElement.textContent = count;
    if (totalCountElement) totalCountElement.textContent = count;
}

// سیستم سفارش‌ها
function initializeOrdersSection() {
    const orderStatusFilter = document.getElementById('orderStatusFilter');
    
    if (orderStatusFilter) {
        orderStatusFilter.addEventListener('change', filterOrders);
    }
    
    loadOrdersTable();
}

// فیلتر سفارش‌ها
function filterOrders() {
    const statusFilter = document.getElementById('orderStatusFilter').value;
    console.log('فیلتر وضعیت:', statusFilter);
    loadOrdersTable();
}

// بارگذاری جدول سفارش‌ها
async function loadOrdersTable() {
    const tableBody = document.getElementById('ordersTableBody');
    if (!tableBody) return;
    
    const cachedOrders = cacheManager.get('orders');
    if (cachedOrders) {
        renderOrdersTable(cachedOrders);
        return;
    }
    
    try {
        const sampleOrders = [
            {
                id: 'ORD-001',
                customer: 'علیرضا محمدی',
                products: '۳ محصول',
                amount: '۱۵۰,۰۰۰ تومان',
                date: '۱۴۰۲/۱۰/۱۵',
                status: 'pending'
            },
            {
                id: 'ORD-002',
                customer: 'فاطمه کریمی',
                products: '۲ محصول',
                amount: '۲۳۰,۰۰۰ تومان',
                date: '۱۴۰۲/۱۰/۱۴',
                status: 'processing'
            }
        ];
        
        cacheManager.set('orders', sampleOrders);
        stateManager.setState('orders', sampleOrders);
        
        renderOrdersTable(sampleOrders);
    } catch (error) {
        ErrorHandler.handleAPIError(error);
    }
}

function renderOrdersTable(orders) {
    const tableBody = document.getElementById('ordersTableBody');
    if (!tableBody) return;
    
    tableBody.innerHTML = orders.map(order => `
        <tr>
            <td>${order.id}</td>
            <td>${order.customer}</td>
            <td>${order.products}</td>
            <td>${order.amount}</td>
            <td>${order.date}</td>
            <td>
                <span class="status-badge ${order.status}">
                    ${getOrderStatusText(order.status)}
                </span>
            </td>
            <td>
                <div class="table-actions-inline">
                    <button class="btn btn-sm btn-outline" onclick="viewOrderDetails('${order.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-primary" onclick="updateOrderStatus('${order.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    updateOrdersCount(orders.length);
}

// دریافت متن وضعیت سفارش
function getOrderStatusText(status) {
    const statusMap = {
        'pending': 'در انتظار',
        'processing': 'در حال پردازش',
        'shipped': 'ارسال شده',
        'delivered': 'تحویل شده',
        'cancelled': 'لغو شده'
    };
    
    return statusMap[status] || status;
}

// مشاهده جزئیات سفارش
function viewOrderDetails(orderId) {
    alert(`جزئیات سفارش ${orderId} - این بخش در نسخه کامل پیاده‌سازی می‌شود`);
    ActivityTracker.track('ORDER_VIEWED', { orderId });
}

// بروزرسانی وضعیت سفارش
async function updateOrderStatus(orderId) {
    const newStatus = prompt('وضعیت جدید سفارش را انتخاب کنید:\n1. در انتظار\n2. در حال پردازش\n3. ارسال شده\n4. تحویل شده\n5. لغو شده');
    
    if (newStatus) {
        showLoading();
        
        try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            showToast(`وضعیت سفارش ${orderId} بروزرسانی شد`, 'success');
            ActivityTracker.track('ORDER_STATUS_UPDATED', { orderId, newStatus });
            
            // پاک کردن کش
            cacheManager.delete('orders');
            loadOrdersTable();
        } catch (error) {
            ErrorHandler.handleAPIError(error);
        } finally {
            hideLoading();
        }
    }
}

// بروزرسانی تعداد سفارش‌ها
function updateOrdersCount(count) {
    const countElement = document.getElementById('ordersCount');
    const totalCountElement = document.getElementById('totalOrdersCount');
    
    if (countElement) countElement.textContent = count;
    if (totalCountElement) totalCountElement.textContent = count;
}

// سیستم مشتریان
function initializeCustomersSection() {
    const customerSearch = document.getElementById('customerSearch');
    
    if (customerSearch) {
        customerSearch.addEventListener('input', filterCustomers);
    }
    
    loadCustomersTable();
}

// فیلتر مشتریان
function filterCustomers() {
    const searchTerm = document.getElementById('customerSearch').value.toLowerCase();
    console.log('جستجوی مشتری:', searchTerm);
    loadCustomersTable();
}

// بارگذاری جدول مشتریان
async function loadCustomersTable() {
    const tableBody = document.getElementById('customersTableBody');
    if (!tableBody) return;
    
    const cachedCustomers = cacheManager.get('customers');
    if (cachedCustomers) {
        renderCustomersTable(cachedCustomers);
        return;
    }
    
    try {
        const sampleCustomers = [
            {
                id: 1,
                name: 'علیرضا محمدی',
                email: 'alireza@example.com',
                phone: '۰۹۱۲۱۲۳۴۵۶۷',
                orders: 12,
                total: '۱,۲۵۰,۰۰۰ تومان',
                status: 'active'
            },
            {
                id: 2,
                name: 'فاطمه کریمی',
                email: 'fatemeh@example.com',
                phone: '۰۹۳۵۵۶۶۷۷۸۸',
                orders: 8,
                total: '۸۹۰,۰۰۰ تومان',
                status: 'active'
            }
        ];
        
        cacheManager.set('customers', sampleCustomers);
        stateManager.setState('customers', sampleCustomers);
        
        renderCustomersTable(sampleCustomers);
    } catch (error) {
        ErrorHandler.handleAPIError(error);
    }
}

function renderCustomersTable(customers) {
    const tableBody = document.getElementById('customersTableBody');
    if (!tableBody) return;
    
    tableBody.innerHTML = customers.map(customer => `
        <tr>
            <td>${customer.name}</td>
            <td>${customer.email}</td>
            <td>${customer.phone}</td>
            <td>${customer.orders}</td>
            <td>${customer.total}</td>
            <td>
                <span class="status-badge ${customer.status}">
                    ${customer.status === 'active' ? 'فعال' : 'غیرفعال'}
                </span>
            </td>
            <td>
                <div class="table-actions-inline">
                    <button class="btn btn-sm btn-outline" onclick="viewCustomerDetails(${customer.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-primary" onclick="editCustomer(${customer.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    updateCustomersCount(customers.length);
}

// مشاهده جزئیات مشتری
function viewCustomerDetails(customerId) {
    alert(`جزئیات مشتری #${customerId} - این بخش در نسخه کامل پیاده‌سازی می‌شود`);
    ActivityTracker.track('CUSTOMER_VIEWED', { customerId });
}

// ویرایش مشتری
function editCustomer(customerId) {
    alert(`ویرایش مشتری #${customerId} - این بخش در نسخه کامل پیاده‌سازی می‌شود`);
    ActivityTracker.track('CUSTOMER_EDIT', { customerId });
}

// بروزرسانی تعداد مشتریان
function updateCustomersCount(count) {
    const countElement = document.getElementById('customersCount');
    const totalCountElement = document.getElementById('totalCustomersCount');
    
    if (countElement) countElement.textContent = count;
    if (totalCountElement) totalCountElement.textContent = count;
}

// سیستم مدیریت پرسنل
function initializeStaffSection() {
    const addStaffBtn = document.getElementById('addStaffBtn');
    const cancelStaffBtn = document.getElementById('cancelStaffBtn');
    const staffForm = document.getElementById('staffForm');
    const staffSearch = document.getElementById('staffSearch');
    const toggleStaffPassword = document.getElementById('toggleStaffPassword');
    
    if (addStaffBtn) {
        addStaffBtn.addEventListener('click', showStaffForm);
    }
    
    if (cancelStaffBtn) {
        cancelStaffBtn.addEventListener('click', hideStaffForm);
    }
    
    if (staffForm) {
        staffForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveStaff();
        });
    }
    
    if (staffSearch) {
        staffSearch.addEventListener('input', filterStaff);
    }
    
    if (toggleStaffPassword) {
        toggleStaffPassword.addEventListener('click', function() {
            const passwordInput = document.getElementById('staffPassword');
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    }
    
    loadStaffTable();
}

// نمایش فرم پرسنل
function showStaffForm(staffData = null) {
    const formContainer = document.getElementById('staffFormContainer');
    const formTitle = document.getElementById('staffFormTitle');
    const submitText = document.getElementById('staffSubmitText');
    
    if (formContainer) {
        formContainer.classList.remove('hidden');
        
        if (staffData) {
            formTitle.textContent = 'ویرایش پرسنل';
            submitText.textContent = 'بروزرسانی پرسنل';
            fillStaffForm(staffData);
        } else {
            formTitle.textContent = 'افزودن پرسنل جدید';
            submitText.textContent = 'ذخیره پرسنل';
            document.getElementById('staffForm').reset();
        }
        
        formContainer.scrollIntoView({ behavior: 'smooth' });
    }
}

// پر کردن فرم پرسنل
function fillStaffForm(staffData) {
    document.getElementById('staffName').value = staffData.name || '';
    document.getElementById('staffRole').value = staffData.role || '';
    document.getElementById('staffEmail').value = staffData.email || '';
    document.getElementById('staffPhone').value = staffData.phone || '';
}

// مخفی کردن فرم پرسنل
function hideStaffForm() {
    const formContainer = document.getElementById('staffFormContainer');
    if (formContainer) {
        formContainer.classList.add('hidden');
    }
}

// ذخیره پرسنل
async function saveStaff() {
    const formData = {
        name: document.getElementById('staffName').value,
        role: document.getElementById('staffRole').value,
        email: document.getElementById('staffEmail').value,
        phone: document.getElementById('staffPhone').value,
        password: document.getElementById('staffPassword').value,
        confirmPassword: document.getElementById('staffConfirmPassword').value
    };
    
    // اعتبارسنجی
    const validation = FormValidator.validateStaffForm(formData);
    if (!validation.isValid) {
        ErrorHandler.handleValidationError(validation.errors);
        return;
    }
    
    showLoading();
    
    try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // پاک کردن کش
        cacheManager.delete('staff');
        
        hideStaffForm();
        showToast('پرسنل با موفقیت ذخیره شد', 'success');
        ActivityTracker.track('STAFF_SAVED', { staffName: formData.name });
        
        loadStaffTable();
    } catch (error) {
        ErrorHandler.handleAPIError(error);
    } finally {
        hideLoading();
    }
}

// فیلتر پرسنل
function filterStaff() {
    const searchTerm = document.getElementById('staffSearch').value.toLowerCase();
    console.log('جستجو:', searchTerm);
    loadStaffTable();
}

// بارگذاری جدول پرسنل
async function loadStaffTable() {
    const tableBody = document.getElementById('staffTableBody');
    if (!tableBody) return;
    
    const cachedStaff = cacheManager.get('staff');
    if (cachedStaff) {
        renderStaffTable(cachedStaff);
        return;
    }
    
    try {
        const sampleStaff = [
            {
                id: 1,
                name: 'مدیر سیستم',
                role: 'مدیر سیستم',
                email: 'admin@kaniamarket.com',
                phone: '۰۹۱۲۱۲۳۴۵۶۷',
                status: 'active'
            },
            {
                id: 2,
                name: 'ناظر فروش',
                role: 'ناظر',
                email: 'supervisor@kaniamarket.com',
                phone: '۰۹۳۵۵۶۶۷۷۸۸',
                status: 'active'
            }
        ];
        
        cacheManager.set('staff', sampleStaff);
        stateManager.setState('staff', sampleStaff);
        
        renderStaffTable(sampleStaff);
    } catch (error) {
        ErrorHandler.handleAPIError(error);
    }
}

function renderStaffTable(staff) {
    const tableBody = document.getElementById('staffTableBody');
    if (!tableBody) return;
    
    tableBody.innerHTML = staff.map(staff => `
        <tr>
            <td>${staff.name}</td>
            <td>${staff.role}</td>
            <td>${staff.email}</td>
            <td>${staff.phone}</td>
            <td>
                <span class="status-badge ${staff.status}">
                    ${staff.status === 'active' ? 'فعال' : 'غیرفعال'}
                </span>
            </td>
            <td>
                <div class="table-actions-inline">
                    <button class="btn btn-sm btn-outline" onclick="editStaff(${staff.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteStaff(${staff.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    updateStaffCount(staff.length);
}

// ویرایش پرسنل
async function editStaff(staffId) {
    showLoading();
    
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const staffData = {
            id: staffId,
            name: 'مدیر سیستم',
            role: 'admin',
            email: 'admin@kaniamarket.com',
            phone: '۰۹۱۲۱۲۳۴۵۶۷'
        };
        
        showStaffForm(staffData);
        ActivityTracker.track('STAFF_EDIT', { staffId });
        showToast(`اطلاعات پرسنل #${staffId} بارگذاری شد`, 'info');
    } catch (error) {
        ErrorHandler.handleAPIError(error);
    } finally {
        hideLoading();
    }
}

// حذف پرسنل
async function deleteStaff(staffId) {
    if (!confirm(`آیا از حذف پرسنل #${staffId} اطمینان دارید؟ این عمل غیرقابل بازگشت است.`)) {
        return;
    }
    
    showLoading();
    
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        cacheManager.delete('staff');
        showToast('پرسنل با موفقیت حذف شد', 'success');
        ActivityTracker.track('STAFF_DELETED', { staffId });
        
        loadStaffTable();
    } catch (error) {
        ErrorHandler.handleAPIError(error);
    } finally {
        hideLoading();
    }
}

// بروزرسانی تعداد پرسنل
function updateStaffCount(count) {
    const countElement = document.getElementById('staffCount');
    const totalCountElement = document.getElementById('totalStaffCount');
    
    if (countElement) countElement.textContent = count;
    if (totalCountElement) totalCountElement.textContent = count;
}

// سیستم آمار و گزارشات
function initializeAnalyticsSection() {
    const generateDetailedReportBtn = document.querySelector('.btn[onclick="generateDetailedReport()"]');
    
    if (generateDetailedReportBtn) {
        generateDetailedReportBtn.addEventListener('click', generateDetailedReport);
    }
    
    initializeAnalyticsCharts();
}

// تولید گزارش دقیق
function generateDetailedReport() {
    showLoading();
    
    setTimeout(() => {
        hideLoading();
        
        const analyticsData = stateManager.getState('orders') || [];
        const report = ReportGenerator.generateSalesReport(analyticsData, {
            format: 'pdf',
            dateRange: 'monthly',
            includeCharts: true
        });
        
        showToast('گزارش دقیق با موفقیت تولید شد', 'success');
        ActivityTracker.track('DETAILED_REPORT_GENERATED');
        
        const link = document.createElement('a');
        link.href = report;
        link.download = 'گزارش_دقیق_کانیا_مارکت.pdf';
        link.click();
    }, 2500);
}

// سیستم اطلاع‌رسانی
function initializeNotificationSystem() {
    const notificationBell = document.getElementById('notificationBell');
    
    if (notificationBell) {
        notificationBell.addEventListener('click', function(e) {
            e.stopPropagation();
        });
    }
}

// سیستم نمودارها
function initializeCharts() {
    initializeSalesChart();
    initializeRevenueChart();
}

function initializeSalesChart() {
    const ctx = document.getElementById('salesChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'],
            datasets: [{
                label: 'تعداد سفارش‌ها',
                data: [12, 19, 8, 15, 12, 18, 14],
                borderColor: '#0a5d36',
                backgroundColor: 'rgba(10, 93, 54, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function initializeRevenueChart() {
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['هفته ۱', 'هفته ۲', 'هفته ۳', 'هفته ۴'],
            datasets: [{
                label: 'درآمد (هزار تومان)',
                data: [4500, 5200, 4800, 6100],
                backgroundColor: [
                    'rgba(10, 93, 54, 0.8)',
                    'rgba(10, 93, 54, 0.6)',
                    'rgba(10, 93, 54, 0.4)',
                    'rgba(10, 93, 54, 1)'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

function initializeAnalyticsCharts() {
    console.log('بروزرسانی نمودارهای آنالیتیکس');
}

// سیستم اطلاع‌رسانی (Toast)
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas fa-${getToastIcon(type)}"></i>
            <span>${message}</span>
        </div>
        <button class="toast-close">&times;</button>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 5000);
    
    toast.querySelector('.toast-close').addEventListener('click', function() {
        toast.remove();
    });
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
}

function getToastIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// سیستم لودینگ
function showLoading() {
    let overlay = document.getElementById('loadingOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'loadingOverlay';
        overlay.className = 'loading-overlay';
        overlay.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-cog fa-spin"></i>
                <p>در حال بارگذاری...</p>
            </div>
        `;
        document.body.appendChild(overlay);
    }
    overlay.style.display = 'flex';
}

function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.style.display = 'none';
    }
}

// توابع کمکی
function updateCurrentDate() {
    const now = new Date();
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        weekday: 'long'
    };
    const dateString = now.toLocaleDateString('fa-IR', options);
    
    const dateElement = document.getElementById('currentDate');
    if (dateElement) {
        dateElement.textContent = dateString;
    }
}

function updateSystemStatus() {
    const lastUpdateElement = document.getElementById('lastUpdateTime');
    if (lastUpdateElement) {
        const now = new Date();
        const timeString = now.toLocaleTimeString('fa-IR');
        lastUpdateElement.textContent = timeString;
    }
}

function loadSectionData(sectionId) {
    console.log('بارگذاری داده‌های بخش:', sectionId);
}

function loadSampleData() {
    console.log('بارگذاری داده‌های نمونه...');
}

// توابع عمومی برای استفاده در HTML
window.showSection = showSection;
window.quickAdminAccess = quickAdminAccess;
window.refreshDashboard = refreshDashboard;
window.generateReport = generateReport;
window.exportData = exportData;
window.refreshProducts = refreshProducts;
window.refreshOrders = refreshOrders;
window.refreshCustomers = refreshCustomers;
window.generateDetailedReport = generateDetailedReport;
window.showToast = showToast;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.viewOrderDetails = viewOrderDetails;
window.updateOrderStatus = updateOrderStatus;
window.viewCustomerDetails = viewCustomerDetails;
window.editCustomer = editCustomer;
window.editStaff = editStaff;
window.deleteStaff = deleteStaff;

// مدیریت خطاها
window.addEventListener('error', function(e) {
    console.error('خطا در پنل مدیریت:', e.error);
    showToast('خطایی در سیستم رخ داده است', 'error');
});

// بروزرسانی دوره‌ای وضعیت سیستم
setInterval(updateSystemStatus, 60000);

// تابع exportData
function exportData() {
    showLoading();
    
    setTimeout(() => {
        hideLoading();
        showToast('داده‌ها با موفقیت export شدند', 'success');
        ActivityTracker.track('DATA_EXPORTED');
        
        const link = document.createElement('a');
        link.href = '#';
        link.download = 'data_export.json';
        link.click();
    }, 1500);
}

// توابع refresh
function refreshProducts() {
    cacheManager.delete('products');
    loadProductsTable();
    showToast('لیست محصولات بروزرسانی شد', 'success');
}

function refreshOrders() {
    cacheManager.delete('orders');
    loadOrdersTable();
    showToast('لیست سفارش‌ها بروزرسانی شد', 'success');
}

function refreshCustomers() {
    cacheManager.delete('customers');
    loadCustomersTable();
    showToast('لیست مشتریان بروزرسانی شد', 'success');
}