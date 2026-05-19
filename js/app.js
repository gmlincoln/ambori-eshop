const menuToggle = document.getElementById("mobile-menu-toggle");
const mobileMenu = document.getElementById("mobile-menu");
const mobileLinks = document.querySelectorAll(".mobile-menu-link");

if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
        const isOpen = !mobileMenu.classList.contains("hidden");

        mobileMenu.classList.toggle("hidden", isOpen);
        menuToggle.setAttribute("aria-expanded", String(!isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
    });

    mobileLinks.forEach((link) => {
        link.addEventListener("click", () => {
            mobileMenu.classList.add("hidden");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open menu");
        });
    });
}

const productSearch = document.getElementById("product-search");
const productCards = document.querySelectorAll("[data-product-card]");
const categoryFilters = document.querySelectorAll("[data-category-filter]");
const noResults = document.getElementById("no-results");
let activeCategory = "all";

const updateCategoryStyles = () => {
    categoryFilters.forEach((button) => {
        const isActive = button.dataset.categoryFilter === activeCategory;

        button.classList.toggle("bg-stone-900", isActive);
        button.classList.toggle("text-white", isActive);
        button.classList.toggle("border", !isActive);
        button.classList.toggle("border-stone-300", !isActive);
        button.classList.toggle("text-stone-700", !isActive);
    });
};

const filterProducts = () => {
    if (!productSearch || !noResults) {
        return;
    }

    const query = productSearch.value.trim().toLowerCase();
    let visibleCount = 0;

    productCards.forEach((card) => {
        const matchesCategory = activeCategory === "all" || card.dataset.category === activeCategory;
        const matchesSearch = card.dataset.search.includes(query);
        const isVisible = matchesCategory && matchesSearch;

        card.classList.toggle("hidden", !isVisible);

        if (isVisible) {
            visibleCount += 1;
        }
    });

    noResults.classList.toggle("hidden", visibleCount > 0);
};

if (productSearch && productCards.length && categoryFilters.length && noResults) {
    categoryFilters.forEach((button) => {
        button.addEventListener("click", () => {
            activeCategory = button.dataset.categoryFilter;
            updateCategoryStyles();
            filterProducts();
        });
    });

    productSearch.addEventListener("input", filterProducts);
}

const defaultCart = [
    {
        id: "ambori-classic-kurti",
        name: "Ambori Classic Kurti",
        price: 1890,
        quantity: 1,
        variant: "Size M / Sand",
        image: "https://images.unsplash.com/photo-1769063382610-6be8acb7552f?q=80&w=400&auto=format&fit=crop"
    },
    {
        id: "nokshi-panjabi",
        name: "Nokshi Panjabi",
        price: 2590,
        quantity: 1,
        variant: "Size L / Ivory",
        image: "https://images.unsplash.com/photo-1683105653852-25028a53a3e4?q=80&w=400&auto=format&fit=crop"
    },
    {
        id: "ambori-muslin-scarf",
        name: "Ambori Muslin Scarf",
        price: 990,
        quantity: 1,
        variant: "One size / Cream",
        image: "https://plus.unsplash.com/premium_photo-1725456680345-8b30ad5eb36f?q=80&w=400&auto=format&fit=crop"
    }
];

const formatCurrency = (amount) => `BDT ${amount.toLocaleString("en-US")}`;

const getCart = () => {
    const storedCart = localStorage.getItem("amboriCart");
    if (storedCart === null) {
        // Start with an empty cart by default (do not auto-populate demo items)
        return [];
    }

    return JSON.parse(storedCart).map((item) => {
        const fallback = defaultCart.find((defaultItem) => defaultItem.id === item.id || defaultItem.name === item.name);

        return {
            ...fallback,
            ...item,
            quantity: Number(item.quantity) || 1,
            price: Number(item.price || fallback?.price || 0)
        };
    });
};

const saveCart = (cart) => {
    localStorage.setItem("amboriCart", JSON.stringify(cart));
};

const updateCartBadges = () => {
    const cartCount = getCart().reduce((sum, item) => sum + item.quantity, 0);

    document.querySelectorAll("[data-cart-count]").forEach((badge) => {
        badge.textContent = String(cartCount);
        badge.classList.toggle("hidden", cartCount === 0);
    });
};

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const extractPriceFromRoot = (root) => {
    if (!root) return 0;
    const text = root.innerText || '';
    const m = text.match(/BDT\s*([0-9,]+)/i);
    if (m) return Number(m[1].replace(/,/g, ''));
    const m2 = text.match(/([0-9,]+)\s*BDT/i);
    if (m2) return Number(m2[1].replace(/,/g, ''));
    return 0;
};

// Normalize phone number for comparison: keep only digits and compare last 10 digits
const normalizePhone = (s) => {
    if (!s) return '';
    const digits = String(s).replace(/\D/g, '');
    return digits.slice(-10);
};

const buildProductFromButton = (button) => {
    // Prefer structured product card if present
    const productCard = button.closest('[data-product-card]') || button.closest('.group') || button.closest('.relative') || button.closest('article') || button.closest('div');

    const nameEl = productCard?.querySelector('h2, h3, h1, .product-name');
    const name = nameEl ? nameEl.textContent.trim() : `Product ${Date.now()}`;

    const price = extractPriceFromRoot(productCard) || 0;
    const image = productCard?.querySelector('img')?.src || '';
    const variant = productCard?.dataset?.productVariant || '';

    return {
        id: productCard?.dataset?.productId || slugify(name),
        name,
        price,
        quantity: 1,
        variant,
        image
    };
};

// Attach to any button intended to add items: prefer explicit `[data-add-to-cart]`, but also support index page buttons
const addToCartButtons = Array.from(document.querySelectorAll('[data-add-to-cart]'))
    .concat(Array.from(document.querySelectorAll('button')).filter(b => /add to cart/i.test(b.textContent || '') || /add to cart/i.test(b.getAttribute('aria-label') || '')));

addToCartButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const cart = getCart();
        const product = buildProductFromButton(button);
        const existingProduct = cart.find((item) => item.id === product.id);

        if (existingProduct) {
            existingProduct.quantity += 1;
        } else {
            cart.push(product);
        }

        saveCart(cart);
        updateCartBadges();

        const originalText = button.textContent;
        button.textContent = 'Added';
        setTimeout(() => {
            button.textContent = originalText || 'Add';
        }, 900);
    });
});

updateCartBadges();

const demoCustomer = {
    email: "my@ambori.com.bd",
    password: "12345600",
    name: "Ambori Demo User"
};

const getCustomer = () => JSON.parse(localStorage.getItem("amboriCustomer") || "null");
const getOrders = () => JSON.parse(localStorage.getItem("amboriOrders") || "[]");
const activeCustomer = getCustomer();

if (activeCustomer) {
    document.querySelectorAll('a[href="login.html"]').forEach((link) => {
        if (link.textContent.trim() === "Login") {
            link.textContent = "Profile";
            link.href = "profile.html";
        }
    });

    document.querySelectorAll('a[href="signup.html"]').forEach((link) => {
        if (link.textContent.trim() === "Sign Up") {
            link.textContent = "Logout";
            link.href = "#";
            link.dataset.logoutLink = "true";
        }
    });
}

const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");

if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value.trim();
        const isDemoUser = email === demoCustomer.email && password === demoCustomer.password;

        if (!isDemoUser) {
            loginError.classList.remove("hidden");
            return;
        }

        localStorage.setItem("amboriCustomer", JSON.stringify({
            email: demoCustomer.email,
            name: demoCustomer.name
        }));

        if (sessionStorage.getItem("amboriReturnToCart") === "true") {
            sessionStorage.removeItem("amboriReturnToCart");
            window.location.href = "cart.html";
            return;
        }

        window.location.href = "profile.html";
    });
}

// Quick demo login autofill button
const useDemoBtn = document.getElementById('use-demo-login');
if (useDemoBtn) {
    useDemoBtn.addEventListener('click', () => {
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password');
        if (emailInput) emailInput.value = demoCustomer.email;
        if (passwordInput) passwordInput.value = demoCustomer.password;
        // submit the form programmatically
        if (loginForm) loginForm.requestSubmit ? loginForm.requestSubmit() : loginForm.submit();
    });
}

const checkoutForm = document.getElementById("checkout-form");
const checkoutLoginNote = document.getElementById("checkout-login-note");
const cartItemsContainer = document.getElementById("cart-items");
const emptyCartMessage = document.getElementById("empty-cart-message");
const cartSubtotal = document.querySelector("[data-cart-subtotal]");
const cartDelivery = document.querySelector("[data-cart-delivery]");
const cartTotal = document.querySelector("[data-cart-total]");
const checkoutButton = document.querySelector("[data-checkout-button]");
let currentCart = [];
let currentDelivery = 0;

const getCartItems = () => Array.from(document.querySelectorAll("[data-cart-item]"));

const createCartItemMarkup = (item) => `
    <article data-cart-item data-id="${item.id}" data-name="${item.name}" data-price="${item.price}" data-variant="${item.variant}" data-image="${item.image}" class="flex gap-4 rounded-xl border border-stone-100 bg-white p-4 shadow-sm">
        <img src="${item.image}" alt="${item.name}" class="h-28 w-24 rounded-lg object-cover">
        <div class="flex flex-1 flex-col justify-between">
            <div>
                <h2 class="font-semibold text-stone-900">${item.name}</h2>
                <p class="mt-1 text-sm text-stone-500">${item.variant}</p>
            </div>
            <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div class="flex w-fit items-center rounded-full border border-stone-200 bg-stone-50">
                    <button type="button" data-cart-decrease class="h-9 w-9 text-lg font-semibold text-stone-700">-</button>
                    <span data-cart-quantity class="min-w-8 text-center text-sm font-semibold text-stone-900">${item.quantity}</span>
                    <button type="button" data-cart-increase class="h-9 w-9 text-lg font-semibold text-stone-700">+</button>
                </div>
                <div class="flex items-center gap-4">
                    <span data-cart-line-total class="font-bold">${formatCurrency(item.price * item.quantity)}</span>
                    <button type="button" data-cart-remove class="text-sm font-semibold text-red-600 hover:text-red-700">Remove</button>
                </div>
            </div>
        </div>
    </article>
`;

const renderCartPage = () => {
    if (!cartItemsContainer || !emptyCartMessage) {
        return;
    }

    getCartItems().forEach((item) => item.remove());
    const cart = getCart();

    emptyCartMessage.insertAdjacentHTML("beforebegin", cart.map(createCartItemMarkup).join(""));
    updateCartSummary();
};

const updateCartSummary = () => {
    currentCart = getCartItems().map((item) => {
        const quantity = Number(item.querySelector("[data-cart-quantity]").textContent);
        const price = Number(item.dataset.price);
        const lineTotal = price * quantity;

        item.querySelector("[data-cart-line-total]").textContent = formatCurrency(lineTotal);

        return {
            id: item.dataset.id,
            name: item.dataset.name,
            price,
            quantity,
            variant: item.dataset.variant,
            image: item.dataset.image,
            lineTotal
        };
    });

    const subtotal = currentCart.reduce((sum, item) => sum + item.lineTotal, 0);
    const totalQuantity = currentCart.reduce((sum, item) => sum + item.quantity, 0);
    const isEmpty = currentCart.length === 0;
    const deliveryFee = isEmpty ? 0 : (totalQuantity > 3 ? 300 : 150);
    currentDelivery = deliveryFee;

    if (cartSubtotal && cartTotal) {
        cartSubtotal.textContent = formatCurrency(subtotal);
        if (cartDelivery) cartDelivery.textContent = formatCurrency(deliveryFee);
        cartTotal.textContent = formatCurrency(subtotal + deliveryFee);
    }

    if (emptyCartMessage) {
        emptyCartMessage.classList.toggle("hidden", !isEmpty);
    }

    if (checkoutButton) {
        checkoutButton.disabled = isEmpty;
        checkoutButton.classList.toggle("opacity-50", isEmpty);
        checkoutButton.classList.toggle("cursor-not-allowed", isEmpty);
    }

    saveCart(currentCart);
    updateCartBadges();
};

if (cartItemsContainer) {
    cartItemsContainer.addEventListener("click", (event) => {
        const button = event.target.closest("button");

        if (!button) {
            return;
        }

        const cartItem = button.closest("[data-cart-item]");

        if (!cartItem) {
            return;
        }

        const quantityElement = cartItem.querySelector("[data-cart-quantity]");
        const currentQuantity = Number(quantityElement.textContent);

        if (button.matches("[data-cart-increase]")) {
            quantityElement.textContent = String(currentQuantity + 1);
        }

        if (button.matches("[data-cart-decrease]")) {
            quantityElement.textContent = String(Math.max(1, currentQuantity - 1));
        }

        if (button.matches("[data-cart-remove]")) {
            cartItem.remove();
        }

        updateCartSummary();
    });

    renderCartPage();
}

if (checkoutForm) {
    const customer = getCustomer();
    const phoneInput = document.getElementById("customer-phone");
    const addressInput = document.getElementById("customer-address");
    const addressRow = document.getElementById('address-row');

    // Ensure address is hidden/disabled until phone verification
    if (addressRow) addressRow.classList.add('hidden');
    if (addressInput) addressInput.disabled = true;
        const sendOtpButton = document.getElementById('send-otp-button');
        const otpRow = document.getElementById('otp-row');
        const otpInput = document.getElementById('otp-input');
        const verifyOtpButton = document.getElementById('verify-otp-button');
        const otpStatus = document.getElementById('otp-status');
        const otpNote = document.getElementById('otp-note');

    if (customer?.phone) {
        phoneInput.value = customer.phone;
    }

    if (customer?.address) {
        addressInput.value = customer.address;
    }

        // Initialize OTP UI state if a phone was already verified this session
        const sessionPhone = sessionStorage.getItem('amboriPhone');
        const phoneVerified = sessionStorage.getItem('amboriPhoneVerified') === 'true';
        if (phoneVerified && sessionPhone && phoneInput.value && sessionPhone === normalizePhone(phoneInput.value)) {
            if (otpRow) otpRow.classList.remove('hidden');
            if (otpStatus) { otpStatus.textContent = 'Phone verified'; otpStatus.classList.remove('hidden'); }
            if (sendOtpButton) sendOtpButton.disabled = true;
            if (verifyOtpButton) verifyOtpButton.disabled = true;
            if (otpInput) otpInput.disabled = true;
            if (addressRow) addressRow.classList.remove('hidden');
            if (addressInput) addressInput.disabled = false;
        }

        if (sendOtpButton) {
            sendOtpButton.addEventListener('click', () => {
                const phone = phoneInput.value.trim();
                if (!phone) {
                    if (otpStatus) { otpStatus.textContent = 'Enter phone first'; otpStatus.classList.remove('hidden'); }
                    return;
                }
                // For now use default OTP 123456 and store in session
                sessionStorage.setItem('amboriOtp', '123456');
                // store normalized phone for reliable comparisons (handles +880 vs 0 prefix)
                sessionStorage.setItem('amboriPhone', normalizePhone(phone));
                sessionStorage.removeItem('amboriPhoneVerified');
                // Show status first, then reveal OTP input row
                if (otpStatus) { otpStatus.textContent = 'OTP sent (use 123456)'; otpStatus.classList.remove('hidden'); }
                const demoOtpEl = document.getElementById('demo-otp');
                if (demoOtpEl) demoOtpEl.classList.remove('hidden');
                // hide address until verification
                if (addressRow) addressRow.classList.add('hidden');
                if (addressInput) addressInput.disabled = true;
                setTimeout(() => {
                    if (otpRow) otpRow.classList.remove('hidden');
                }, 200);
            });
        }

        if (verifyOtpButton) {
            verifyOtpButton.addEventListener('click', () => {
                const entered = otpInput.value.trim();
                const code = sessionStorage.getItem('amboriOtp');
                if (entered === code) {
                    sessionStorage.setItem('amboriPhoneVerified', 'true');
                    // ensure stored phone is normalized to match the current input
                    const currentPhone = phoneInput.value.trim();
                    sessionStorage.setItem('amboriPhone', normalizePhone(currentPhone));
                    if (otpStatus) { otpStatus.textContent = 'Phone verified'; otpStatus.classList.remove('hidden'); }
                    if (sendOtpButton) sendOtpButton.disabled = true;
                    if (verifyOtpButton) verifyOtpButton.disabled = true;
                    if (otpInput) otpInput.disabled = true;
                    if (otpNote) otpNote.classList.add('hidden');
                    const demoOtpEl = document.getElementById('demo-otp');
                    if (demoOtpEl) demoOtpEl.classList.add('hidden');
                    // reveal address after verification
                    if (addressRow) addressRow.classList.remove('hidden');
                    if (addressInput) { addressInput.disabled = false; addressInput.focus(); }
                } else {
                    if (otpStatus) { otpStatus.textContent = 'Invalid OTP'; otpStatus.classList.remove('hidden'); }
                }
            });
        }

        checkoutForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const currentCustomer = getCustomer();

        if (!currentCustomer) {
            checkoutLoginNote.classList.remove("hidden");
            sessionStorage.setItem("amboriReturnToCart", "true");
            window.location.href = "login.html";
            return;
        }

            // Ensure phone is verified for the provided phone (compare normalized forms)
            const phoneToVerify = phoneInput.value.trim();
            const isPhoneVerified = sessionStorage.getItem('amboriPhoneVerified') === 'true' && sessionStorage.getItem('amboriPhone') === normalizePhone(phoneToVerify);
            if (!isPhoneVerified) {
                if (otpNote) otpNote.classList.remove('hidden');
                return;
            }

        const phone = phoneInput.value.trim();
        const address = addressInput.value.trim();
        const updatedCustomer = { ...currentCustomer, phone, address };
        const orderItems = currentCart.map((item) => `${item.name} x${item.quantity}`);
        const orderTotal = currentCart.reduce((sum, item) => sum + item.lineTotal, 0) + (currentDelivery || 0);

        if (!currentCart.length) {
            updateCartSummary();
            return;
        }

        const order = {
            id: `AMB-${Date.now().toString().slice(-6)}`,
            date: new Date().toLocaleDateString("en-BD", {
                year: "numeric",
                month: "short",
                day: "numeric"
            }),
            total: formatCurrency(orderTotal),
            status: "Processing",
            phone,
            address,
            items: orderItems
        };

        localStorage.setItem("amboriCustomer", JSON.stringify(updatedCustomer));
        localStorage.setItem("amboriOrders", JSON.stringify([order, ...getOrders()]));
        // Empty the cart after successful order
        saveCart([]);
        updateCartBadges();
        window.location.href = "profile.html";
    });
}

const profileOrders = document.getElementById("profile-orders");
const profileEmptyOrders = document.getElementById("profile-empty-orders");
const profilePhone = document.getElementById("profile-phone");
const profileAddress = document.getElementById("profile-address");

if (profileOrders) {
    const customer = getCustomer();

    if (!customer) {
        window.location.href = "login.html";
    } else {
        profilePhone.textContent = customer.phone || "Not added yet";
        profileAddress.textContent = customer.address || "Not added yet";

        const orders = getOrders();
        profileEmptyOrders.classList.toggle("hidden", orders.length > 0);

        profileOrders.innerHTML = orders.map((order) => `
            <article class="rounded-2xl border border-stone-100 bg-white p-5 shadow-sm">
                <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <p class="text-xs font-semibold uppercase tracking-[0.18em] text-amber-600">${order.status}</p>
                        <h3 class="mt-1 text-lg font-bold text-stone-900">${order.id}</h3>
                        <p class="mt-1 text-sm text-stone-500">${order.date}</p>
                    </div>
                    <p class="text-lg font-bold text-stone-900">${order.total}</p>
                </div>
                <div class="mt-4 grid gap-4 text-sm md:grid-cols-2">
                    <div>
                        <p class="font-semibold text-stone-900">Items</p>
                        <p class="mt-1 text-stone-500">${order.items.join(", ")}</p>
                    </div>
                    <div>
                        <p class="font-semibold text-stone-900">Delivery</p>
                        <p class="mt-1 text-stone-500">${order.phone}<br>${order.address}</p>
                    </div>
                </div>
            </article>
        `).join("");
    }
}

const logoutButtons = document.querySelectorAll("#logout-button, #mobile-logout-button, [data-logout-link]");

logoutButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
        event.preventDefault();
        localStorage.removeItem("amboriCustomer");
        window.location.href = "login.html";
    });
});
