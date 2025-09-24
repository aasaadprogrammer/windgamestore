// Wind Platform JavaScript

class WindPlatform {
    constructor() {
        this.currentUser = null;
        this.games = [];
        this.posts = [];
        this.messages = [];
        this.init();
    }

    init() {
        this.loadFromLocalStorage();
        this.setupEventListeners();
        this.renderStore();
        this.checkAuthStatus();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchPage(e.target.dataset.page);
            });
        });

        // Auth buttons
        document.getElementById('loginBtn').addEventListener('click', () => this.showModal('loginModal'));
        document.getElementById('signupBtn').addEventListener('click', () => this.showModal('signupModal'));
        
        // Modal close buttons
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                e.target.closest('.modal').style.display = 'none';
            });
        });

        // Forms
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('signupForm').addEventListener('submit', (e) => this.handleSignup(e));
        document.getElementById('uploadForm').addEventListener('submit', (e) => this.handleUploadGame(e));
        document.getElementById('postForm').addEventListener('submit', (e) => this.handleNewPost(e));

        // Upload and post buttons
        document.getElementById('uploadGameBtn')?.addEventListener('click', () => this.showModal('uploadModal'));
        document.getElementById('newPostBtn')?.addEventListener('click', () => this.showModal('postModal'));
        document.getElementById('chatBtn')?.addEventListener('click', () => this.showModal('chatModal'));
        
        // Chat form
        document.getElementById('chatForm')?.addEventListener('submit', (e) => this.handleChatMessage(e));
    }

    switchPage(page) {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        
        document.getElementById(page + 'Page').classList.add('active');
        document.querySelector(`[data-page="${page}"]`).classList.add('active');

        if (page === 'library') this.renderLibrary();
        if (page === 'community') this.renderCommunity();
    }

    showModal(modalId) {
        document.getElementById(modalId).style.display = 'block';
    }

    hideModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }

    handleLogin(e) {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;

        const users = JSON.parse(localStorage.getItem('windUsers') || '[]');
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            this.currentUser = user;
            localStorage.setItem('windCurrentUser', JSON.stringify(user));
            this.updateUI();
            this.hideModal('loginModal');
            alert('Login successful!');
        } else {
            alert('Invalid credentials!');
        }
    }

    handleSignup(e) {
        e.preventDefault();
        const username = document.getElementById('signupUsername').value;
        const password = document.getElementById('signupPassword').value;

        const users = JSON.parse(localStorage.getItem('windUsers') || '[]');
        
        if (users.find(u => u.username === username)) {
            alert('Username already exists!');
            return;
        }

        const newUser = { username, password, library: [] };
        users.push(newUser);
        localStorage.setItem('windUsers', JSON.stringify(users));
        
        this.hideModal('signupModal');
        alert('Account created! Please login.');
    }

    handleUploadGame(e) {
        e.preventDefault();
        if (!this.currentUser) return;

        const game = {
            id: Date.now(),
            title: document.getElementById('gameTitle').value,
            description: document.getElementById('gameDescription').value,
            thumbnail: document.getElementById('gameThumbnail').value,
            screenshots: document.getElementById('gameScreenshots').value.split(',').map(s => s.trim()),
            downloadUrl: document.getElementById('gameDownload').value,
            uploader: this.currentUser.username,
            reviews: []
        };

        this.games.push(game);
        this.saveToLocalStorage();
        this.renderStore();
        this.hideModal('uploadModal');
        alert('Game uploaded successfully!');
    }

    handleNewPost(e) {
        e.preventDefault();
        if (!this.currentUser) return;

        const post = {
            id: Date.now(),
            title: document.getElementById('postTitle').value,
            content: document.getElementById('postContent').value,
            image: document.getElementById('postImage').value,
            author: this.currentUser.username,
            timestamp: new Date().toISOString()
        };

        this.posts.unshift(post);
        this.saveToLocalStorage();
        this.renderCommunity();
        this.hideModal('postModal');
    }

    handleChatMessage(e) {
        e.preventDefault();
        if (!this.currentUser) return;

        const message = {
            id: Date.now(),
            text: document.getElementById('chatInput').value,
            author: this.currentUser.username,
            timestamp: new Date().toISOString()
        };

        this.messages.push(message);
        this.saveToLocalStorage();
        this.renderChat();
        document.getElementById('chatInput').value = '';
    }

    renderChat() {
        const chatMessages = document.getElementById('chatMessages');
        chatMessages.innerHTML = '';

        if (this.messages.length === 0) {
            chatMessages.innerHTML = '<div class="chat-message system">No messages yet. Be the first to say something!</div>';
            return;
        }

        this.messages.forEach(message => {
            const messageDiv = document.createElement('div');
            messageDiv.className = 'chat-message';
            
            if (this.currentUser && message.author === this.currentUser.username) {
                messageDiv.classList.add('own');
            }

            messageDiv.innerHTML = `
                <div class="chat-message-header">
                    <span class="chat-username">${message.author}</span>
                    <span class="chat-timestamp">${new Date(message.timestamp).toLocaleTimeString()}</span>
                </div>
                <div class="chat-content">${this.escapeHtml(message.text)}</div>
            `;
            
            chatMessages.appendChild(messageDiv);
        });

        // Auto-scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    checkAuthStatus() {
        const savedUser = localStorage.getItem('windCurrentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.updateUI();
        }
    }

    updateUI() {
        const userSection = document.getElementById('userSection');
        const uploadSection = document.getElementById('uploadSection');
        const communityActions = document.getElementById('communityActions');

        if (this.currentUser) {
            userSection.innerHTML = `
                <span>Welcome, ${this.currentUser.username}!</span>
                <button id="logoutBtn" class="btn-secondary">Logout</button>
            `;
            document.getElementById('logoutBtn').addEventListener('click', () => this.logout());
            
            if (uploadSection) uploadSection.style.display = 'block';
            if (communityActions) communityActions.style.display = 'block';
        } else {
            userSection.innerHTML = `
                <button id="loginBtn" class="btn-primary">Login</button>
                <button id="signupBtn" class="btn-secondary">Sign Up</button>
            `;
            document.getElementById('loginBtn').addEventListener('click', () => this.showModal('loginModal'));
            document.getElementById('signupBtn').addEventListener('click', () => this.showModal('signupModal'));
            
            if (uploadSection) uploadSection.style.display = 'none';
            if (communityActions) communityActions.style.display = 'none';
        }
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('windCurrentUser');
        this.updateUI();
        alert('Logged out successfully!');
    }

    renderStore() {
        const gamesGrid = document.getElementById('gamesGrid');
        gamesGrid.innerHTML = '';

        this.games.forEach(game => {
            const gameCard = document.createElement('div');
            gameCard.className = 'game-card';
            gameCard.innerHTML = `
                <img src="${game.thumbnail}" alt="${game.title}" class="game-thumbnail">
                <div class="game-info">
                    <h3 class="game-title">${game.title}</h3>
                    <p class="game-description">${game.description}</p>
                    <button class="btn-primary" onclick="windPlatform.viewGame(${game.id})">View Game</button>
                </div>
            `;
            gamesGrid.appendChild(gameCard);
        });
    }

    viewGame(gameId) {
        const game = this.games.find(g => g.id === gameId);
        if (!game) return;

        const gameDetails = document.getElementById('gameDetails');
        gameDetails.innerHTML = `
            <h2>${game.title}</h2>
            <img src="${game.thumbnail}" alt="${game.title}" style="width: 100%; max-height: 300px; object-fit: cover; border-radius: 10px; margin: 1rem 0;">
            <p>${game.description}</p>
            <div class="screenshots-container">
                ${game.screenshots.map(url => `<img src="${url}" alt="Screenshot" class="screenshot">`).join('')}
            </div>
            <button class="btn-primary" onclick="windPlatform.downloadGame(${game.id})">Download</button>
            <button class="btn-secondary" onclick="windPlatform.addToLibrary(${game.id})">Add to Library</button>
            
            <div class="reviews-section">
                <h3>Reviews</h3>
                <div id="reviewsContainer">
                    ${game.reviews.map(review => `
                        <div class="review-card">
                            <strong>${review.user}</strong>
                            <p>${review.text}</p>
                        </div>
                    `).join('')}
                </div>
                
                ${this.currentUser ? `
                    <div class="review-form">
                        <textarea id="reviewText" placeholder="Write a review..."></textarea>
                        <button class="btn-primary" onclick="windPlatform.addReview(${game.id})">Post Review</button>
                    </div>
                ` : '<p>Login to leave a review</p>'}
            </div>
        `;
        
        this.showModal('gameModal');
    }

    downloadGame(gameId) {
        const game = this.games.find(g => g.id === gameId);
        if (game && game.downloadUrl) {
            window.open(game.downloadUrl, '_blank');
        }
    }

    addToLibrary(gameId) {
        if (!this.currentUser) {
            alert('Please login to add games to your library!');
            return;
        }

        const game = this.games.find(g => g.id === gameId);
        if (!game) return;

        if (!this.currentUser.library.includes(gameId)) {
            this.currentUser.library.push(gameId);
            this.updateUserData();
            alert('Game added to library!');
        } else {
            alert('Game already in library!');
        }
    }

    addReview(gameId) {
        if (!this.currentUser) return;

        const reviewText = document.getElementById('reviewText').value;
        if (!reviewText.trim()) return;

        const game = this.games.find(g => g.id === gameId);
        if (!game) return;

        const review = {
            user: this.currentUser.username,
            text: reviewText
        };

        game.reviews.push(review);
        this.saveToLocalStorage();
        this.viewGame(gameId);
    }

    renderLibrary() {
        const libraryGrid = document.getElementById('libraryGrid');
        libraryGrid.innerHTML = '';

        if (!this.currentUser || !this.currentUser.library.length) {
            libraryGrid.innerHTML = '<p>No games in your library yet.</p>';
            return;
        }

        this.currentUser.library.forEach(gameId => {
            const game = this.games.find(g => g.id === gameId);
            if (game) {
                const gameCard = document.createElement('div');
                gameCard.className = 'game-card';
                gameCard.innerHTML = `
                    <img src="${game.thumbnail}" alt="${game.title}" class="game-thumbnail">
                    <div class="game-info">
                        <h3 class="game-title">${game.title}</h3>
                        <p class="game-description">${game.description}</p>
                        <button class="btn-primary" onclick="windPlatform.downloadGame(${game.id})">Download</button>
                    </div>
                `;
                libraryGrid.appendChild(gameCard);
            }
        });
    }

    renderCommunity() {
        const postsContainer = document.getElementById('postsContainer');
        postsContainer.innerHTML = '';

        this.posts.forEach(post => {
            const postCard = document.createElement('div');
            postCard.className = 'post-card';
            postCard.innerHTML = `
                <div class="post-header">
                    <strong class="post-author">${post.author}</strong>
                    <span>${new Date(post.timestamp).toLocaleDateString()}</span>
                </div>
                <h3>${post.title}</h3>
                <p>${post.content}</p>
                ${post.image ? `<img src="${post.image}" alt="Post image" class="post-image">` : ''}
            `;
            postsContainer.appendChild(postCard);
        });
    }

    updateUserData() {
        const users = JSON.parse(localStorage.getItem('windUsers') || '[]');
        const userIndex = users.findIndex(u => u.username === this.currentUser.username);
        if (userIndex !== -1) {
            users[userIndex] = this.currentUser;
            localStorage.setItem('windUsers', JSON.stringify(users));
            localStorage.setItem('windCurrentUser', JSON.stringify(this.currentUser));
        }
    }

    saveToLocalStorage() {
        localStorage.setItem('windGames', JSON.stringify(this.games));
        localStorage.setItem('windPosts', JSON.stringify(this.posts));
        localStorage.setItem('windMessages', JSON.stringify(this.messages));
        
        // Try to update local file if possible
        if ('showSaveFilePicker' in window) {
            // We'll update the file on next backup download
            this.generateBackupFile();
        }
    }

    generateBackupFile() {
        // Store in memory for potential file writing
        if (!window.windBackupData) {
            window.windBackupData = null;
        }
    }

    async downloadBackup() {
        const backupData = {
            timestamp: new Date().toISOString(),
            users: JSON.parse(localStorage.getItem('windUsers') || '[]'),
            games: this.games,
            posts: this.posts,
            messages: this.messages,
            currentUser: this.currentUser
        };
        
        const dataStr = JSON.stringify(backupData, null, 2);
        
        try {
            // Check if we have file system access
            if ('showSaveFilePicker' in window) {
                const fileHandle = await window.showSaveFilePicker({
                    suggestedName: `wind-data.json`,
                    types: [{
                        description: 'JSON Files',
                        accept: { 'application/json': ['.json'] }
                    }]
                });
                
                const writable = await fileHandle.createWritable();
                await writable.write(dataStr);
                await writable.close();
                
                // Store file handle for future writes
                localStorage.setItem('windFileHandle', JSON.stringify({
                    name: fileHandle.name,
                    lastModified: new Date().toISOString()
                }));
                
                alert('Data saved to file successfully!');
            } else {
                // Fallback to download
                const dataBlob = new Blob([dataStr], {type: 'application/json'});
                const url = URL.createObjectURL(dataBlob);
                
                const link = document.createElement('a');
                link.href = url;
                link.download = `wind-data.json`;
                link.click();
                
                URL.revokeObjectURL(url);
            }
        } catch (err) {
            console.error('Error saving file:', err);
            alert('Error saving file. Please try again.');
        }
    }

    async saveToLocalFile() {
        const backupData = {
            timestamp: new Date().toISOString(),
            users: JSON.parse(localStorage.getItem('windUsers') || '[]'),
            games: this.games,
            posts: this.posts,
            messages: this.messages,
            currentUser: this.currentUser
        };
        
        const dataStr = JSON.stringify(backupData, null, 2);
        
        try {
            // Try to open existing file first
            if ('showOpenFilePicker' in window) {
                const fileHandle = await window.showOpenFilePicker({
                    types: [{
                        description: 'JSON Files',
                        accept: { 'application/json': ['.json'] }
                    }],
                    multiple: false
                });
                
                if (fileHandle.length > 0) {
                    const writable = await fileHandle[0].createWritable();
                    await writable.write(dataStr);
                    await writable.close();
                    alert('Data updated in file successfully!');
                }
            } else {
                // Fallback to download
                this.downloadBackup();
            }
        } catch (err) {
            console.error('Error updating file:', err);
            // If user cancels file picker, silently continue
        }
    }

    loadFromLocalStorage() {
        const savedGames = localStorage.getItem('windGames');
        const savedPosts = localStorage.getItem('windPosts');
        const savedMessages = localStorage.getItem('windMessages');
        
        if (savedGames) this.games = JSON.parse(savedGames);
        if (savedPosts) this.posts = JSON.parse(savedPosts);
        if (savedMessages) this.messages = JSON.parse(savedMessages);
    }
}

// Initialize the platform
const windPlatform = new WindPlatform();