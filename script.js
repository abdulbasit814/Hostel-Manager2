// --- Global Constants & State Variables ---
const HOSTEL_DISPLAY_LIMIT = 8;
let showAllHostelsView = false;
let currentUser = null;
let currentHostel = null;
let currentBooking = null;

// --- Simulated Database Functions using localStorage ---
function initializeLocalData() {
    if (!localStorage.getItem('hostels')) {
        const dummyHostels = [
            { id: "h1", name: "Esafeed Hostel", location: "123 Campus Road, University Area", description: "Luxurious hostel with modern amenities, close to university campus.", rooms: 5, price: 350, image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", amenities: ["WiFi", "Laundry", "Study Room"] },
            { id: "h2", name: "SSNIT Hostel", location: "456 Park Avenue, Downtown", description: "Eco-friendly hostel surrounded by nature and spacious rooms.", rooms: 8, price: 280, image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", amenities: ["Garden", "WiFi", "Kitchen"] },
            { id: "h3", name: "Senem Hostel", location: "789 Central Street, City Center", description: "Modern hostel in the heart of the city, close to transport.", rooms: 3, price: 320, image: "https://images.unsplash.com/photo-1505873242700-f289a29e1e0f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", amenities: ["WiFi", "TV Lounge", "Game Room"] },
        ];
        localStorage.setItem('hostels', JSON.stringify(dummyHostels));
    }

    if (!localStorage.getItem('users')) {
        // FIX: Removed extra spaces around email keys, which would prevent matching.
        const dummyUsers = {
            'admin@example.com': { name: 'Admin User', email: 'admin@example.com', password: 'password123', isAdmin: true },
            'user@example.com': { name: 'Regular User', email: 'user@example.com', password: 'password123', isAdmin: false }
        };
        localStorage.setItem('users', JSON.stringify(dummyUsers));
    }

    if (!localStorage.getItem('bookings')) {
        localStorage.setItem('bookings', JSON.stringify([]));
    }
}

/**
 * Retrieves all hostels from localStorage.
 * @returns {Array<object>}
 */
function getLocalHostels() {
    return JSON.parse(localStorage.getItem('hostels') || '[]');
}

// FIX: Removed duplicate getLocalHostels function.
// function getLocalHostels() { return JSON.parse(localStorage.getItem('hostels') || '[]'); }

/**
 * Retrieves a single hostel by ID from localStorage.
 * @param {string} id - The ID of the hostel.
 * @returns {object|null} The hostel object or null if not found.
 */
function getLocalHostelById(id) {
    const hostels = getLocalHostels();
    // FIX: Ensure ID comparison is strict, as dummy IDs are strings.
    return hostels.find(h => h.id === id);
}

/**
 * Saves a new hostel to localStorage.
 * @param {object} hostelData - The hostel data to save.
 */
function saveLocalHostel(hostelData) {
    const hostels = getLocalHostels();
    hostels.push(hostelData);
    localStorage.setItem('hostels', JSON.stringify(hostels));
}

/**
 * Updates a hostel in localStorage.
 * @param {string} id - The ID of the hostel to update.
 * @param {object} updates - The partial object with updates.
 */
function updateLocalHostel(id, updates) {
    let hostels = getLocalHostels();
    hostels = hostels.map(h => h.id === id ? { ...h, ...updates } : h);
    localStorage.setItem('hostels', JSON.stringify(hostels));
}

/**
 * Deletes a hostel from localStorage.
 * @param {string} id - The ID of the hostel to delete.
 */
function deleteLocalHostel(id) {
    let hostels = getLocalHostels();
    hostels = hostels.filter(h => h.id !== id);
    localStorage.setItem('hostels', JSON.stringify(hostels));
}

/**
 * Retrieves all bookings from localStorage, optionally filtered by user email.
 * @param {string|null} userEmail - The email to filter by, or null for all.
 * @returns {Array<object>} An array of booking objects.
 */
function getLocalBookings(userEmail = null) {
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    if (userEmail) {
        return bookings.filter(b => b.userEmail === userEmail);
    }
    return bookings;
}

/**
 * Saves a new booking to localStorage.
 * @param {object} bookingData - The booking data to save.
 */
function saveLocalBooking(bookingData) {
    const bookings = getLocalBookings();
    bookings.push(bookingData);
    localStorage.setItem('bookings', JSON.stringify(bookings));
}

/**
 * Updates a booking in localStorage.
 * @param {string} id - The ID of the booking to update.
 * @param {object} updates - The partial object with updates.
 */
function updateLocalBooking(id, updates) {
    let bookings = getLocalBookings();
    bookings = bookings.map(b => b.id === id ? { ...b, ...updates } : b);
    localStorage.setItem('bookings', JSON.stringify(bookings));
}

/**
 * Deletes a booking from localStorage.
 * @param {string} id - The ID of the booking to delete.
 */
function deleteLocalBooking(id) {
    let bookings = getLocalBookings();
    bookings = bookings.filter(b => b.id !== id);
    localStorage.setItem('bookings', JSON.stringify(bookings));
}

/**
 * Retrieves all users from localStorage.
 * @returns {object} An object where keys are emails and values are user objects.
 */
function getLocalUsers() {
    return JSON.parse(localStorage.getItem('users') || '{}');
}

/**
 * Saves or updates a user in localStorage.
 * @param {object} user - The user object to save.
 */
function saveLocalUser(user) {
    const users = getLocalUsers();
    users[user.email] = user;
    localStorage.setItem('users', JSON.stringify(users));
}

// --- DOM Elements ---
const authModal = document.getElementById('auth-modal');
const appContent = document.getElementById('app-content');
const closeModal = document.querySelector('.close-modal');
const tabs = document.querySelectorAll('.tab');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const notification = document.getElementById('notification');
const notificationMessage = document.getElementById('notification-message');


// --- Helper/Utility Functions ---
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    const notificationMessage = document.getElementById('notification-message');

    // FIX: Corrected template literal for class assignment.
    notification.className = `notification notification-${type}`;
    notificationMessage.textContent = message;
    notification.style.display = 'block';

    requestAnimationFrame(() => {
        notification.classList.add('show');
    });

    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.style.display = 'none';
        }, 500);
    }, 3000);
}

function showView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.style.display = 'none');
    document.getElementById(viewId).style.display = 'block';
}

function clearAuthForms() {
    document.getElementById('login-email').value = '';
    document.getElementById('login-password').value = '';
    document.getElementById('signup-name').value = '';
    document.getElementById('signup-email').value = '';
    document.getElementById('signup-password').value = '';
    document.getElementById('signup-confirm').value = '';
}

/**
 * Saves the current authenticated user's data to a global state and session storage,
 * then updates the UI.
 * @param {object|null} user
 */
function saveCurrentUser(user) {
    currentUser = user;
    if (user) {
        sessionStorage.setItem('currentUser', JSON.stringify(user));
    } else {
        sessionStorage.removeItem('currentUser');
    }
    updateUIForAuthState(currentUser);
}

/**
 * Updates the UI elements based on the current authentication state of the user.
 * @param {object|null} user - The user object or null if no user is logged in.
 */
function updateUIForAuthState(user) {
    const authBtn = document.getElementById('auth-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const authBtn2 = document.getElementById('auth-btn2');
    const adminLink = document.getElementById('admin-link');
    const userGreetingElement = document.getElementById('user-greeting');

    if (user) {
        // User is Logged In
        authModal.style.display = 'none';
        appContent.style.display = 'block';

        if (authBtn) authBtn.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'inline-block';
        if (authBtn2) authBtn2.style.display = 'none';

        if (adminLink) {
            if (user.isAdmin) {
                adminLink.style.display = 'inline-block';
                showView('admin-view'); // Default to admin dashboard if admin
                renderAdminDashboard(); // Render admin specific data
            } else {
                adminLink.style.display = 'none';
                showView('home-view'); // Default to home view for regular users
            }
        } else {
            showView('home-view'); // Fallback if adminLink element is missing
        }

        if (userGreetingElement) userGreetingElement.textContent = `Hello, ${user.name}`;

    } else {
        // User is Logged Out (or not logged in initially)
        authModal.style.display = 'flex';
        appContent.style.display = 'none';
        showView('home-view'); // Ensure a default view is shown when logged out

        if (authBtn) authBtn.style.display = 'inline-block';
        if (logoutBtn) logoutBtn.style.display = 'none';
        if (authBtn2) authBtn2.style.display = 'inline-block';
        if (adminLink) adminLink.style.display = 'none';
        if (userGreetingElement) userGreetingElement.textContent = '';

        clearAuthForms();
        tabs[0].click(); // Set login tab active
    }
}

/**
 * Logs out the current user and updates the UI.
 */
function logout() {
    saveCurrentUser(null);
    showNotification('Logged out successfully!', 'info');
}


// --- Data Operations (Hostels) ---

/**
 * Renders the list of hostels on the 'hostels-view' page.
 */
async function renderHostels() {
    const hostels = getLocalHostels();
    const container = document.getElementById('all-hostels');
    if (!container) return;
    container.innerHTML = ''; // Clear existing content

    if (hostels.length === 0) {
        // FIX: Corrected template literal for HTML string.
        container.innerHTML = '<p>No hostels available at the moment. Please check back later!</p>';
        return;
    }

    hostels.forEach(hostel => {
        // Logic for rooms display
        // FIX: Corrected template literal for roomsDisplay.
        const roomsDisplay = hostel.rooms === 0 ? 'No rooms available at the moment' : `${hostel.rooms} rooms left`;

        // Logic for book button
        const bookButtonDisabled = hostel.rooms === 0 ? 'disabled' : ''; // Add 'disabled' attribute if 0 rooms
        const bookButtonText = hostel.rooms === 0 ? 'Fully Booked' : 'Book'; // Change button text if 0 rooms

        // FIX: Corrected template literal for the entire card HTML.
        container.innerHTML += `
            <div class="card">
                <div class="card-img">
                    <img src="${hostel.image}" alt="${hostel.name}">
                </div>
                <div class="card-content">
                    <h3>${hostel.name}</h3>
                    <p>${hostel.description.substring(0, 100)}...</p>
                    <div class="card-meta">
                        <span><i class="fas fa-map-marker-alt"></i> ${hostel.location}</span>
                        <span><i class="fas fa-bed"></i> ${roomsDisplay}</span>
                    </div>
                    <div class="card-meta">
                        <span><i class="fas fa-cedi-sign"></i> ${hostel.price}/month</span>
                    </div>
                    <div class="card-actions">
                        <button class="btn btn-outline view-hostel-btn" data-id="${hostel.id}">
                            <i class="fas fa-info-circle"></i> Details
                        </button>
                        <button class="btn btn-primary book-hostel-btn" data-id="${hostel.id}" ${bookButtonDisabled}>
                            <i class="fas fa-calendar-check"></i> ${bookButtonText}
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
}

/**
 * Displays the detailed information for a specific hostel.
 * @param {string} hostelId - The ID of the hostel.
 */
async function showHostelDetails(hostelId) {
    const hostel = getLocalHostelById(hostelId);

    if (!hostel) {
        showNotification('Hostel details not found.', 'error');
        return;
    }
    currentHostel = hostel; // Store for booking form

    document.getElementById('hostel-detail-name').textContent = hostel.name;
    document.getElementById('hostel-detail-location').textContent = hostel.location;
    // FIX: Corrected template literal for price display.
    document.getElementById('hostel-detail-description').textContent = hostel.description;
    document.getElementById('hostel-detail-rooms').textContent = hostel.rooms;
    document.getElementById('hostel-detail-price').textContent = `₵${hostel.price}/month`;
    document.getElementById('hostel-detail-image').src = hostel.image;

    const amenitiesContainer = document.getElementById('hostel-detail-amenities');
    amenitiesContainer.innerHTML = '';
    hostel.amenities.forEach(amenity => {
        amenitiesContainer.innerHTML += `
            <div style="background: #f5f5f5; padding: 10px; border-radius: 8px; text-align: center; flex: 1;">
                <i class="fas fa-check-circle" style="color: #28a745;"></i> ${amenity}
            </div>
        `;
    });
    showView('hostel-detail-view');
    // Update for rooms display
    const detailRoomsElement = document.getElementById('hostel-detail-rooms');
    if (detailRoomsElement) {
        if (hostel.rooms === 0) {
            detailRoomsElement.textContent = 'No rooms available at the moment';
        } else {
            // FIX: Corrected template literal for rooms left display.
            detailRoomsElement.textContent = `${hostel.rooms} rooms left`;
        }
    }
}


// --- Data Operations (Bookings) ---

/**
 * Handles the submission of a new booking.
 */
async function submitBooking() {
    const fullName = document.getElementById('full-name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const studentId = document.getElementById('id-number').value.trim();
    const checkIn = document.getElementById('check-in').value;
    const duration = parseInt(document.getElementById('duration').value);
    const requests = document.getElementById('special-requests').value.trim();

    if (!fullName || !email || !phone || !studentId || !checkIn || !currentHostel) {
        showNotification('Please fill in all required fields and select a hostel.', 'error');
        return;
    }

    // Generate unique IDs for display and payment reference
    // FIX: Corrected template literals for bookingRefId and paymentRefId.
    const bookingRefId = `HP-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const paymentRefId = `HP-REF-${Math.floor(10000 + Math.random() * 90000)}`;
    const bookingInternalId = `b_${Date.now()}`; // Unique ID for local storage

    const bookingData = {
        id: bookingInternalId, // Local storage ID
        displayId: bookingRefId, // For user-facing display
        hostel: currentHostel.name,
        hostelId: currentHostel.id, // ID of the booked hostel
        name: fullName,
        email: email,
        phone: phone,
        studentId: studentId,
        checkIn: checkIn,
        duration: duration,
        price: currentHostel.price * duration,
        requests: requests,
        ref: paymentRefId,
        date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
        status: 'Pending',
        userEmail: currentUser ? currentUser.email : email // Link booking to current user
    };

    try {
        // 1. Add the booking document to localStorage
        saveLocalBooking(bookingData);
        console.log("Booking added locally with ID: ", bookingData.id);

        // 2. Update hostel rooms in localStorage
        if (currentHostel.rooms > 0) {
            updateLocalHostel(currentHostel.id, { rooms: currentHostel.rooms - 1 });
            showNotification('Hostel rooms updated locally!', 'success');
        } else {
            showNotification('Hostel has no rooms left.', 'info');
        }

        // 3. Prepare and display receipt data
        currentBooking = bookingData;

        document.getElementById('receipt-id').textContent = currentBooking.displayId;
        document.getElementById('receipt-date').textContent = currentBooking.date;
        document.getElementById('receipt-ref').textContent = currentBooking.ref;
        document.getElementById('receipt-hostel').textContent = currentBooking.hostel;
        document.getElementById('receipt-duration').textContent = `${currentBooking.duration} Months`;
        document.getElementById('receipt-checkin').textContent = new Date(currentBooking.checkIn).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        document.getElementById('receipt-name').textContent = currentBooking.name;
        document.getElementById('receipt-email').textContent = currentBooking.email;
        document.getElementById('receipt-phone').textContent = currentBooking.phone;
        document.getElementById('receipt-student-id').textContent = currentBooking.studentId;
        document.getElementById('receipt-requests').textContent = currentBooking.requests || 'N/A';
        // FIX: Corrected template literal for amount display.
        document.getElementById('receipt-amount').textContent = `GHS${(currentBooking.price).toLocaleString()}`;

        showView('receipt-view');
        showNotification('New booking created locally!', 'success');
        await renderHostels(); // Refresh hostels list to reflect room change
    } catch (error) {
        console.error("Error submitting booking locally:", error);
        // FIX: Corrected template literal for error message.
        showNotification(`Failed to submit booking locally. ${error.message}`, 'error');
    }
}

/**
 * Downloads a PDF receipt for a specific booking.
 * @param {string} bookingId - The ID of the booking.
 */
async function downloadSpecificBookingReceipt(bookingId) {
    const bookings = getLocalBookings();
    const booking = bookings.find(b => b.id === bookingId);

    if (!booking) {
        showNotification('Booking not found for receipt download.', 'error');
        return;
    }

    // You'll need to include the jsPDF library in your HTML for this to work
    // <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Hostel Manager Booking Receipt', 105, 20, null, null, 'center');
    doc.setFontSize(12);
    // FIX: Corrected template literals for various text fields.
    doc.text(`Booking ID: ${booking.displayId || booking.id}`, 20, 40);
    doc.text(`Date: ${booking.date}`, 20, 48);
    doc.text(`Payment Reference: ${booking.ref}`, 20, 56);
    doc.text(`Status: ${booking.status}`, 20, 64);
    doc.text(`Hostel: ${booking.hostel}`, 20, 80);
    doc.text(`Duration: ${booking.duration} Months`, 20, 88);
    doc.text(`Check-in Date: ${new Date(booking.checkIn).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, 20, 96);
    doc.text(`Guest: ${booking.name}`, 20, 112);
    doc.text(`Email: ${booking.email}`, 20, 120);
    doc.text(`Phone: ${booking.phone}`, 20, 128);
    doc.text(`Student ID: ${booking.studentId}`, 20, 136);
    doc.text(`Total Amount:GHS₵${booking.price.toLocaleString()}`, 20, 152);
    doc.text('Payment must be made through (053 345 5248) within 48 hours to confirm booking', 20, 160);
    doc.text('Thank you for choosing Hostel Manager!', 105, 180, null, null, 'center');
    // FIX: Corrected template literal for contact email.
    doc.text('Contact: abdulbaasit814@gmail.com', 105, 188, null, null, 'center');
    // FIX: Corrected template literal for filename.
    doc.save(`Hostel Manager-receipt-${booking.displayId || booking.id}.pdf`);
}

/**
 * Prepares and displays the booking form.
 */
function showBookingForm() {
    if (!currentHostel) {
        showNotification('Could not find hostel to book.', 'error');
        return;
    }
    document.getElementById('booking-hostel').value = currentHostel.name;

    // Pre-fill user info if logged in
    if (currentUser) {
        document.getElementById('full-name').value = currentUser.name || '';
        document.getElementById('email').value = currentUser.email || '';
    } else {
        document.getElementById('full-name').value = '';
        document.getElementById('email').value = '';
    }

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    document.getElementById('check-in').valueAsDate = tomorrow; // Set default check-in to tomorrow
    showView('booking-form-view');
}

/**
 * Renders the current user's bookings on the 'my-bookings' view.
 */
async function renderMyBookings() {
    const tbody = document.getElementById('my-bookings');
    if (!tbody) return;

    tbody.innerHTML = ''; // Clear existing content
    if (!currentUser) {
        // FIX: Corrected template literal for table row HTML.
        tbody.innerHTML = `<tr><td colspan="7">Please login to view your bookings.</td></tr>`;
        return;
    }

    const myBookings = getLocalBookings(currentUser.email);

    if (myBookings.length === 0) {
        // FIX: Corrected template literal for table row HTML.
        tbody.innerHTML = `<tr><td colspan="7">No bookings found.</td></tr>`;
        return;
    }

    myBookings.forEach(b => {
        const canDownload = (b.status === 'Approved' || b.status === 'Paid');
        const displayBookingId = b.displayId || b.id;

        const downloadButtonHtml = canDownload ?
            `<button class="btn btn-sm btn-primary download-my-receipt-btn" data-booking-id="${b.id}" style="font-size: 0.8em; padding: 5px; border-radius: 15px;">
                Download Receipt
            </button>` :
            `<span style="color: var(--gray); font-size: 0.9em;"> Wait for Approval to <br>Download Receipt</span>`;

        // FIX: Corrected template literal for the entire table row HTML.
        tbody.innerHTML += `
            <tr>
                <td>${displayBookingId}</td>
                <td>${b.hostel}</td>
                <td>${new Date(b.checkIn).toLocaleDateString()}</td>
                <td>${b.duration} months</td>
                <td>₵${b.price.toLocaleString()}</td>
                <td><span class="status status-${b.status ? b.status.toLowerCase().replace(' ', '-') : 'pending'}">${b.status || 'Pending'}</span></td>
                <td>${downloadButtonHtml}</td>
            </tr>
        `;
    });
}


// --- Admin Functions (Hostel Management) ---

/**
 * Adds a new hostel to localStorage.
 */
async function addNewHostel() {
    const name = document.getElementById('new-hostel-name').value.trim();
    const location = document.getElementById('new-hostel-location').value.trim();
    const rooms = parseInt(document.getElementById('new-hostel-rooms').value);
    const price = parseInt(document.getElementById('new-hostel-price').value);
    const description = document.getElementById('new-hostel-description').value.trim();
    const amenities = document.getElementById('new-hostel-amenities').value.split(',').map(a => a.trim()).filter(a => a);
    const imageFile = document.getElementById('new-hostel-image').files[0];

    if (!name || !location || !imageFile || !description || isNaN(rooms) || isNaN(price)) {
        showNotification('Please fill all fields, select an image, and ensure rooms/price are numbers.', 'error');
        return;
    }

    if (!currentUser || !currentUser.isAdmin) {
        showNotification('Only administrators can add hostels.', 'error');
        return;
    }

    try {
        // Read image file and convert to Base64 for localStorage
        const reader = new FileReader();
        reader.readAsDataURL(imageFile);
        reader.onload = async () => {
            const imageUrl = reader.result; // Base64 string

            // Generate a simple unique ID for local storage
            const newHostelId = `h_${Date.now()}`;

            const newHostelData = {
                id: newHostelId,
                name,
                location,
                rooms,
                price,
                description,
                amenities,
                image: imageUrl,
                createdBy: currentUser.email,
                createdAt: new Date().toISOString()
            };

            saveLocalHostel(newHostelData);
            showNotification(`Hostel "${name}" added successfully to local storage!`, 'success');

            // Clear form fields
            document.getElementById('new-hostel-name').value = '';
            document.getElementById('new-hostel-location').value = '';
            document.getElementById('new-hostel-rooms').value = '1';
            document.getElementById('new-hostel-price').value = '100';
            document.getElementById('new-hostel-image').value = '';
            document.getElementById('new-hostel-amenities').value = '';
            document.getElementById('new-hostel-description').value = '';

            // Re-render affected parts of UI
            await renderHostels();
            await renderAdminDashboard();
        };
        reader.onerror = (error) => {
            console.error("Error reading file:", error);
            showNotification("Failed to read image file.", "error");
        };

    } catch (error) {
        console.error('Error in addNewHostel function:', error);
        showNotification(`Failed to add hostel. ${error.message}`, "error");
    }
}

/**
 * Updates the number of available rooms for a specific hostel in localStorage.
 * @param {string} id - The ID of the hostel.
 * @param {number} newRooms - The new number of rooms.
 */
async function updateHostelRooms(id, newRooms) {
    if (newRooms < 0) {
        showNotification('Rooms cannot be negative.', 'error');
        return;
    }
    try {
        updateLocalHostel(id, { rooms: newRooms });
        // FIX: Corrected template literal for notification.
        showNotification(`Rooms updated for hostel (ID: ${id}) to ${newRooms} locally.`, 'success');
        await renderAdminDashboard();
        await renderHostels();
    } catch (error) {
        console.error("Error updating hostel rooms locally:", error);
        // FIX: Corrected template literal for error message.
        showNotification(`Failed to update rooms locally. ${error.message}`, 'error');
    }
}

/**
 * Deletes a hostel from localStorage.
 * @param {string} id - The ID of the hostel to remove.
 */
async function removeHostel(id) {
    if (!confirm('Are you sure you want to permanently delete this hostel? This action cannot be undone.')) {
        return;
    }
    try {
        deleteLocalHostel(id);
        showNotification('Hostel removed successfully from local storage!', 'success');
        await renderAdminDashboard();
        await renderHostels();
    } catch (error) {
        console.error("Error removing hostel locally:", error);
        showNotification(`Failed to remove hostel locally. ${error.message}`, 'error');
    }
}

/**
 * Renders the list of hostels in the admin panel for management.
 */
async function renderAdminHostelsList() {
    const hostels = getLocalHostels();
    const adminHostelListDiv = document.getElementById('admin-hostel-list');
    if (!adminHostelListDiv) return;

    adminHostelListDiv.innerHTML = '';

    if (hostels.length === 0) {
        // FIX: Corrected template literal for HTML.
        adminHostelListDiv.innerHTML = '<p>No hostels found. Add a new one above!</p>';
        return;
    }

    hostels.forEach(hostel => {
        const hostelCard = document.createElement('div');
        hostelCard.classList.add('form-container');
        hostelCard.style.marginBottom = '20px';
        // FIX: Corrected template literal for hostel card HTML.
        // FIX: Corrected `document.getElementById(`rooms-${id}`)` to `document.getElementById(\`rooms-${hostel.id}\`)` for nested backticks.
        hostelCard.innerHTML = `
            <h3>${hostel.name} <span style="font-size: 0.8em; color: gray;">(ID: ${hostel.id})</span></h3>
            <p>Location: ${hostel.location}</p>
            <p>Price: ₵${hostel.price}/month</p>
            <div class="form-row" style="align-items: center;">
                <div class="form-group" style="margin-bottom: 0; flex: 1;">
                    <label for="rooms-${hostel.id}">Available Rooms:</label>
                    <input type="number" id="rooms-${hostel.id}" class="form-control" value="${hostel.rooms}" min="0">
                </div>
                <div class="form-group" style="margin-bottom: 0; flex: 0 0 auto; margin-left: 10px;">
                    <button class="btn btn-primary update-rooms-btn" data-id="${hostel.id}">Update Rooms</button>
                </div>
            </div>
            <button class="btn btn-danger remove-hostel-btn" data-id="${hostel.id}" style="background-color: #dc3545; margin-top: 10px;">Remove Hostel</button>
        `;
        adminHostelListDiv.appendChild(hostelCard);
    });

    // Attach event listeners for dynamically created buttons
    adminHostelListDiv.querySelectorAll('.update-rooms-btn').forEach(button => {
        button.addEventListener('click', function() {
            const id = this.dataset.id;
            // FIX: Corrected template literal for getting element by ID.
            const newRooms = parseInt(document.getElementById(`rooms-${id}`).value);
            updateHostelRooms(id, newRooms);
        });
    });

    adminHostelListDiv.querySelectorAll('.remove-hostel-btn').forEach(button => {
        button.addEventListener('click', function() {
            const id = this.dataset.id;
            if (confirm('Are you sure you want to remove this hostel? This action cannot be undone.')) {
                removeHostel(id);
            }
        });
    });
}


// --- Admin Functions (Booking Management) ---

/**
 * Displays detailed information about a booking in the admin view.
 * @param {string} bookingId - The ID of the booking.
 */
async function showAdminBookingReceipt(bookingId) {
    const allBookings = getLocalBookings();
    const booking = allBookings.find(b => b.id === bookingId);

    if (!booking) {
        showNotification('Booking not found.', 'error');
        return;
    }

    document.getElementById('admin-receipt-id').textContent = booking.displayId || booking.id;
    document.getElementById('admin-receipt-date').textContent = booking.date;
    document.getElementById('admin-receipt-ref').textContent = booking.ref;
    document.getElementById('admin-receipt-status-display').textContent = booking.status;
    // FIX: Corrected template literal for class name.
    document.getElementById('admin-receipt-status-display').className = `status status-${booking.status ? booking.status.toLowerCase().replace(' ', '-') : 'pending'}`;

    document.getElementById('admin-receipt-hostel').textContent = booking.hostel;
    // FIX: Corrected template literal for duration.
    document.getElementById('admin-receipt-duration').textContent = `${booking.duration} Months`;
    document.getElementById('admin-receipt-checkin').textContent = new Date(booking.checkIn).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    document.getElementById('admin-receipt-name').textContent = booking.name;
    document.getElementById('admin-receipt-email').textContent = booking.email;
    document.getElementById('admin-receipt-phone').textContent = booking.phone;
    document.getElementById('admin-receipt-student-id').textContent = booking.studentId;
    document.getElementById('admin-receipt-requests').textContent = booking.requests || 'N/A';
    // FIX: Corrected template literal for amount.
    document.getElementById('admin-receipt-amount').textContent = `GHS${(booking.price).toLocaleString()}`;

    showView('admin-booking-detail-view');
}

/**
 * Deletes a booking from localStorage.
 * @param {string} bookingId - The ID of the booking to delete.
 */
async function deleteBooking(bookingId) {
    if (!confirm('Are you sure you want to permanently delete this booking? This action cannot be undone.')) {
        return;
    }
    try {
        deleteLocalBooking(bookingId);
        // FIX: Corrected template literal for notification.
        showNotification(`Booking ${bookingId} deleted successfully from local storage!`, 'success');
        await renderAdminDashboard();
    } catch (error) {
        console.error("Error deleting booking locally:", error);
        // FIX: Corrected template literal for error message.
        showNotification(`Failed to delete booking locally. ${error.message}`, 'error');
    }
}

/**
 * Renders the main admin dashboard with statistics and lists of bookings.
 */
async function renderAdminDashboard() {
    const bookings = getLocalBookings();
    const hostels = getLocalHostels();

    const adminBookings = document.getElementById('admin-bookings');
    if (!adminBookings) return;

    // Update stats cards
    const hostelCountElement = document.getElementById('hostel-count');
    if (hostelCountElement) hostelCountElement.textContent = hostels.length;

    const roomCountElement = document.getElementById('room-count');
    if (roomCountElement) roomCountElement.textContent = hostels.reduce((sum, h) => sum + h.rooms, 0);

    const adminBookingCountElement = document.getElementById('admin-booking-count');
    if (adminBookingCountElement) adminBookingCountElement.textContent = bookings.length;

    renderAdminHostelsList(); // Render hostel management section

    adminBookings.innerHTML = ''; // Clear existing booking table content

    if (bookings.length === 0) {
        // FIX: Corrected template literal for table row HTML.
        adminBookings.innerHTML = `<tr><td colspan="11">No bookings to display.</td></tr>`;
    } else {
        bookings.forEach(booking => {
            const canDelete = ['Approved', 'Rejected', 'Paid'].includes(booking.status);
            const deleteBtnStyle = canDelete ? '' : 'display: none;';
            const displayBookingId = booking.displayId || booking.id;

            // FIX: Corrected template literal for the entire table row HTML.
            adminBookings.innerHTML += `
                <tr>
                    <td>${displayBookingId}</td>
                    <td>${booking.hostel}</td>
                    <td>${booking.name}</td>
                    <td>${booking.email}</td>
                    <td>${booking.phone}</td>
                    <td>${booking.studentId}</td>
                    <td>${new Date(booking.checkIn).toLocaleDateString()}</td>
                    <td>${booking.duration} months</td>
                    <td>₵${booking.price.toLocaleString()}</td>
                    <td>
                        <select class="booking-status" data-id="${booking.id}">
                            <option value="Pending" ${booking.status === 'Pending' ? 'selected' : ''}>Pending</option>
                            <option value="Approved" ${booking.status === 'Approved' ? 'selected' : ''}>Approved</option>
                            <option value="Rejected" ${booking.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
                            <option value="Paid" ${booking.status === 'Paid' ? 'selected' : ''}>Paid</option>
                        </select>
                    </td>
                    <td>
                        <button class="btn btn-sm confirm-payment-btn" data-id="${booking.id}" style="background-color:#28a745; color:white; padding: 5px 10px; border-radius: 5px; font-size: 0.8em; margin-bottom: 5px;">Confirm Payment</button>
                        <button class="btn btn-sm view-receipt-admin-btn" data-id="${booking.id}" style="background-color:#007bff; color:white; padding: 5px 10px; border-radius: 5px; font-size: 0.8em; margin-bottom: 5px;">View Receipt</button>
                        <button class="btn btn-sm delete-booking-btn" data-id="${booking.id}" style="background-color:#dc3545; color:white; padding: 5px 10px; border-radius: 5px; font-size: 0.8em; ${deleteBtnStyle}">Delete</button>
                    </td>
                </tr>
            `;
        });
    }

    // Attach event listeners for status changes (must be after innerHTML is set)
    document.querySelectorAll('.booking-status').forEach(select => {
        select.addEventListener('change', async function() {
            const bookingId = this.dataset.id;
            const newStatus = this.value;

            try {
                updateLocalBooking(bookingId, { status: newStatus });
                // FIX: Corrected template literal for notification.
                showNotification(`Booking (${bookingId}) status changed to ${newStatus} locally.`, 'info');
                await renderAdminDashboard(); // Re-render admin table to reflect status/delete button changes
                renderMyBookings(); // Update user's bookings if they are viewing
            } catch (error) {
                console.error("Error updating booking status locally:", error);
                // FIX: Corrected template literal for error message.
                showNotification(`Failed to update booking status locally. ${error.message}`, 'error');
            }
        });
    });

    // Attach event listeners for new buttons
    adminBookings.querySelectorAll('.confirm-payment-btn').forEach(button => {
        button.addEventListener('click', function() {
            confirmBookingPayment(this.dataset.id);
        });
    });

    adminBookings.querySelectorAll('.view-receipt-admin-btn').forEach(button => {
        button.addEventListener('click', function() {
            showAdminBookingReceipt(this.dataset.id);
        });
    });

    adminBookings.querySelectorAll('.delete-booking-btn').forEach(button => {
        button.addEventListener('click', function() {
            deleteBooking(this.dataset.id);
        });
    });
}

/**
 * Confirms payment for a booking by updating its status to 'Paid' in localStorage.
 * @param {string} bookingId - The ID of the booking.
 */
async function confirmBookingPayment(bookingId) {
    try {
        updateLocalBooking(bookingId, { status: 'Paid' });
        // FIX: Corrected template literal for notification.
        showNotification(`Booking ${bookingId} marked as Paid locally!`, 'success');
        await renderAdminDashboard();
        renderMyBookings();
    } catch (error) {
        console.error("Error confirming payment locally:", error);
        // FIX: Corrected template literal for error message.
        showNotification(`Failed to confirm payment locally. ${error.message}`, 'error');
    }
}


// --- Initialization and Event Listeners ---

/**
 * Initializes the application state by attempting to load current user from session storage.
 */
function initializeAppState() {
    initializeLocalData(); // Ensure localStorage has some initial data

    const storedUser = sessionStorage.getItem('currentUser');
    if (storedUser) {
        saveCurrentUser(JSON.parse(storedUser));
    } else {
        saveCurrentUser(null);
    }
}


// --- DOMContentLoaded Listener: Main Application Setup ---
document.addEventListener('DOMContentLoaded', function() {
    // 1. Initialize the app and local data
    initializeAppState();

    // 2. Setup Navbar Toggle
    const navbarToggle = document.getElementById('navbar-toggle');
    const navbarLinks = document.getElementById('navbar-links');
    if (navbarToggle && navbarLinks) {
        navbarToggle.addEventListener('click', function() {
            navbarLinks.classList.toggle('open');
            navbarToggle.classList.toggle('active');
        });
    }

    // 3. Attach Event Listeners for UI Interactions

    // Admin Link Navigation
    document.getElementById('admin-link')?.addEventListener('click', function(e) {
        e.preventDefault();
        if (currentUser && currentUser.isAdmin) {
            showView('admin-view');
            renderAdminDashboard();
        } else {
            showNotification('Access Denied. Admins only.', 'error');
            showView('home-view'); // Redirect unauthorized access
        }
    });

    // Add Hostel Button (Admin)
    const addHostelBtn = document.getElementById('add-hostel-btn');
    if (addHostelBtn) {
        addHostelBtn.addEventListener('click', addNewHostel);
    }

    // Book Hostel Button (on hostel detail view)
    const bookHostelBtn = document.getElementById('book-hostel-btn');
    if (bookHostelBtn) bookHostelBtn.addEventListener('click', showBookingForm);

    // Confirm Booking Button (on booking form)
    const submitBookingBtn = document.getElementById('submit-booking-btn');
    if (submitBookingBtn) submitBookingBtn.addEventListener('click', submitBooking);

    // Download Receipt Button (delegated listener for 'My Bookings' table)
    const myBookingsTbody = document.getElementById('my-bookings');
    if (myBookingsTbody) {
        myBookingsTbody.addEventListener('click', function(e) {
            const downloadBtn = e.target.closest('.download-my-receipt-btn');
            if (downloadBtn) {
                const bookingId = downloadBtn.dataset.bookingId;
                downloadSpecificBookingReceipt(bookingId);
            }
        });
    }

    // "New Booking" Button on My Bookings page
    const newBookingBtnBookings = document.getElementById('new-booking-btn-bookings');
    if (newBookingBtnBookings) {
        newBookingBtnBookings.addEventListener('click', function() {
            currentHostel = null; // Clear selected hostel to ensure fresh selection
            currentBooking = null; // Clear current booking
            showView('hostels-view');
            renderHostels();
        });
    }

    // Event Delegation for Hostel Cards (View Details & Book)
    const allHostelsContainer = document.getElementById('all-hostels');
    if (allHostelsContainer) {
        allHostelsContainer.addEventListener('click', async function(e) {
            const viewBtn = e.target.closest('.view-hostel-btn');
            const bookBtn = e.target.closest('.book-hostel-btn');
            if (viewBtn) {
                const hostelId = viewBtn.dataset.id;
                showHostelDetails(hostelId);
            } else if (bookBtn) {
                if (!currentUser) {
                    showNotification('Please log in to book a hostel.', 'error');
                    authModal.style.display = 'flex'; // Show modal for login
                    clearAuthForms();
                    tabs[0].click(); // Set login tab active
                    return;
                }
                const hostelId = bookBtn.dataset.id;
                const hostel = getLocalHostelById(hostelId);
                if (hostel) {
                    currentHostel = hostel; // Store for the booking form
                    showBookingForm();
                } else {
                    showNotification('Hostel not found.', 'error');
                }
            }
        });
    }

    // Tab switching (Login/Signup modal)
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            if (tab.dataset.tab === 'login') {
                loginForm.style.display = 'block';
                signupForm.style.display = 'none';
            } else {
                loginForm.style.display = 'none';
                signupForm.style.display = 'block';
            }
        });
    });

    // Login Button Listener
    document.getElementById('login-btn').addEventListener('click', async function(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            showNotification('Please enter both email and password', 'error');
            return;
        }

        const users = getLocalUsers();
        const user = users[email];

        if (user && user.password === password) { // Simple password comparison (insecure for real apps!)
            saveCurrentUser(user);
            showNotification(`Welcome, ${user.name}!`, 'success');
            clearAuthForms();
        } else {
            showNotification('Invalid email or password.', 'error');
        }
    });

    // Signup Button Listener
    document.querySelectorAll('.signup-btn').forEach(btn => {
        btn.addEventListener('click', async function(e) {
            e.preventDefault();
            const name = document.getElementById('signup-name').value.trim();
            const email = document.getElementById('signup-email').value.trim();
            const password = document.getElementById('signup-password').value;
            const confirm = document.getElementById('signup-confirm').value;

            if (!name || !email || !password || !confirm) {
                showNotification('Please fill all fields', 'error');
                return;
            }
            if (password.length < 6) {
                showNotification('Password should be at least 6 characters.', 'error');
                return;
            }
            if (password !== confirm) {
                showNotification('Passwords do not match', 'error');
                return;
            }

            const users = getLocalUsers();
            if (users[email]) {
                showNotification('This email is already registered. Please login or use a different email.', 'error');
                return;
            }

            const newUser = {
                email: email,
                name: name,
                password: password, // Storing plaintext password (INSECURE for real apps!)
                isAdmin: false
            };
            saveLocalUser(newUser);

            showNotification('Registration successful! Please login.', 'success');
            tabs[0].click(); // Switch to login tab
            document.getElementById('login-email').value = email; // Pre-fill email
            clearAuthForms(); // Clear signup form
        });
    });

    // Global Enter Key listener for Auth Modal
    document.addEventListener('keydown', function(event) {
        if (authModal.style.display === 'flex' && event.key === 'Enter') {
            event.preventDefault();
            const loginTab = document.querySelector('.tab[data-tab="login"]');
            const signupTab = document.querySelector('.tab[data-tab="signup"]');
            if (loginTab && loginTab.classList.contains('active')) {
                document.getElementById('login-btn').click();
            } else if (signupTab && signupTab.classList.contains('active')) {
                document.querySelector('.signup-btn').click();
            }
        }
    });

    // Navigation Links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const target = link.dataset.target;
            if (target === 'hostels') {
                showView('hostels-view');
                renderHostels();
            } else if (target === 'home') {
                showView('home-view');
            } else if (target === 'bookings') {
                if (!currentUser) {
                    showNotification('Please log in to view your bookings.', 'error');
                    authModal.style.display = 'flex';
                    clearAuthForms();
                    tabs[0].click();
                    return;
                }
                showView('bookings-view');
                renderMyBookings();
            } else if (target === 'admin') {
                if (currentUser && currentUser.isAdmin) {
                    showView('admin-view');
                    renderAdminDashboard();
                } else {
                    showNotification('Access Denied. Admins only.', 'error');
                    showView('home-view'); // Redirect unauthorized access
                }
            }

            // Close mobile nav menu if open
            if (navbarLinks.classList.contains('open')) {
                navbarLinks.classList.remove('open');
                navbarToggle.classList.remove('active');
            }
        });
    });

    // Main "Login / Signup" button click
    const authButton = document.getElementById('auth-btn');
    if (authButton) {
        authButton.addEventListener('click', function() {
            clearAuthForms();
            authModal.style.display = 'flex';
            tabs[0].click();
        });
    }

    // Logout Button click
    document.getElementById('logout-btn').addEventListener('click', logout);
});
