// cart.js - مدیریت پیشرفته سبد خرید
document.addEventListener('DOMContentLoaded', function() {
    // سیستم تسویه حساب
    const checkoutModal = document.getElementById('checkoutModal');
    const closeCheckout = document.getElementById('closeCheckout');
    const checkoutForm = document.getElementById('checkoutForm');
    
    // بستن مودال تسویه حساب
    if (closeCheckout && checkoutModal) {
        closeCheckout.addEventListener('click', function() {
            checkoutModal.style.display = 'none';
        });
        
        checkoutModal.addEventListener('click', function(e) {
            if (e.target === checkoutModal) {
                checkoutModal.style.display = 'none';
            }
        });
    }
    
    // مدیریت مراحل خرید
    const steps = document.querySelectorAll('.step');
    const formSteps = document.querySelectorAll('.form-step');
    
    if (steps.length > 0) {
        steps.forEach(step => {
            step.addEventListener('click', function() {
                const stepNumber = parseInt(this.getAttribute('data-step'));
                goToStep(stepNumber);
            });
        });
    }
    
    // دکمه‌های مرحله بعد
    document.querySelectorAll('.next-step').forEach(button => {
        button.addEventListener('click', function() {
            const nextStep = parseInt(this.getAttribute('data-next'));
            if (validateStep(nextStep - 1)) {
                goToStep(nextStep);
            }
        });
    });
});

function goToStep(stepNumber) {
    // غیرفعال کردن همه مراحل
    document.querySelectorAll('.step').forEach(step => {
        step.classList.remove('active');
    });
    
    document.querySelectorAll('.form-step').forEach(formStep => {
        formStep.classList.remove('active');
    });
    
    // فعال کردن مرحله انتخاب شده
    const targetStep = document.querySelector(`.step[data-step="${stepNumber}"]`);
    const targetFormStep = document.getElementById(`step${stepNumber}`);
    
    if (targetStep) targetStep.classList.add('active');
    if (targetFormStep) targetFormStep.classList.add('active');
}

function validateStep(stepNumber) {
    switch(stepNumber) {
        case 1:
            const firstName = document.getElementById('firstName').value;
            const lastName = document.getElementById('lastName').value;
            const phone = document.getElementById('phone').value;
            
            if (!firstName || !lastName || !phone) {
                showNotification('لطفا اطلاعات شخصی را کامل کنید', 'error');
                return false;
            }
            
            if (!/^09\d{9}$/.test(phone)) {
                showNotification('شماره تلفن معتبر نیست', 'error');
                return false;
            }
            
            return true;
            
        case 2:
            const address = document.getElementById('address').value;
            const city = document.getElementById('city').value;
            const postalCode = document.getElementById('postalCode').value;
            
            if (!address || !city || !postalCode) {
                showNotification('لطفا آدرس تحویل را کامل کنید', 'error');
                return false;
            }
            
            if (!/^\d{10}$/.test(postalCode)) {
                showNotification('کد پستی باید 10 رقم باشد', 'error');
                return false;
            }
            
            return true;
            
        default:
            return true;
    }
}

// نمایش رسید خرید
function generateReceipt(orderData) {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    let receiptHTML = `
        <div class="receipt">
            <div class="receipt-header">
                <h3><i class="fas fa-receipt"></i> رسید خرید</h3>
                <p>شماره سفارش: #${Date.now().toString().substr(-6)}</p>
                <p>تاریخ: ${new Date().toLocaleDateString('fa-IR')}</p>
            </div>
            
            <div class="receipt-items">
                <table>
                    <thead>
                        <tr>
                            <th>محصول</th>
                            <th>تعداد</th>
                            <th>قیمت واحد</th>
                            <th>جمع</th>
                        </tr>
                    </thead>
                    <tbody>
    `;
    
    let total = 0;
    cart.forEach(item => {
        const itemTotal = item.finalPrice * item.quantity;
        total += itemTotal;
        
        receiptHTML += `
            <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>${formatPrice(item.finalPrice)}</td>
                <td>${formatPrice(itemTotal)}</td>
            </tr>
        `;
    });
    
    receiptHTML += `
                    </tbody>
                </table>
            </div>
            
            <div class="receipt-total">
                <div class="total-row">
                    <span>جمع کل:</span>
                    <span>${formatPrice(total)}</span>
                </div>
            </div>
            
            <div class="receipt-info">
                <h4>اطلاعات مشتری:</h4>
                <p>${orderData.firstName} ${orderData.lastName}</p>
                <p>تلفن: ${orderData.phone}</p>
                <p>آدرس: ${orderData.address}</p>
            </div>
            
            <div class="receipt-footer">
                <p>با تشکر از خرید شما از کانیا مارکت</p>
                <button class="btn btn-primary" onclick="printReceipt()">چاپ رسید</button>
                <button class="btn btn-outline" onclick="closeReceipt()">بستن</button>
            </div>
        </div>
    `;
    
    return receiptHTML;
}

function printReceipt() {
    window.print();
}

function closeReceipt() {
    const receiptModal = document.getElementById('receiptModal');
    if (receiptModal) {
        receiptModal.remove();
    }
}