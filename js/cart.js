/* =========================================================
    SISTEMA DE CARRITO (LocalStorage) 
   ========================================================= */

// Obtener carrito
function getCart() {
    return JSON.parse(localStorage.getItem("cart")) || [];
}

// Guardar carrito
function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
}

// Actualizar contador en header
function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((acc, item) => acc + item.quantity, 0);

    document.querySelectorAll("#cart-count").forEach(span => {
        span.textContent = count;
    });
}

/* =========================================================
    AÑADIR PRODUCTO (solo en index.html)
   ========================================================= */

if (document.querySelector(".add-to-cart")) {
    document.querySelectorAll(".add-to-cart").forEach(btn => {
        btn.addEventListener("click", () => {
            const name = btn.dataset.name;
            const price = parseFloat(btn.dataset.price);
            const img = btn.dataset.img;

            let cart = getCart();
            let product = cart.find(item => item.name === name);

            if (product) {
                product.quantity++;
            } else {
                cart.push({
                    name,
                    price,
                    img,
                    quantity: 1
                });
            }

            saveCart(cart);
            updateCartCount();
            alert("Producto añadido al carrito");
        });
    });
}

/* =========================================================
    MOSTRAR CARRITO (solo en cart.html)
   ========================================================= */

if (document.querySelector("#cart-table-body")) {

    const tbody = document.getElementById("cart-table-body");
    const checkoutBtn = document.getElementById("checkout-btn");
    const clearBtn = document.getElementById("clear-btn");

    function loadCartTable() {
        let cart = getCart();
        tbody.innerHTML = "";
        let total = 0;

        cart.forEach((item, index) => {
            let subtotal = item.price * item.quantity;
            total += subtotal;

            tbody.innerHTML += `
                <tr>
                    <td><img src="${item.img}" height="80"></td>
                    <td>${item.name}</td>
                    <td>S/${item.price.toFixed(2)}</td>
                    <td>
                        <input type="number" min="1" value="${item.quantity}" 
                            data-index="${index}" class="update-qty">
                    </td>
                    <td>S/${subtotal.toFixed(2)}</td>
                    <td>
                        <button class="delete-btn" data-index="${index}">
                            <i class="fas fa-trash"></i> Quitar
                        </button>
                    </td>
                </tr>
            `;
        });

        // Actualizar Cantidad
        document.querySelectorAll(".update-qty").forEach(input => {
            input.addEventListener("change", () => {
                let cart = getCart();
                cart[input.dataset.index].quantity = parseInt(input.value);
                saveCart(cart);
                loadCartTable();
                updateCartCount();
            });
        });

        // Eliminar producto
        document.querySelectorAll(".delete-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                let cart = getCart();
                cart.splice(btn.dataset.index, 1);
                saveCart(cart);
                loadCartTable();
                updateCartCount();
            });
        });

        // Procesar pago
        checkoutBtn.onclick = () => checkout(total);

        // Limpiar carrito
        clearBtn.onclick = () => clearCart();
    }

    loadCartTable();
    updateCartCount();
}

/* =========================================================
    CHECKOUT
   ========================================================= */

function checkout(total) {
    const cart = getCart();
    const box = document.getElementById("checkout-box");
    const details = document.getElementById("checkout-details");

    if (cart.length === 0) {
        alert("El carrito está vacío.");
        return;
    }

    let html = "";
    cart.forEach(item => {
        html += `<span>${item.quantity} × ${item.name}</span>`;
    });

    html += `<span class="total">Total: S/${total.toFixed(2)}</span>`;

    details.innerHTML = html;
    box.style.display = "block";

    // Vaciar carrito
    localStorage.removeItem("cart");
    updateCartCount();
}

/* =========================================================
    LIMPIAR CARRITO
   ========================================================= */

function clearCart() {
    if (confirm("¿Seguro que deseas limpiar el carrito?")) {
        localStorage.removeItem("cart");
        location.reload();
    }
}
