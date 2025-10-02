// Data Keranjang disimpan dalam array
let cart = [];

// Elemen DOM
const menuBtn = document.querySelector('#menu-btn');
const navbar = document.querySelector('.navbar');
const cartBtn = document.querySelector('#cart-btn');
const cartOverlay = document.querySelector('#cart-overlay');
const closeCartBtn = document.querySelector('#close-cart-btn');
const cartItemsContainer = document.querySelector('.cart-items-container');
const cartTotalElement = document.querySelector('#cart-total-price');
const cartCountElement = document.querySelector('.cart-count');
const checkoutBtn = document.querySelector('#checkout-btn');
const addToCartButtons = document.querySelectorAll('.btn-add-to-cart');

// Nomor WhatsApp Admin
const whatsappNumber = '6285721191019';

// --- 1. INISIALISASI & UI UTAMA ---

AOS.init({
  duration: 800,
  once: true,
  offset: 50,
});

// Toggle Menu Navbar (Mobile)
menuBtn.onclick = () => {
  menuBtn.classList.toggle('fa-times');
  navbar.classList.toggle('active');
  cartOverlay.classList.remove('active');
};

window.onscroll = () => {
  menuBtn.classList.remove('fa-times');
  navbar.classList.remove('active');
};

// --- 2. LOGIKA KERANJANG BELANJA ---

function updateCartUI() {
  cartItemsContainer.innerHTML = '';
  let total = 0;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p class="empty-cart-message">Keranjang Anda masih kosong. Yuk, tambahkan menu favoritmu!</p>';
    checkoutBtn.disabled = true;
  } else {
    checkoutBtn.disabled = false;
  }

  cart.forEach((item) => {
    total += item.price * item.quantity;

    const cartItemHTML = `
                <div class="cart-item" data-name="${item.name}">
                    <div class="cart-item-info">
                        <strong>${item.name}</strong>
                        <span>Rp ${item.price.toLocaleString('id-ID')} x ${item.quantity}</span>
                    </div>
                    <div class="cart-item-actions">
                        <button class="decrease-qty-btn" data-name="${item.name}">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="increase-qty-btn" data-name="${item.name}">+</button>
                        <button class="remove-item" data-name="${item.name}"><i class="fas fa-trash-alt"></i></button>
                    </div>
                </div>
            `;
    cartItemsContainer.insertAdjacentHTML('beforeend', cartItemHTML);
  });

  cartTotalElement.textContent = `Rp ${total.toLocaleString('id-ID')}`;
  cartCountElement.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);

  setupCartItemListeners();
}

function addItemToCart(name, price) {
  const existingItem = cart.find((item) => item.name === name);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ name, price, quantity: 1 });
  }

  updateCartUI();
}

function removeItemFromCart(name) {
  cart = cart.filter((item) => item.name !== name);
  updateCartUI();
}

function changeItemQuantity(name, change) {
  const item = cart.find((i) => i.name === name);

  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      removeItemFromCart(name);
    } else {
      updateCartUI();
    }
  }
}

// === NEW: PRODUK FLY-TO-CART ANIMATION ===
addToCartButtons.forEach((button) => {
  button.addEventListener('click', (e) => {
    const itemBox = button.closest('.menu-item');
    const name = itemBox.getAttribute('data-name');
    const price = parseInt(itemBox.getAttribute('data-price'));

    addItemToCart(name, price);

    // Dapatkan gambar produk yang akan dianimasikan
    const itemImage = itemBox.querySelector('img');
    if (itemImage) {
      flyToCart(itemImage, cartBtn);
    }

    // Opsional: Buka keranjang setelah menambahkan item
    // cartOverlay.classList.add('active');
  });
});

function flyToCart(imgElement, targetElement) {
  // 1. Buat klon gambar
  const imgClone = imgElement.cloneNode();
  imgClone.classList.add('flying-product');

  // 2. Dapatkan posisi awal dan akhir
  const startRect = imgElement.getBoundingClientRect();
  const endRect = targetElement.getBoundingClientRect();

  // Terapkan style untuk posisi awal
  Object.assign(imgClone.style, {
    position: 'fixed',
    zIndex: 3000,
    top: `${startRect.top}px`,
    left: `${startRect.left}px`,
    width: `${startRect.width}px`,
    height: `${startRect.height}px`,
    opacity: 1,
    transition: 'none', // Matikan transisi sementara
    borderRadius: '50%', // Ubah bentuk saat terbang
  });

  document.body.appendChild(imgClone);

  // 3. Pemicu animasi (memerlukan requestAnimationFrame atau setTimeout 0)
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      Object.assign(imgClone.style, {
        transition: 'all 0.8s cubic-bezier(0.5, -0.5, 1, 1)', // Kurva animasi parabola
        top: `${endRect.top + endRect.height / 2 - 25}px`, // Pindah ke tengah ikon keranjang
        left: `${endRect.left + endRect.width / 2 - 25}px`,
        width: '50px',
        height: '50px',
        opacity: 0,
      });
    });
  });

  // 4. Hapus klon setelah animasi selesai
  setTimeout(() => {
    imgClone.remove();
    // Beri sedikit "goyang" pada ikon keranjang
    targetElement.style.transform = 'scale(1.2)';
    setTimeout(() => {
      targetElement.style.transform = 'scale(1)';
    }, 150);
  }, 800);
}

// Setup listeners untuk tombol di dalam Keranjang Modal (tetap sama)
function setupCartItemListeners() {
  document.querySelectorAll('.increase-qty-btn').forEach((button) => {
    button.onclick = (e) => {
      const name = e.currentTarget.getAttribute('data-name');
      changeItemQuantity(name, 1);
    };
  });

  document.querySelectorAll('.decrease-qty-btn').forEach((button) => {
    button.onclick = (e) => {
      const name = e.currentTarget.getAttribute('data-name');
      changeItemQuantity(name, -1);
    };
  });

  document.querySelectorAll('.remove-item').forEach((button) => {
    button.onclick = (e) => {
      const name = e.currentTarget.getAttribute('data-name');
      removeItemFromCart(name);
    };
  });
}

// --- 3. LOGIKA MODAL KERANJANG (tetap sama) ---

cartBtn.onclick = () => {
  cartOverlay.classList.toggle('active');
  menuBtn.classList.remove('fa-times');
  navbar.classList.remove('active');
  updateCartUI();
};

closeCartBtn.onclick = () => {
  cartOverlay.classList.remove('active');
};
cartOverlay.onclick = (e) => {
  if (e.target === cartOverlay) {
    cartOverlay.classList.remove('active');
  }
};

// --- 4. LOGIKA CHECKOUT VIA WHATSAPP (tetap sama) ---

checkoutBtn.onclick = () => {
  if (cart.length === 0) {
    alert('Keranjang Anda kosong. Silakan tambahkan produk sebelum checkout.');
    return;
  }

  let message = 'Halo Kicau Kriuk Cau Cihuy, saya mau pesan:\n\n';
  let totalHarga = 0;

  cart.forEach((item, index) => {
    const itemTotal = item.price * item.quantity;
    totalHarga += itemTotal;
    message += `${index + 1}. ${item.name} (${item.quantity} pcs) - Rp ${itemTotal.toLocaleString('id-ID')}\n`;
  });

  message += `\n*Total Belanja: Rp ${totalHarga.toLocaleString('id-ID')}*`;
  message += '\n\nMohon konfirmasi ketersediaan dan total biaya pengiriman.';
  message += '\nNama saya: [Isi Nama Anda]';
  message += '\nAlamat Pengiriman: [Isi Alamat Lengkap]';

  const encodedMessage = encodeURIComponent(message);
  const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;

  window.open(whatsappURL, '_blank');

  // Opsional: Anda dapat mengosongkan keranjang di sini jika ingin
  // cart = [];
  // updateCartUI();
  // cartOverlay.classList.remove('active');
};

// Inisialisasi UI saat pertama kali dimuat
updateCartUI();

// ... (Kode sebelumnya) ...

// --- 3. LOGIKA MODAL KERANJANG ---

// Buka Modal Keranjang
cartBtn.onclick = () => {
  cartOverlay.classList.toggle('active');
  menuBtn.classList.remove('fa-times');
  navbar.classList.remove('active');
  updateCartUI();

  // Kritis: Tambahkan class ke body untuk mencegah scrolling
  document.body.classList.add('modal-open');
};

// Tutup Modal Keranjang
closeCartBtn.onclick = () => {
  cartOverlay.classList.remove('active');

  // Kritis: Hapus class dari body
  document.body.classList.remove('modal-open');
};

cartOverlay.onclick = (e) => {
  if (e.target === cartOverlay) {
    cartOverlay.classList.remove('active');

    // Kritis: Hapus class dari body
    document.body.classList.remove('modal-open');
  }
};

// ... (Kode selanjutnya) ...

// ... (Bagian atas kode tetap sama) ...

// --- 3. LOGIKA MODAL KERANJANG ---

// Buka Modal Keranjang
cartBtn.onclick = () => {
  // Toggle class active pada overlay
  const isActive = cartOverlay.classList.toggle('active');

  // Tambahkan/Hapus class pada body dan ikon keranjang
  if (isActive) {
    document.body.classList.add('modal-open');
    cartBtn.classList.add('is-active');
  } else {
    document.body.classList.remove('modal-open');
    cartBtn.classList.remove('is-active');
  }

  menuBtn.classList.remove('fa-times');
  navbar.classList.remove('active');
  updateCartUI();
};

// Fungsi Tutup Modal (Reusable)
function closeCartModal() {
  cartOverlay.classList.remove('active');
  document.body.classList.remove('modal-open');
  cartBtn.classList.remove('is-active');
}

// Tutup Modal Keranjang
closeCartBtn.onclick = closeCartModal;

cartOverlay.onclick = (e) => {
  if (e.target === cartOverlay) {
    closeCartModal();
  }
};

// ... (Kode selanjutnya) ...
