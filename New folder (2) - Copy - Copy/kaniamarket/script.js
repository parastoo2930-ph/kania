// script.js - فایل اصلی اسکریپت‌های سایت
document.addEventListener('DOMContentLoaded', function() {
    console.log('📱 کانیا مارکت - فروشگاه آنلاین بارگذاری شد');
    
    // متغیرهای اصلی
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    let adminToken = localStorage.getItem('adminToken');
    
    // ---------- 1. منوی همبرگر ----------
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // بستن منو هنگام کلیک روی لینک
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
    
    // ---------- 2. سیستم جستجو ----------
    const searchToggle = document.getElementById('searchToggle');
    const searchContainer = document.getElementById('searchContainer');
    const searchInput = document.getElementById('searchInput');
    
    if (searchToggle && searchContainer) {
        searchToggle.addEventListener('click', function() {
            searchContainer.style.display = 
                searchContainer.style.display === 'block' ? 'none' : 'block';
            if (searchContainer.style.display === 'block') {
                searchInput.focus();
            }
        });
    }
    
    // مدیریت ورودی جستجو
    function handleSearchInput(event) {
        if (event.key === 'Enter') {
            const query = searchInput.value.trim();
            if (query === '#admin') {
                event.preventDefault();
                showAdminLogin();
                searchInput.value = '';
                searchContainer.style.display = 'none';
            } else if (query) {
                searchProducts(query);
            }
        }
    }
    
    if (searchInput) {
        searchInput.addEventListener('keypress', handleSearchInput);
    }
    
    // ---------- 3. مدیریت سبد خرید ----------
    const cartButton = document.getElementById('cartButton');
    const cartSidebar = document.getElementById('cartSidebar');
    const closeCart = document.getElementById('closeCart');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const clearCartBtn = document.getElementById('clearCartBtn');
    
    // باز کردن سبد خرید
    if (cartButton && cartSidebar) {
        cartButton.addEventListener('click', function() {
            cartSidebar.classList.add('active');
            updateCartDisplay();
        });
    }
    
    // بستن سبد خرید
    if (closeCart && cartSidebar) {
        closeCart.addEventListener('click', function() {
            cartSidebar.classList.remove('active');
        });
    }
    
    // پاک کردن سبد خرید
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', clearCart);
    }
    
    // تکمیل خرید
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            if (cart.length === 0) {
                alert('سبد خرید شما خالی است!');
                return;
            }
            cartSidebar.classList.remove('active');
            document.getElementById('checkoutModal').style.display = 'block';
        });
    }
    
    // ---------- 4. تایمر پیشنهادات ویژه ----------
    function updateOfferTimer() {
        const now = new Date();
        const endDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 روز بعد
        
        function updateTimer() {
            const currentTime = new Date();
            const difference = endDate - currentTime;
            
            if (difference > 0) {
                const days = Math.floor(difference / (1000 * 60 * 60 * 24));
                const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((difference % (1000 * 60)) / 1000);
                
                document.getElementById('days').textContent = String(days).padStart(2, '0');
                document.getElementById('hours').textContent = String(hours).padStart(2, '0');
                document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
                document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
            } else {
                // تایمر تمام شده
                document.querySelector('.offer-timer').innerHTML = 
                    '<div class="timer-ended">پیشنهادات ویژه به پایان رسید</div>';
            }
        }
        
        updateTimer();
        setInterval(updateTimer, 1000);
    }
    
    // اجرای تایمر
    updateOfferTimer();
    
    // ---------- 5. نمایش محصولات نمونه ----------
    function loadSampleProducts() {
        const products = [
            {
                id: 1,
                name: 'شیر تازه کانیا',
                category: 'dairy',
                price: 45000,
                discount: 15,
                image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=300&fit=crop',
                rating: 4.5,
                description: 'شیر تازه و پاستوریزه'
            },
            {
                id: 2,
                name: 'نان سنگک تازه',
                category: 'bakery',
                price: 25000,
                discount: 10,
                image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w-400&h=300&fit=crop',
                rating: 4.8,
                description: 'نان سنگک تازه روز'
            },
            {
                id: 3,
                name: 'آب معدنی کانیا',
                category: 'beverages',
                price: 15000,
                discount: 0,
                image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400&h=300&fit=crop',
                rating: 4.3,
                description: 'آب معدنی طبیعی'
            },
            {
                id: 4,
                name: 'سیب قرمز',
                category: 'fruits',
                price: 85000,
                discount: 20,
                image: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=400&h=300&fit=crop',
                rating: 4.7,
                description: 'سیب قرمز ارگانیک'
            }
        ];
        
        // نمایش در بخش محصولات ویژه
        displayProducts(products, '#productsContainer');
        
        // نمایش در بخش پیشنهادات ویژه (محصولات دارای تخفیف)
        const specialOffers = products.filter(p => p.discount > 0);
        displayProducts(specialOffers, '#specialOffersContainer');
        
        // نمایش در بخش پربازدیدها
        const popularProducts = products.sort((a, b) => b.rating - a.rating).slice(0, 3);
        displayProducts(popularProducts, '#popularProductsContainer');
    }
    
    function displayProducts(products, containerSelector) {
        const container = document.querySelector(containerSelector);
        if (!container) return;
        
        if (products.length === 0) {
            container.innerHTML = '<div class="no-products">محصولی یافت نشد</div>';
            return;
        }
        
        container.innerHTML = products.map(product => `
            <div class="product-card" data-id="${product.id}">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}" 
                         onerror="this.src='https://via.placeholder.com/300x200/0a5d36/ffffff?text=کانیا+مارکت'">
                    ${product.discount > 0 ? 
                        `<span class="discount-badge">${product.discount}% تخفیف</span>` : ''}
                </div>
                <div class="product-info">
                    <h3 class="product-title">${product.name}</h3>
                    <p class="product-description">${product.description}</p>
                    <div class="product-rating">
                        ${generateStars(product.rating)}
                        <span class="rating-value">${product.rating.toFixed(1)}</span>
                    </div>
                    <div class="product-price">
                        ${product.discount > 0 ? 
                            `<span class="original-price">${formatPrice(product.price)}</span>
                             <span class="final-price">${formatPrice(product.price * (100 - product.discount) / 100)}</span>` :
                            `<span class="final-price">${formatPrice(product.price)}</span>`}
                    </div>
                    <div class="product-actions">
                        <button class="btn btn-primary add-to-cart" 
                                onclick="addToCart(${product.id}, '${product.name}', ${product.price}, ${product.discount})">
                            <i class="fas fa-cart-plus"></i> افزودن به سبد
                        </button>
                        <button class="btn btn-outline view-details">
                            <i class="fas fa-eye"></i> مشاهده
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    // ---------- 6. توابع کمکی ----------
    function generateStars(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= Math.floor(rating)) {
                stars += '<i class="fas fa-star"></i>';
            } else if (i - 0.5 === rating) {
                stars += '<i class="fas fa-star-half-alt"></i>';
            } else {
                stars += '<i class="far fa-star"></i>';
            }
        }
        return stars;
    }
    
    function formatPrice(price) {
        return new Intl.NumberFormat('fa-IR').format(price) + ' تومان';
    }
    
    // ---------- 7. بارگذاری اولیه ----------
    loadSampleProducts();
    updateCartCount();
    
    // ---------- 8. مدیریت فیلتر محصولات ----------
    const filterBtn = document.getElementById('filterProducts');
    if (filterBtn) {
        filterBtn.addEventListener('click', function() {
            alert('سیستم فیلتر به زودی فعال می‌شود!');
        });
    }
    
    // ---------- 9. بروزرسانی محصولات ----------
    const refreshBtn = document.getElementById('refreshProducts');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function() {
            refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> در حال بروزرسانی...';
            setTimeout(() => {
                loadSampleProducts();
                refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i> بروزرسانی محصولات';
                showNotification('محصولات با موفقیت بروزرسانی شدند!', 'success');
            }, 1000);
        });
    }
    
    // ---------- 10. اسکرول نرم ----------
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // ---------- 11. حالت تاریک ----------
    function toggleDarkMode() {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('darkMode', isDark);
        
        const icon = document.querySelector('.dark-mode-btn i');
        if (icon) {
            icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
        }
    }
    
    // بارگذاری حالت ذخیره شده
    if (localStorage.getItem('darkMode') === 'true') {
        document.body.classList.add('dark-mode');
    }
    
    // اتصال دکمه حالت تاریک
    const darkModeBtn = document.querySelector('.dark-mode-btn');
    if (darkModeBtn) {
        darkModeBtn.addEventListener('click', toggleDarkMode);
    }
    
    // ---------- 12. دکمه بازگشت به بالا ----------
    function scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
    
    const scrollTopBtn = document.querySelector('.scroll-top-btn');
    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', scrollToTop);
        
        // نمایش/مخفی کردن دکمه
        window.addEventListener('scroll', function() {
            if (window.pageYOffset > 300) {
                scrollTopBtn.style.display = 'block';
            } else {
                scrollTopBtn.style.display = 'none';
            }
        });
    }
});

// ---------- توابع عمومی ----------
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

function addToCart(productId, name, price, discount = 0) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // بررسی وجود محصول در سبد
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        const finalPrice = discount > 0 ? price * (100 - discount) / 100 : price;
        cart.push({
            id: productId,
            name: name,
            price: price,
            finalPrice: finalPrice,
            discount: discount,
            quantity: 1
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showNotification(`"${name}" به سبد خرید اضافه شد`, 'success');
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

function updateCartDisplay() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-basket"></i>
                <p>سبد خرید شما خالی است</p>
                <a href="#products" class="btn btn-primary">مشاهده محصولات</a>
            </div>
        `;
        if (cartTotal) cartTotal.textContent = '۰ تومان';
        return;
    }
    
    let total = 0;
    cartItems.innerHTML = cart.map(item => {
        const itemTotal = item.finalPrice * item.quantity;
        total += itemTotal;
        
        return `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <div class="cart-item-price">
                        ${item.discount > 0 ? 
                            `<span class="original">${formatPrice(item.price)}</span>` : ''}
                        <span class="final">${formatPrice(item.finalPrice)}</span>
                    </div>
                </div>
                <div class="cart-item-controls">
                    <button class="quantity-btn minus" onclick="updateCartQuantity(${item.id}, -1)">-</button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="quantity-btn plus" onclick="updateCartQuantity(${item.id}, 1)">+</button>
                    <button class="remove-item" onclick="removeFromCart(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
    
    if (cartTotal) cartTotal.textContent = formatPrice(total);
}

function updateCartQuantity(productId, change) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const itemIndex = cart.findIndex(item => item.id === productId);
    
    if (itemIndex !== -1) {
        cart[itemIndex].quantity += change;
        
        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        updateCartDisplay();
    }
}

function removeFromCart(productId) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    updateCartDisplay();
    showNotification('محصول از سبد خرید حذف شد', 'info');
}

function clearCart() {
    if (confirm('آیا از پاک کردن تمام موارد سبد خرید اطمینان دارید؟')) {
        localStorage.removeItem('cart');
        updateCartCount();
        updateCartDisplay();
        showNotification('سبد خرید پاک شد', 'info');
    }
}

// تابع کمکی برای فرمت قیمت (نیاز به تعریف مجدد)
function formatPrice(price) {
    return new Intl.NumberFormat('fa-IR').format(price) + ' تومان';
}

// ---------- توابع مدیریت ----------
function showAdminLogin() {
    document.getElementById('loginModal').style.display = 'block';
}

function quickAdminAccess() {
    // کد دسترسی سریع برای توسعه
    const username = 'admin';
    const password = 'kania123';
    
    document.getElementById('loginUsername').value = username;
    document.getElementById('loginPassword').value = password;
    document.getElementById('rememberMe').checked = true;
    
    showNotification('ورود سریع مدیریت فعال شد', 'info');
}