// 1. Initialize Cart from LocalStorage
let cart = JSON.parse(localStorage.getItem("aura_cart")) || [];

// 2. Function to Update the UI (Cart Count, Prices, and List)
function updateUI() {
    const cartCount = document.getElementById("cart-count");
    const cartTotal = document.getElementById("cart-total-price");
    const cartItems = document.getElementById("cart-items");

    if (cartCount) cartCount.innerText = cart.length;
    
    if (cartItems) {
        cartItems.innerHTML = "";
        let total = 0;
        cart.forEach((item, index) => {
            total += item.price;
            cartItems.innerHTML += `
                <div style="display:flex; justify-content:space-between; padding:15px 0; border-bottom:1px solid #eee;">
                    <span>${item.name}</span>
                    <span>₹${item.price.toLocaleString()} 
                        <button onclick="removeItem(${index})" style="color:red; border:none; background:none; cursor:pointer; margin-left:10px; font-weight:bold;">✕</button>
                    </span>
                </div>`;
        });
        if (cartTotal) cartTotal.innerText = total.toLocaleString();
    }
    // Save to localStorage so data stays even if you refresh
    localStorage.setItem("aura_cart", JSON.stringify(cart));
}

// 3. Remove Item Function
window.removeItem = (index) => {
    cart.splice(index, 1);
    updateUI();
};

// 4. Add to Cart Logic
document.querySelectorAll(".add-to-cart").forEach(btn => {
    btn.onclick = () => {
        const p = btn.closest(".product");
        cart.push({ 
            name: p.dataset.name, 
            price: parseInt(p.dataset.price) 
        });
        updateUI();
        btn.innerText = "ADDED";
        setTimeout(() => btn.innerText = "ADD TO BAG", 800);
    };
});

// 5. Navigation Logic
function goToSignUp() {
    if (cart.length === 0) return alert("Your bag is empty!");
    location.href = "signup.html";
}

// 6. THE CONNECTION: Place Order Function (Talks to server.js)
async function placeOrder() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const totalAmount = cart.reduce((sum, item) => sum + item.price, 0);

    const orderData = {
        items: cart.map(item => item.name),
        total: totalAmount,
        customer: "Nandini Raj" 
    };

    try {
        // This 'fetch' sends data to your terminal's running server
        const response = await fetch('http://localhost:3000/api/order', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });

        const result = await response.json();

        if (result.success) {
            alert("Order Placed Successfully! Order ID: " + result.orderId);
            // Clear cart after success
            cart = [];
            localStorage.removeItem("aura_cart");
            updateUI();
            // Go back to home
            window.location.href = "index.html";
        } else {
            alert("Error: " + result.error);
        }
    } catch (error) {
        console.error("Backend Error:", error);
        alert("Backend error: Make sure 'node server.js' is running in your terminal!");
    }
}

// Initialize the UI whenever the page loads
updateUI();