// Scroll to Top Button
const scrollTopBtn = document.getElementById("scrollTopBtn");

window.onscroll = function() {
  if (document.body.scrollTop > 200 || document.documentElement.scrollTop > 200) {
    scrollTopBtn.style.display = "block";
  } else {
    scrollTopBtn.style.display = "none";
  }
};

scrollTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Multi-Select Product Filtering
const filterButtons = document.querySelectorAll(".filter-buttons button");
const productCards = document.querySelectorAll(".product-card");

let activeCategories = [];

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    const category = button.dataset.category;

    if (activeCategories.includes(category)) {
      activeCategories = activeCategories.filter(cat => cat !== category);
      button.classList.remove("active");
    } else {
      activeCategories.push(category);
      button.classList.add("active");
    }

    productCards.forEach(card => {
      if (activeCategories.length === 0 || activeCategories.includes(card.dataset.category)) {
        card.style.display = "block";
      } else {
        card.style.display = "none";
      }
    });
  });
});

// Product Search
const searchInput = document.getElementById("productSearch");
searchInput.addEventListener("input", () => {
  const searchTerm = searchInput.value.toLowerCase();
  productCards.forEach(card => {
    const productName = card.querySelector("h3").textContent.toLowerCase();
    card.style.display = productName.includes(searchTerm) ? "block" : "none";
  });
});

// Sorting
const sortSelect = document.getElementById("sortSelect");
const categoryGrid = document.querySelector(".category-grid");

function getMinPrice(priceStr) {
  const match = priceStr.replace(/,/g, "").match(/\d+/g);
  return match ? parseInt(match[0]) : 0;
}

sortSelect.addEventListener("change", () => {
  const sortValue = sortSelect.value;
  const cardsArray = Array.from(productCards);

  if (sortValue === "lowHigh") {
    cardsArray.sort((a, b) => getMinPrice(a.querySelector(".price").textContent) - getMinPrice(b.querySelector(".price").textContent));
  } else if (sortValue === "highLow") {
    cardsArray.sort((a, b) => getMinPrice(b.querySelector(".price").textContent) - getMinPrice(a.querySelector(".price").textContent));
  } else {
    cardsArray.sort((a, b) => a.dataset.index - b.dataset.index);
  }

  categoryGrid.innerHTML = "";
  cardsArray.forEach(card => categoryGrid.appendChild(card));
});

productCards.forEach((card, index) => {
  card.dataset.index = index;
});

// Product Modal
const productModal = document.getElementById("productModal");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const closeBtn = document.querySelector(".modal .close");

const productVariations = {
  TV: [
    { name: "Samsung 32 inches", price: "KSh 11,000", img: "images/tv32.jpg" },
    { name: "LG 42 inches", price: "KSh 25,000", img: "images/tv42.jpg" },
    { name: "Sony 55 inches", price: "KSh 45,000", img: "images/tv55.jpg" }
  ],
  Fridge: [
    { name: "Haier Single Door", price: "KSh 23,000", img: "images/fridge1.jpg" },
    { name: "LG Double Door", price: "KSh 55,000", img: "images/fridge2.jpg" },
    { name: "Samsung Side by Side", price: "KSh 110,000", img: "images/fridge3.jpg" }
  ],
  Phone: [
    { name: "iPhone 14", price: "KSh 105,000", img: "images/iphone14.jpg" },
    { name: "Samsung Galaxy S23", price: "KSh 124,000", img: "images/s23.jpg" },
    { name: "Infinix Zero 30", price: "KSh 17,400", img: "images/infinix30.jpg" }
  ]
  // Add other categories similarly
};

// Open modal
document.querySelectorAll(".product-card .btn").forEach(btn => {
  btn.addEventListener("click", e => {
    e.preventDefault();
    const card = btn.closest(".product-card");
    const category = card.dataset.category;

    modalTitle.textContent = card.querySelector("h3").textContent;

    const variations = productVariations[category] || [];
    if (!variations.length) {
      modalBody.innerHTML = "<p>No variations available.</p>";
      productModal.style.display = "block";
      return;
    }

    modalBody.innerHTML = variations.map(v => `
      <div class="variation">
        <img src="${v.img}" alt="${v.name}" />
        <div class="variation-info">
          <p><strong>${v.name}</strong></p>
          <p>${v.price}</p>
          <button class="addCartBtn">Add to Cart</button>
        </div>
      </div>
    `).join("");

    // Add to cart from modal
    document.querySelectorAll(".addCartBtn").forEach(cartBtn => {
      cartBtn.addEventListener("click", () => {
        const variationDiv = cartBtn.closest(".variation");
        const name = variationDiv.querySelector("p strong").textContent;
        const price = variationDiv.querySelectorAll("p")[1].textContent;

        cart.push({ name, price, quantity: 1 });
        updateCart();
        alert(`${name} added to cart!`);
      });
    });

    productModal.style.display = "block";
  });
});

// Close modal
closeBtn.addEventListener("click", () => {
  productModal.style.display = "none";
});
window.addEventListener("click", e => {
  if (e.target === productModal) productModal.style.display = "none";
});

// Mini Cart
const miniCart = document.getElementById("miniCart");
const cartToggle = document.getElementById("cartToggle");
const closeCart = document.getElementById("closeCart");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");

let cart = [];

// Load cart from localStorage
if (localStorage.getItem("cart")) {
  cart = JSON.parse(localStorage.getItem("cart"));
}

// Open/close mini cart
cartToggle.addEventListener("click", () => miniCart.style.right = "0");
closeCart.addEventListener("click", () => miniCart.style.right = "-320px");

// Update cart display function
function updateCart() {
  if (!cart.length) {
    cartItems.innerHTML = "<p>Your cart is empty.</p>";
    cartTotal.textContent = "Total: KSh 0";
  } else {
    cartItems.innerHTML = cart.map((item, index) => `
      <div class="cart-item">
        <p><strong>${item.name}</strong></p>
        <p>${item.price}</p>
        <label>Qty: 
          <input type="number" min="1" value="${item.quantity}" class="qtyInput" data-index="${index}">
        </label>
        <button class="removeBtn" data-index="${index}">Remove</button>
      </div>
      <hr>
    `).join("");

    // Update total
    let total = cart.reduce((sum, item) => {
      const num = parseInt(item.price.replace(/KSh|,/g, "").trim());
      return sum + num * item.quantity;
    }, 0);
    cartTotal.textContent = `Total: KSh ${total.toLocaleString()}`;

    // Remove item
    document.querySelectorAll(".removeBtn").forEach(btn => {
      btn.addEventListener("click", () => {
        cart.splice(btn.dataset.index, 1);
        localStorage.setItem("cart", JSON.stringify(cart));
        updateCart();
      });
    });

    // Quantity change
    document.querySelectorAll(".qtyInput").forEach(input => {
      input.addEventListener("change", e => {
        let idx = e.target.dataset.index;
        let val = parseInt(e.target.value);
        if (val < 1) val = 1;
        cart[idx].quantity = val;
        localStorage.setItem("cart", JSON.stringify(cart));
        updateCart();
      });
    });
  }

  // Save to localStorage
  localStorage.setItem("cart", JSON.stringify(cart));
}

// Initialize cart display
updateCart();
