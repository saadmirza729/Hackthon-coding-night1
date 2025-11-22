// ===================================
// File: app.js (Main Feed JS)
// ===================================
// --- USER STATE & POST DATA ---
// Default values
const defaultUser = {
    username: "Saad Mirza",
    profilePic: "https://i.pravatar.cc/100?img=8"
};

// Check LocalStorage for User Data. Use saved data if available.
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || defaultUser;

const defaultPosts = [
    {
        id: 1,
        username: currentUser.username,
        content: "Hackathon 2025: innovate, inspire, and impact. Code brilliance, win rewards, and celebrate creativity!",
        image: "https://images.unsplash.com/photo-1594908920956-6a77d85c4d32?w=500",
        likes: 45,
        isLiked: false,
        timestamp: new Date().getTime() - 3600000 
    }
];

let posts = JSON.parse(localStorage.getItem('socialPosts')) || defaultPosts;
let tempImageDataUrl = ""; // For image URL input

// --- DOM ELEMENTS ---
const feedContainer = document.getElementById('feed-container');
const postForm = document.getElementById('post-form');
const profilePicInput = document.getElementById('profile-pic-input');
const imageURLInput = document.getElementById('image-url'); // New: Image URL input

// --- HELPER: SAVE & UPDATE ---
function saveToLocalStorage() {
    try { 
        localStorage.setItem('socialPosts', JSON.stringify(posts)); 
        localStorage.setItem('currentUser', JSON.stringify(currentUser)); // Save User State
    }
    catch (e) { alert("Data too big!"); }
}

function updateUI() {
    // 1. Update Username everywhere
    document.getElementById('nav-username').textContent = currentUser.username.split(' ')[0]; // Navbar short name
    document.getElementById('sidebar-username').textContent = currentUser.username;
    document.getElementById('post-content').placeholder = `What's on your mind, ${currentUser.username}?`;
    
    // 2. Update Profile Pictures everywhere
    const picUrl = currentUser.profilePic;
    document.getElementById('nav-profile-pic').src = picUrl;
    document.getElementById('sidebar-profile-pic').src = picUrl;
    document.getElementById('post-form-profile-pic').src = picUrl;

    renderPosts(posts); // Re-render posts with current data
}

// --- FEATURE: USERNAME CHANGE ---
window.changeUsername = () => {
    const newName = prompt("Enter your new name:", currentUser.username);
    if (newName && newName.trim() !== "") {
        currentUser.username = newName.trim();
        
        // Update old posts' username if they match the previous name
        const oldName = defaultPosts[0].username;
        posts = posts.map(p => ({
            ...p,
            username: (p.username === oldName) ? newName.trim() : p.username
        }));

        saveToLocalStorage();
        updateUI();
    }
};

// --- FEATURE: PROFILE PICTURE CHANGE (via file input) ---
profilePicInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            currentUser.profilePic = event.target.result;
            saveToLocalStorage();
            updateUI(); 
        };
        reader.readAsDataURL(file);
    }
});

// --- RENDER POSTS ---
function renderPosts(postsToRender) {
    feedContainer.innerHTML = ""; 
    if(postsToRender.length === 0) {
        feedContainer.innerHTML = "<p style='text-align:center; padding:20px; color:#777;'>Be the first to post!</p>";
        return;
    }

    // Sort to ensure newest are always on top unless a specific sort is applied
    postsToRender.sort((a, b) => b.timestamp - a.timestamp);

    postsToRender.forEach(post => {
        const timeAgo = Math.floor((new Date().getTime() - post.timestamp) / 60000);
        let timeString = timeAgo < 60 ? `${timeAgo}m ago` : `${Math.floor(timeAgo/60)}h ago`;
        
        // If post is by the current user, use their latest pic. Otherwise, use a generic pic.
        const postUserPic = (post.username === currentUser.username) ? currentUser.profilePic : 'https://i.pravatar.cc/100?img=' + (post.id % 20 + 1);

        const div = document.createElement('div');
        div.classList.add('post-card', 'glass-card');
        div.innerHTML = `
            <div class="post-header">
                <div class="user-profile-icon">
                    <img src="${postUserPic}" alt="User">
                    <div>
                        <h4 style="margin:0">${post.username}</h4>
                        <small style="color:#777; font-weight:normal">${timeString}</small>
                    </div>
                </div>
                <button class="delete-btn" onclick="deletePost(${post.id})" style="background:none; border:none; color:#f02849; cursor:pointer;"><i class="fas fa-trash"></i></button>
            </div>
            <p style="margin: 10px 0;">${post.content}</p>
            ${post.image ? `<img src="${post.image}" class="post-img" onerror="this.style.display='none'">` : ''}
            <div class="post-actions">
                <button class="action-btn ${post.isLiked ? 'liked' : ''}" onclick="toggleLike(${post.id})">
                    <i class="${post.isLiked ? 'fas' : 'far'} fa-heart"></i> ${post.likes}
                </button>
                <button class="action-btn"><i class="far fa-comment"></i> Comment</button>
                <button class="action-btn"><i class="fas fa-share"></i> Share</button>
            </div>
        `;
        feedContainer.appendChild(div);
    });
}


// --- POSTING LOGIC ---
postForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const content = document.getElementById('post-content').value;
    const imageUrl = imageURLInput.value.trim();
    
    if(!content && !imageUrl) return;

    const newPost = {
        id: Date.now(),
        username: currentUser.username, 
        content: content,
        image: imageUrl,
        likes: 0, isLiked: false,
        timestamp: new Date().getTime()
    };

    posts.unshift(newPost);
    saveToLocalStorage();
    renderPosts(posts);
    
    // Reset form fields
    document.getElementById('post-content').value = "";
    imageURLInput.value = ""; 
    document.getElementById('image-url-container').style.display = 'none';
});

// --- ACTIONS ---
window.deletePost = (id) => {
    if(confirm("Are you sure you want to delete this post?")) {
        posts = posts.filter(p => p.id !== id);
        saveToLocalStorage();
        renderPosts(posts);
    }
};

window.toggleLike = (id) => {
    const post = posts.find(p => p.id === id);
    if(post) {
        post.isLiked = !post.isLiked;
        post.likes = post.isLiked ? post.likes + 1 : post.likes - 1;
        saveToLocalStorage();
        renderPosts(posts); // Re-render to show changes
    }
};

window.toggleImageInput = () => {
    const d = document.getElementById('image-url-container');
    d.style.display = d.style.display === "none" ? "block" : "none";
};

window.toggleMenu = () => {
    const dropdown = document.getElementById('mobile-dropdown');
    dropdown.style.display = dropdown.style.display === "block" ? "none" : "block";
};

// SEARCH LOGIC
document.getElementById('search-input').addEventListener('input', (e) => {
    const keyword = e.target.value.toLowerCase();
    const filtered = posts.filter(p => 
        p.content.toLowerCase().includes(keyword) || 
        p.username.toLowerCase().includes(keyword)
    );
    renderPosts(filtered);
});

// SORT LOGIC
document.getElementById('sort-select').addEventListener('change', (e) => {
    const type = e.target.value;
    let sorted = [...posts];
    if (type === 'newest') sorted.sort((a, b) => b.timestamp - a.timestamp);
    if (type === 'oldest') sorted.sort((a, b) => a.timestamp - b.timestamp);
    if (type === 'most-liked') sorted.sort((a, b) => b.likes - a.likes);
    renderPosts(sorted);
});

// INIT CALL
updateUI();