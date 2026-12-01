
// ====================================
// PETVERSE - JAVASCRIPT
// ====================================

// 1. PET DETAILS

const pets = [
    {
        id: 1,
        name: "Buddy",
        breed: "Golden Retriever",
        category: "Dog",
        age: 2,
        image: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=600"
    },
    {
        id: 2,
        name: "Luna",
        breed: "Persian Cat",
        category: "Cat",
        age: 1,
        image: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=600"
    },
    {
        id: 3,
        name: "Charlie",
        breed: "Beagle",
        category: "Dog",
        age: 3,
        image: "https://images.unsplash.com/photo-1505628346881-b72b27e84530?w=600"
    },
    {
        id: 4,
        name: "Milo",
        breed: "Orange Cat",
        category: "Cat",
        age: 2,
        image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600"
    },
    {
        id: 5,
        name: "Snowy",
        breed: "White Rabbit",
        category: "Rabbit",
        age: 1,
        image: "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=600"
    },
    {
        id: 6,
        name: "Coco",
        breed: "Shih Tzu",
        category: "Dog",
        age: 2,
        image: "https://images.unsplash.com/photo-1517849845537-4d257902454a?w=600"
    }
];


// 2. GET HTML ELEMENTS

const petContainer = document.getElementById("petContainer");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");

let selectedCategory = "All";


// 3. DISPLAY PET CARDS

function displayPets(petList) {

    petContainer.innerHTML = "";

    if (petList.length === 0) {
        petContainer.innerHTML =
            "<p>No pets found. Try another search!</p>";
        return;
    }

    petList.forEach(function(pet) {

        const card = document.createElement("div");

        card.className = "pet-card";

        card.innerHTML = `
            <img src="${pet.image}" alt="${pet.name}"
                 onerror="this.src='https://placehold.co/600x400?text=Pet'">

            <div class="pet-info">

                <h3>${pet.name} 🐾</h3>

                <p>${pet.breed}</p>

                <p>Age: ${pet.age} years old</p>

                <p>Category: ${pet.category}</p>

                <div class="pet-actions">

                    <button class="like-btn" data-id="${pet.id}">
                        ❤️ Like
                    </button>

                    <button class="adopt-btn" data-id="${pet.id}">
                        Adopt
                    </button>

                </div>

            </div>
        `;

        petContainer.appendChild(card);

    });

}


// 4. LIKE AND ADOPT BUTTONS

petContainer.addEventListener("click", function(event) {

    const button = event.target;

    if (button.classList.contains("like-btn")) {

        if (button.classList.contains("liked")) {
            button.classList.remove("liked");
            button.textContent = "❤️ Like";
        } else {
            button.classList.add("liked");
            button.textContent = "💖 Liked!";
        }

    }

    if (button.classList.contains("adopt-btn")) {

        alert("Thank you for your interest! 🐾\n\n" +
              "You selected a lovely pet. " +
              "Our adoption process will be available soon!");

    }

});


// 5. SEARCH PETS

searchInput.addEventListener("input", function() {

    filterPets();

});


// 6. CATEGORY FILTERS

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        selectedCategory = button.dataset.category;

        filterPets();

    });

});


// 7. COMBINE SEARCH AND FILTER

function filterPets() {

    const searchText = searchInput.value.toLowerCase();

    const filteredPets = pets.filter(function(pet) {

        const matchesSearch =
            pet.name.toLowerCase().includes(searchText) ||
            pet.breed.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "All" ||
            pet.category === selectedCategory;

        return matchesSearch && matchesCategory;

    });

    displayPets(filteredPets);

}


// 8. SHOW ALL PETS WHEN WEBSITE OPENS

displayPets(pets);


// ======================================
// PETVERSE LOGIN AND REGISTER
// ======================================

// Get popup elements

const loginModal = document.getElementById("loginModal");
const registerModal = document.getElementById("registerModal");


// Open Login popup

document.getElementById("loginBtn").addEventListener("click", function() {
    loginModal.style.display = "flex";
});


// Open Register popup

document.getElementById("registerBtn").addEventListener("click", function() {
    registerModal.style.display = "flex";
});


// Close popups

document.getElementById("closeLogin").addEventListener("click", function() {
    loginModal.style.display = "none";
});

document.getElementById("closeRegister").addEventListener("click", function() {
    registerModal.style.display = "none";
});


// Switch from Login to Register

document.getElementById("switchToRegister").addEventListener("click", function(event) {
    event.preventDefault();

    loginModal.style.display = "none";
    registerModal.style.display = "flex";
});


// REGISTER ACCOUNT

document.getElementById("registerForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const username = document.getElementById("registerUsername").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password.length < 6) {
        alert("Password must contain at least 6 characters.");
        return;
    }

    if (password !== confirmPassword) {
        alert("Passwords do not match!");
        return;
    }

    const users = JSON.parse(localStorage.getItem("petverseUsers") || "[]");

    const exists = users.some(function(user) {
        return user.username.toLowerCase() === username.toLowerCase() ||
               user.email.toLowerCase() === email.toLowerCase();
    });

    if (exists) {
        alert("Username or email already exists!");
        return;
    }

    // Demo only: do not use plaintext password storage in a real application.
    users.push({
        username: username,
        email: email,
        password: password
    });

    localStorage.setItem("petverseUsers", JSON.stringify(users));

    alert("Account created successfully! Please login.");

    document.getElementById("registerForm").reset();

    registerModal.style.display = "none";
    loginModal.style.display = "flex";

});


// LOGIN ACCOUNT

document.getElementById("loginForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const username = document.getElementById("loginUsername").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const users = JSON.parse(localStorage.getItem("petverseUsers") || "[]");

    const currentUser = users.find(function(user) {
        return (
            (user.username.toLowerCase() === username ||
             user.email.toLowerCase() === username) &&
            user.password === password
        );
    });

    if (currentUser) {

        localStorage.setItem("petverseLoggedInUser", currentUser.username);

        alert("Welcome to PetVerse, " + currentUser.username + "! 🐾");

        loginModal.style.display = "none";

        document.getElementById("loginForm").reset();

    } else {

        alert("Invalid username/email or password!");

    }

});

