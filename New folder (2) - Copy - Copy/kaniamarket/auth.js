// auth.js - سیستم احراز هویت
document.addEventListener('DOMContentLoaded', function() {
    const loginModal = document.getElementById('loginModal');
    const loginForm = document.getElementById('loginForm');
    const closeModal = document.querySelector('.close-modal');
    const togglePassword = document.getElementById('togglePassword');
    const loginPassword = document.getElementById('loginPassword');
    
    // بستن مودال لاگین
    if (closeModal && loginModal) {
        closeModal.addEventListener('click', function() {
            loginModal.style.display = 'none';
        });
        
        // بستن با کلیک خارج از مودال
        loginModal.addEventListener('click', function(e) {
            if (e.target === loginModal) {
                loginModal.style.display = 'none';
            }
        });
    }
    
    // نمایش/مخفی کردن رمز عبور
    if (togglePassword && loginPassword) {
        togglePassword.addEventListener('click', function() {
            const type = loginPassword.getAttribute('type') === 'password' ? 'text' : 'password';
            loginPassword.setAttribute('type', type);
            
            const icon = togglePassword.querySelector('i');
            icon.className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
        });
    }
    
    // فرم لاگین
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('loginUsername').value.trim();
            const password = document.getElementById('loginPassword').value.trim();
            const rememberMe = document.getElementById('rememberMe').checked;
            
            // اعتبارسنجی ساده
            if (!username || !password) {
                showNotification('لطفا همه فیلدها را پر کنید', 'error');
                return;
            }
            
            // لاگین موفقیت‌آمیز
            handleLoginSuccess(username, rememberMe);
        });
    }
    
    // بررسی وضعیت لاگین
    checkLoginStatus();
});

function handleLoginSuccess(username, rememberMe) {
    // ایجاد توکن
    const adminToken = generateToken();
    const userData = {
        username: username,
        role: 'admin',
        loginTime: new Date().toISOString()
    };
    
    // ذخیره در localStorage یا sessionStorage
    if (rememberMe) {
        localStorage.setItem('adminToken', adminToken);
        localStorage.setItem('userData', JSON.stringify(userData));
    } else {
        sessionStorage.setItem('adminToken', adminToken);
        sessionStorage.setItem('userData', JSON.stringify(userData));
    }
    
    // مخفی کردن مودال
    document.getElementById('loginModal').style.display = 'none';
    
    // نمایش پیام موفقیت
    showNotification(`خوش آمدید ${username}! ورود موفقیت‌آمیز بود.`, 'success');
    
    // فعال کردن لینک پنل مدیریت
    const adminPanelLink = document.getElementById('adminPanelLink');
    if (adminPanelLink) {
        adminPanelLink.classList.remove('hidden');
    }
    
    // ریدایرکت به پنل مدیریت بعد از 2 ثانیه
    setTimeout(() => {
        window.location.href = 'admin.html';
    }, 2000);
}

function generateToken() {
    return 'admin_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function checkLoginStatus() {
    const adminToken = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
    const adminPanelLink = document.getElementById('adminPanelLink');
    
    if (adminToken && adminPanelLink) {
        adminPanelLink.classList.remove('hidden');
    }
}

function logout() {
    // حذف داده‌های احراز هویت
    localStorage.removeItem('adminToken');
    localStorage.removeItem('userData');
    sessionStorage.removeItem('adminToken');
    sessionStorage.removeItem('userData');
    
    // مخفی کردن لینک پنل مدیریت
    const adminPanelLink = document.getElementById('adminPanelLink');
    if (adminPanelLink) {
        adminPanelLink.classList.add('hidden');
    }
    
    showNotification('با موفقیت خارج شدید', 'info');
}