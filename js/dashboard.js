//Initialize Lucide Icons

if (typeof lucide !== "undefined") {
    lucide.createIcons();
}




/* ================ Common Utility Functions ==============*/



/* ====== Get Stored Data======*/

function getStoredData(key, defaultValue = []) {
    try {
        const storedData = localStorage.getItem(key);

        return storedData ? JSON.parse(storedData) : defaultValue;
    } catch (error) {
        console.error("Error reading stored data:", error);

        return defaultValue;
    }
}



/*======== Save Stored Data =======*/

function saveStoredData(key, data) {

    try {

        localStorage.setItem(key, JSON.stringify(data));

        return true;
    } catch (error) {
        console.error("Error saving data:", error);

        return false;
    }
}



/* Generate Unique ID =====*/

function generateId() {
    return crypto.randomUUID();
}



/*======= Generate Roommate Initials =====*/

function getInitials(name) {

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word.charAt(0))
        .join("")
        .toUpperCase();

}


/*======= Format Currency =======*/

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {

        style: "currency",

        currency: "INR"

    }).format(amount);
}



/* ===== Get Roommate Name ===== */

function getRoommateName(roommateId) {

    const roommate = roommates.find(
        member => member.id === roommateId
    );

    return roommate ? roommate.name : "Unknown Roommate";

}


/* ======== Get Current Month ======== */

function getCurrentMonth() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1).padStart(2, "0");

    return `${year}-${month}`;

}




/* ======================== Dashboard Navigation and Sidebar =====================*/




/*===== DOM Elements ======*/

const navItems = document.querySelectorAll(".nav-item");

const dashboardSections = document.querySelectorAll(".dashboard-section");

const pageTitle = document.getElementById("pageTitle");

const pageDescription = document.getElementById("pageDescription");

const sidebar = document.getElementById("sidebar");

const mobileMenuBtn = document.getElementById("mobileMenuBtn");

const sidebarOverlay = document.getElementById("sidebarOverlay");




/*====== Page Details ====*/

const pageDetails = {

    overview: {
        title: "Overview",
        description: "Manage and track your shared expenses."
    },

    roommates: {
        title: "Roommates",
        description: "Manage the members of your shared household."
    },

    expenses: {
        title: "Expenses",
        description: "Record and manage your shared expenses."
    },
    settlements: {
        title: "Settlements",
        description: "Track and settle outstanding balances "
    },

    budgets: {
        title: "Budgets",
        description: "Set spending limits and monitor your budget."
    }
};




/*==== Show Dashboard Section ====*/

function showSection(sectionId) {

    const selectedSection = document.getElementById(sectionId);

    //validate the selected section

    if (!selectedSection || !pageDetails[sectionId]) {

        console.error("Invalid section :", sectionId);
        return;
    }

    //Hide all dashboard sections

    dashboardSections.forEach(section => {
        section.classList.remove("active");
    });

    //Display the selected section

    selectedSection.classList.add("active");

    //Update sidebar navigation

    navItems.forEach(item => {
        item.classList.toggle(
            "active",
            item.dataset.section === sectionId
        );
    });

    //Update dashboard header

    pageTitle.textContent = pageDetails[sectionId].title;

    pageDescription.textContent = pageDetails[sectionId].description




    if (sectionId === "overview") {

        renderOverview();

    }

    // Refresh settlements when opening the section

    if (sectionId === "settlements") {

        renderSettlements();

    }

    if (sectionId === "budgets") {

        renderBudgets();

    }


    //automatically closes the mobile sidebar whenever the user selects a dashboard

    if (window.innerWidth <= 900) {

        closeSidebar();

    }

}



/* ==== Open Sidebar function ====*/

function openSidebar() {
    sidebar.classList.add("open");
    sidebarOverlay.classList.add("active");
    document.body.classList.add("sidebar-open");
    mobileMenuBtn.setAttribute("aria-expanded", true);
}



/*===== Close Sidebar function ====*/

function closeSidebar() {
    sidebar.classList.remove("open");
    sidebarOverlay.classList.remove("active");
    document.body.classList.remove("sidebar-open");
    mobileMenuBtn.setAttribute("aria-expanded", false);
}


/*===== Dashboard Navigation =====*/


document.addEventListener("click", function (event) {

    const button = event.target.closest("button[data-section]");

    if (!button) {
        return;
    }

    const sectionId = button.dataset.section;

    showSection(sectionId);

});



/* ===== Mobile Sidebar Events ====*/

mobileMenuBtn.addEventListener("click", function () {

    console.log("Humburger button Clicked");
    if (sidebar.classList.contains("open")) {
        closeSidebar();
    } else {
        openSidebar();
    }
});

// closes the mobile sidebar whenever the user clicks on the background overlay outside the sidebar

sidebarOverlay.addEventListener("click", closeSidebar);



/* Closing the sidebar using Escape key */

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeSidebar();
    }
});




/* Handling browser resizing */

window.addEventListener("resize", function () {
    if (window.innerWidth > 900) {
        closeSidebar();
    }
});







/* =========================== Roommate Management =============================*/


/* ===== Roommate DOM Elements ===== */

const roommateModal = document.getElementById("roommateModal");

const addRoommateBtn = document.getElementById("addRoommateBtn");

const closeRoommateModal = document.getElementById("closeRoommateModal");

const cancelRoommateBtn = document.getElementById("cancelRoommateBtn");

const roommateForm = document.getElementById("roommateForm");

const roommateName = document.getElementById("roommateName");

const roommateEmail = document.getElementById("roommateEmail");

const roommatePhone = document.getElementById("roommatePhone");


const roommateList = document.getElementById("roommateList");

const roommateCount = document.getElementById("roommateCount");

const roommateModalTitle = document.getElementById("roommateModalTitle");

const roommateModalDescription = document.getElementById("roommateModalDescription");

const saveRoommateBtn = document.getElementById("saveRoommateBtn");

const roommateSearch = document.getElementById("roommateSearch");

/*===== Overview Statistics Elements ======*/

const totalRoommates = document.getElementById("totalRoommates");





/*======= Local Storage =====*/

const STORAGE_KEYS = {

    ROOMMATES: "splitsmart_roommates"
}



/*==== Application State ======*/

/* this statement retrieves the previously stored roomates. */

let roommates = getStoredData(STORAGE_KEYS.ROOMMATES, []);

//identify whether the form is being used to add a new roommate or update a existing roommate

let editingRoommateId = null;





/*==== Open Roomate Modal =====*/

function openRoommateModal() {

    editingRoommateId = null;

    roommateForm.reset();

    roommateModalTitle.textContent = "Add Roommate";

    roommateModalDescription.textContent = "Enter your roommate's details below. ";

    saveRoommateBtn.querySelector("span").textContent = "Save Roommate";

    roommateModal.classList.add("active");

    document.body.classList.add("modal-open");

    roommateName.focus();
}




/* ====== Open edit Roommate Modal ====*/


function openEditRoommateModal(id) {

    // Find the Selected roommate

    const roommate = roommates.find(
        roommate => roommate.id === id
    );

    if (!roommate) {

        alert("Roommate not found.");

        return;
    }

    //Set edting state

    editingRoommateId = id;

    //Update modal content

    roommateModalTitle.textContent = "Edit Roommate";

    roommateModalDescription.textContent = "Update your roommate's details below";

    saveRoommateBtn.querySelector("span").textContent = "Update Roommate";

    //Prefill the form

    roommateName.value = roommate.name;

    roommateEmail.value = roommate.email;

    roommatePhone.value = roommate.phone || "";

    //

    roommateModal.classList.add("active");

    document.body.classList.add("modal-open");

    roommateName.focus();

}


/*======= Close Roommate Modal ====*/

function hideRoommateModal() {

    roommateModal.classList.remove("active");

    document.body.classList.remove("modal-open");

    roommateForm.reset();

    editingRoommateId = null;

}


/*===== Validate Roomate Details ======*/

function validateRoommate(name, email, phone) {

    if (name.length < 2) {

        alert("Please enter a valid full name.");

        return false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        alert("Please enter a valid email address.");

        return false;
    }

    const phonePattern = /^[6-9]\d{9}$/;

    if (phone && !phonePattern.test(phone)) {
        alert("Please enter a valid 10-digit mobile number.");

        return false;
    }

    return true;
}



/* ===== Add Roommate =====*/

function addRoommate(name, email, phone) {

    //check for duplicate email

    const existingRoommate = roommates.some(roommate =>
        roommate.email.toLowerCase() === email.toLowerCase()
    );

    if (existingRoommate) {
        alert("A roommate with this email already exists");

        return false;
    }

    //Create a new roomate object

    const newRoommate = {
        id: generateId(),

        name: name,

        email: email,

        phone: phone,

        createdAt: new Date().toISOString()
    };



    //Create updated roomates array

    const updatedRoommates = [
        ...roommates,
        newRoommate
    ];



    // Save roommates to LocalStorage

    const isSaved = saveStoredData(STORAGE_KEYS.ROOMMATES, updatedRoommates);



    //Handle storage failure

    if (!isSaved) {

        alert("Unable to save roommate. Please try again.");

        return false;
    }

    //Update application state

    roommates = updatedRoommates;

    return true;

}


/*====== Update Roommate =====*/

function updateRoommate(id, name, email, phone) {

    //Check whether the roommate exists

    const existingRoommate = roommates.find(
        roommate => roommate.id === id
    );

    if (!existingRoommate) {

        alert("Roommate not found");

        return false;
    }

    //Check for duplicate email

    const duplicateEmail = roommates.some(roommate =>
        roommate.id !== id &&

        roommate.email.toLowerCase() === email.toLowerCase()

    );

    if (duplicateEmail) {

        alert("A roomate with this email already exists");

        return false;
    }

    // Update the selected roommate

    const updatedRoommates = roommates.map(roommate => {

        if (roommate.id === id) {

            return {

                ...roommate,
                name: name,
                email: email,
                phone: phone,
                updatedAt: new Date().toISOString()
            };

        }

        return roommate;

    });


    //Save updated data

    const isSaved = saveStoredData(
        STORAGE_KEYS.ROOMMATES,
        updatedRoommates
    );


    if (!isSaved) {

        alert("Unable to update roommate. Please try again");

        return false;
    }

    //Update application state

    roommates = updatedRoommates;

    return true;

}



/* ======== Check Roommate Financial Records ======== */

function hasRoommateFinancialRecords(roommateId) {

    const hasExpenses = expenses.some(expense =>

        expense.paidBy === roommateId ||

        expense.participants.some(participant =>

            participant.roommateId === roommateId

        )

    );


    const hasPayments = payments.some(payment =>

        payment.from === roommateId ||

        payment.to === roommateId

    );


    return hasExpenses || hasPayments;

}




/* ========= Delete Roommate ====== */

function deleteRoommate(id) {

    // Find the selected roommate

    const roommate = roommates.find(roommate => roommate.id === id);

    if (!roommate) {

        alert("Roommate not found.");

        return false;
    }

    // Check existing financial records

    if (hasRoommateFinancialRecords(id)) {

        alert(
            "This roommate cannot be deleted because they " +
            "are associated with existing expenses or payments."
        );

        return false;
    }

    // Ask for confirmation

    const isConfirmed = confirm(`Are you sure you want to delete ${roommate.name}?`);

    if (!isConfirmed) {

        return false;
    }

    // Remove the selected roommate

    const updatedRoommates = roommates.filter(
        roommate => roommate.id !== id
    );

    // Save updated data to LocalStorage

    const isSaved = saveStoredData(STORAGE_KEYS.ROOMMATES,updatedRoommates);

    if (!isSaved) {

        alert("Unable to delete roommate. Please try again");

        return false;
    }

    // Update application state

    roommates = updatedRoommates;

    return true;
}




/*====== Create Roommate Card =====*/

function createRoommateCard(roommate) {

    const card = document.createElement("div");

    card.classList.add("roommate-card");

    card.innerHTML = `
        
    <div class="roommate-card-header">

        <div class="roommate-avatar"></div>

            <div class="roommate-info">

                <h3 class="roommate-name"></h3>

                <p>Roommate</p>

            </div>

    </div>

    <div class="roommate-card-body">

        <div class="roommate-contact">

            <i data-lucide="mail"></i>

            <span class="roommate-email"></span>

        </div>

        <div class="roommate-contact">

            <i data-lucide="phone"></i>

            <span class="roommate-phone"></span>

        </div>

    </div>

    <div class="roommate-card-footer">

        <button type="button"
            class="roommate-action-btn edit-roommate-btn"
            aria-label="Edit roommate"
            title="Edit roommate">

            <i data-lucide="pencil"></i>

        </button>

        <button type="button"
            class="roommate-action-btn delete-roommate-btn"
            aria-label="Delete roommate"
            title="Delete roommate">

            <i data-lucide="trash-2"></i>

        </button>
        
    </div>

    

    `;



    //Insert roommate details 

    card.querySelector(".roommate-avatar").textContent = getInitials(roommate.name);

    card.querySelector(".roommate-name").textContent = roommate.name;

    card.querySelector(".roommate-email").textContent = roommate.email;

    card.querySelector(".roommate-phone").textContent = roommate.phone || "Not provided";



    //Assign roommate ID to action buttons 

    card.querySelector(".edit-roommate-btn").dataset.id = roommate.id;

    card.querySelector(".delete-roommate-btn").dataset.id = roommate.id;


    return card;


}



/* ===== Search Roommates ===== */

function searchRoommates(query) {

    const searchTerm = query.trim().toLowerCase();

    return roommates.filter(roommate => {

        const name = roommate.name.toLowerCase();

        const email = roommate.email.toLowerCase();

        const phone = roommate.phone || "";

        return (
            name.includes(searchTerm) ||
            email.includes(searchTerm) ||
            phone.includes(searchTerm)
        );

    });

}


/*====== Update dashboard Statistics ========== */

function updateDashboardStats() {

    totalRoommates.textContent = roommates.length;

    roommateCount.textContent = roommates.length;
}




/*======== Render Roommates ======*/

function renderRoommates() {

    //clear existing content

    roommateList.innerHTML = "";

    //Update dashboard Statictics

    updateDashboardStats();


    //Get the Search input

    const searchQuery = roommateSearch.value;

    //Get matching roommates

    const filteredRoommates = searchRoommates(searchQuery);

    //No roommates available

    if (roommates.length === 0) {

        roommateList.innerHTML = `
        
            <div class="empty-state">

                <div class="empty-icon">

                    <i data-lucide="users"></i>
                
                </div>

                <h4>No roommates yet</h4>

                <p>

                    Add your first roommate to start managing shared expenses.

                </p>
            
            </div>
                
        `
    }

    //No matching roomates
    else if (filteredRoommates.length === 0) {

        roommateList.innerHTML = `
        
            <div class="empty-state">

                <div class="empty-icon">

                    <i data-lucide="search-x"></i>
                </div>

                <h4>No roommates found</h4>

                <p> 
                    Try searching with a different name ,email or phone number.
                </p>

            </div>
            
        `;
    }

    //Display matching roommates
    else {

        filteredRoommates.forEach(roommate => {

            const card = createRoommateCard(roommate);

            roommateList.appendChild(card);

        });
    }

    //Initialize icons

    if (typeof lucide !== "undefined") {
        lucide.createIcons();
    }


}


/* ======= Roommate Form Submission ====== */


roommateForm.addEventListener("submit", function (event) {

    event.preventDefault();

    //Collect form values

    const name = roommateName.value.trim();

    const email = roommateEmail.value.trim().toLowerCase();

    const phone = roommatePhone.value.trim();

    //Validate roommate details

    if (!validateRoommate(name, email, phone)) {
        return;
    }


    let isSaved;


    //Add roommate

    if (editingRoommateId !== null) {

        isSaved = updateRoommate(

            editingRoommateId,
            name,
            email,
            phone
        );
    } else {

        isSaved = addRoommate(
            name,
            email,
            phone
        );
    }

    //Update UI successful saving 

    if (isSaved) {

        renderRoommates();

        hideRoommateModal();
    }
});




/*====== Roommate Modal Events ======*/

addRoommateBtn.addEventListener("click", openRoommateModal);

closeRoommateModal.addEventListener("click", hideRoommateModal);

cancelRoommateBtn.addEventListener("click", hideRoommateModal);


/* ====== Close when clicking outside the modal =====*/

roommateModal.addEventListener("click", function (event) {
    if (event.target === roommateModal) {

        hideRoommateModal();
    }
});


/* ========= Close using the Escape Key =========*/

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape" && roommateModal.classList.contains("active")) {

        hideRoommateModal();
    }
});



/* ====== Roommate Card Events =====*/

roommateList.addEventListener("click", function (event) {


    //Identify the edit button

    const editButton = event.target.closest(
        ".edit-roommate-btn"
    );

    //Identify the Delete button

    const deleteButton = event.target.closest(
        ".delete-roommate-btn"
    );

    //Handle Edit Roommate

    if (editButton) {

        const id = editButton.dataset.id;

        openEditRoommateModal(id);

        return;
    }

    //Handle Delete Roommate

    if (deleteButton) {
        const id = deleteButton.dataset.id;

        const isDeleted = deleteRoommate(id);

        console.log("Deletion status:", isDeleted);

        if (isDeleted) {

            renderRoommates();

        }

    }
});


/*======= Roommate Search Event =====*/

roommateSearch.addEventListener("input", function () {

    renderRoommates();
});







/*===================================== Expense Management ============================*/



/* ========  Expense DOM Elements ========= */

const expenseModal = document.getElementById("expenseModal");

const addExpenseBtn = document.getElementById("addExpenseBtn");

const closeExpenseModal = document.getElementById("closeExpenseModal");

const cancelExpenseBtn = document.getElementById("cancelExpenseBtn");

const expenseForm = document.getElementById("expenseForm");

const expenseTitle = document.getElementById("expenseTitle");

const expenseAmount = document.getElementById("expenseAmount");

const expenseCategory = document.getElementById("expenseCategory");

const expensePaidBy = document.getElementById("expensePaidBy");

const expenseDate = document.getElementById("expenseDate");

const expenseParticipants = document.getElementById("expenseParticipants");

const expenseNotes = document.getElementById("expenseNotes");

const customSplitContainer = document.getElementById("customSplitContainer");

const splitMethodInputs = document.querySelectorAll('input[name=splitMethod]');


/*========= Expense summary DOM Elements ========== */

const expenseList = document.getElementById("expenseList");

const expensesTotalAmount = document.getElementById("expensesTotalAmount");

const expenseCount = document.getElementById("expenseCount");

const monthlyExpenseAmount = document.getElementById("monthlyExpenseAmount");

const averageExpenseAmount = document.getElementById("averageExpenseAmount");


/* ========== Expense Filter DOM Elements ========*/

const expenseSearch = document.getElementById("expenseSearch");

const expenseCategoryFilter = document.getElementById("expenseCategoryFilter");

const expenseDateFilter = document.getElementById("expenseDateFilter");





/* Expense Storage key */

const EXPENSE_STORAGE_KEY = "splitsmart_expenses";


/* ========= Load Expenses ======= */

function loadExpenses() {

    try {

        const storedExpenses = localStorage.getItem(EXPENSE_STORAGE_KEY);

        if (!storedExpenses) {
            return [];
        }

        const parsedExpenses = JSON.parse(storedExpenses);

        return Array.isArray(parsedExpenses) ? parsedExpenses : [];
    } catch (error) {

        console.error("Error loadnig expenses :", error);

        return [];
    }
}

/* ===== Expense State ===== */

let expenses = loadExpenses();

let editingExpenseId = null;


/* ======= Save Expenses =======*/

function saveExpenses() {

    try {

        localStorage.setItem(EXPENSE_STORAGE_KEY, JSON.stringify(expenses));

        return true;

    } catch (error) {

        console.error("Error Saving Expenses:", error);

        return false;
    }

}


/* ===== Expense Category Icons ===== */

const expenseCategoryIcons = {

    rent: "house",

    groceries: "shopping-cart",

    food: "utensils",

    utilities: "zap",

    transport: "car",

    entertainment: "gamepad-2",

    household: "armchair",

    other: "receipt-text"

};



/* ============== Open Expense Modal ============*/

function openExpenseModal() {

    editingExpenseId = null;

    expenseForm.reset();

    document.getElementById("expenseModalTitle").textContent = "Add Expense";

    customSplitContainer.hidden = true;

    customSplitContainer.innerHTML = "";

    populateExpensePayers();

    populateExpenseParticipants();

    expenseModal.classList.add("active");

    document.body.classList.add("modal-open");

    expenseTitle.focus();
}



/* =========== Close Expense Modal ============= */

function hideExpenseModal() {

    expenseModal.classList.remove("active");

    document.body.classList.remove("modal-open");

    expenseForm.reset();

    editingExpenseId = null;

    customSplitContainer.hidden = true;

    customSplitContainer.innerHTML = "";
}


/* ======== Open Edit Expense Modal ======== */

function openEditExpenseModal(id) {

    const expense = expenses.find(
        expense => expense.id === id
    );

    if (!expense) {

        alert("Expense not found.");

        return;
    }

    // Open the existing modal

    openExpenseModal();

    // Set editing state

    editingExpenseId = id;

    document.getElementById("expenseModalTitle").textContent = "Edit Expense";

    // Populate existing expense details

    expenseTitle.value = expense.title;

    expenseAmount.value = expense.amount;

    expenseCategory.value = expense.category;

    expensePaidBy.value = expense.paidBy;

    expenseDate.value = expense.date;

    expenseNotes.value = expense.notes || "";

    // Restore selected participants

    const participantIds = expense.participants.map(participant => participant.roommateId);

    expenseParticipants.querySelectorAll('input[name="expenseParticipant"]')
        .forEach(checkbox => {

            checkbox.checked = participantIds.includes(
                checkbox.value
            );

        });

    // Restore split method

    splitMethodInputs.forEach(input => {

        input.checked =
            input.value === expense.splitMethod;

    });

    handleSplitMethodChanges();

    // Restore custom split amounts

    if (expense.splitMethod === "custom") {

        const customInputs = customSplitContainer.querySelectorAll(".custom-split-input");

        customInputs.forEach(input => {

            const participant = expense.participants.find(participant => participant.roommateId === input.dataset.roommateId);

            if (participant) {

                input.value = participant.amount.toFixed(2);

            }

        });

        updateCustomSplitSummary();

    }

}


/*===========  Populate Expense Payers =======*/

function populateExpensePayers() {

    expensePaidBy.innerHTML = `<option value="">Select roommate</option>`;

    roommates.forEach(roommate => {

        const option = document.createElement("option");

        option.value = roommate.id;

        option.textContent = roommate.name;

        expensePaidBy.appendChild(option);

    });
}


/* ======= Populate Expense Participants =======*/

function populateExpenseParticipants() {

    expenseParticipants.innerHTML = "";

    if (roommates.length == 0) {

        expenseParticipants.innerHTML = `
            <p>No roomates available. Add roommates first. </p>
        `;
        return;
    }

    roommates.forEach(roommate => {

        const label = document.createElement("label");

        label.className = "participant-option";

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";

        checkbox.name = "expenseParticipant";

        checkbox.value = roommate.id;

        checkbox.checked = true;

        const span = document.createElement("span");

        span.textContent = roommate.name;

        label.appendChild(checkbox);

        label.appendChild(span);

        expenseParticipants.appendChild(label);

    });

}


/* ========== Get Selected Particpants =========*/

function getSelectedParticipants() {

    const selectedCheckboxes = expenseParticipants.querySelectorAll(
        'input[name="expenseParticipant"]:checked'
    );

    return Array.from(selectedCheckboxes).map(
        checkbox => checkbox.value
    );
}



/* ======== Get Selected Split Method =======*/

function getSelectedSplitMethod() {

    return expenseForm.querySelector(
        'input[name="splitMethod"]:checked'
    ).value;
}



/*=================== Expenses Split Calculations ==============*/




/*======= Calculate Equal Expense Split =======*/


function calculateEqualSplit(amount, particpantIds) {

    if (!Number.isFinite(amount) || amount <= 0 || particpantIds.length === 0) {
        return [];
    }

    const totalPaise = Math.round(amount * 100);

    const participantCount = particpantIds.length;

    const baseShare = Math.floor(totalPaise / participantCount);

    const remainder = totalPaise % participantCount;

    return particpantIds.map((roommateId, index) => {

        const sharePaise = baseShare + (index < remainder ? 1 : 0);

        return {
            roommateId: roommateId,
            amount: sharePaise / 100
        };
    });
}


/* ====== Render Custom Split Inputs =======*/

function renderCustomSplitInputs() {

    const participantIds = getSelectedParticipants();

    const previousAmount = new Map(
        Array.from(
            customSplitContainer.querySelectorAll(
                ".custom-split-input"
            )
        ).map(input => [
            input.dataset.roommateId,
            input.value
        ])
    );

    customSplitContainer.innerHTML = "";

    if (participantIds.length === 0) {

        customSplitContainer.textContent = "Please select at least one roommate.";

        return;

    }

    const heading = document.createElement("h4");

    heading.textContent = "Individual Contributions";

    customSplitContainer.appendChild(heading);

    participantIds.forEach(roommateId => {

        const roommate = roommates.find(
            member => member.id === roommateId
        );

        if (!roommate) {
            return;
        }

        const row = document.createElement("div");

        row.className = "custom-split-row";

        const label = document.createElement("label");

        label.textContent = roommate.name;

        label.htmlFor = `split-${roommateId}`;

        const input = document.createElement("input");

        input.type = "number";

        input.id = `split-${roommateId}`;

        input.className = "custom-split-input";

        input.placeholder = "0.00";

        input.min = "0";

        input.step = "0.01";

        input.required = "true";

        input.dataset.roommateId = roommateId;

        if (previousAmount.has(roommateId)) {
            input.value = previousAmount.get(roommateId);
        } else {
            input.value = "";
        }

        row.appendChild(label);

        row.appendChild(input);

        customSplitContainer.appendChild(row);
    });

    const summary = document.createElement("div");

    summary.className = "custom-split-summary";

    summary.innerHTML = `
    
        <div>

            <span>Total Allocated</span>
            <strong id="customAllocatedAmount">
                ₹0.00
            </strong>
        
        </div>

        <div>

            <span> Remaining Amount </span>
            <strong id="customRemainingAmount">
                ₹0.00
            </strong>

        </div>

    `;

    customSplitContainer.appendChild(summary);

    updateCustomSplitSummary();
}



/* ======= Update Custom Split Summary ========*/

function updateCustomSplitSummary() {

    const allocatedElement = document.getElementById("customAllocatedAmount");

    const remianingElemant = document.getElementById("customRemainingAmount");

    if (!allocatedElement || !remianingElemant) {
        return;
    }

    const totalPaise = Math.round(Number(expenseAmount.value) * 100);

    const customInputs = customSplitContainer.querySelectorAll(".custom-split-input");

    let allocatedPaise = 0;

    customInputs.forEach(input => {

        allocatedPaise += Math.round(
            Number(input.value || 0) * 100
        );
    });

    const remainingPaise = totalPaise - allocatedPaise;

    allocatedElement.textContent = `${(allocatedPaise / 100).toFixed(2)}`;

    remianingElemant.textContent = `${(remainingPaise / 100).toFixed(2)}`;

    remianingElemant.classList.toggle("split-valid", remainingPaise === 0);

    remianingElemant.classList.toggle("split-invalid", remainingPaise !== 0);
}



/* ======= Handle Split Method Chanages ======*/

function handleSplitMethodChanges() {

    const splitMethod = getSelectedSplitMethod();

    if (splitMethod == "custom") {

        customSplitContainer.hidden = false;

        renderCustomSplitInputs();
    } else {

        customSplitContainer.hidden = true;

        customSplitContainer.innerHTML = "";
    }
}



/* ======== Calculate Custom Split ========*/

function calculateCustomSplit(amount) {

    const participantIds = getSelectedParticipants();

    const customInputs = customSplitContainer.querySelectorAll(".custom-split-input");

    const participants = [];

    let allocatedPaise = 0;

    const totalPaise = Math.round(amount * 100);

    if (participantIds.length === 0 || customInputs.length !== participantIds.length) {

        alert("Please select valid participants");

        return null;
    }

    for (const input of customInputs) {

        const share = Number(input.value);

        if (input.value.trim() === "" || !Number.isFinite(share) || share < 0 || !input.validity.valid) {

            alert("Please enter valid individual amounts.");

            return null;
        }

        const sharePaise = Math.round(share * 100);

        allocatedPaise += sharePaise;

        participants.push({

            roommateId: input.dataset.roommateId,
            amount: sharePaise / 100
        });

    }

    if (allocatedPaise !== totalPaise) {

        alert("Individual contributions must equal the total expense amount");

        return null;
    }

    return participants;

}



/*================ Expense Form Validation =========================*/


/* ===== validate Expense Form ===== */

function validateExpenseForm() {

    const title = expenseTitle.value.trim();

    const amount = Number(expenseAmount.value);

    const category = expenseCategory.value;

    const paidBy = expensePaidBy.value;

    const date = expenseDate.value;

    const participantIds = getSelectedParticipants();

    const splitMethod = getSelectedSplitMethod();

    const notes = expenseNotes.value.trim();


    //Validate expense title

    if (title.length < 3 || title.length > 100) {
        alert("Expense title must contain 3 to 100 charactes. ");

        expenseTitle.focus();

        return null;
    }

    // Validate expense amount


    if (!Number.isFinite(amount) ||
        amount <= 0 ||
        !expenseAmount.validity.valid ||
        !Number.isSafeInteger(Math.round(amount * 100))
    ) {

        alert("Please enter a valid expense amount.");

        expenseAmount.focus();

        return null;

    }

    //Validate category

    const validCategories = [
        "rent",
        "groceries",
        "food",
        "utilities",
        "transport",
        "entertainment",
        "household",
        "other"
    ];

    if (!validCategories.includes(category)) {

        alert("Please select a valid expense category");

        return null;
    }

    //Valid Payer

    const validPayer = roommates.some(
        roommate => roommate.id === paidBy
    );

    if (!validPayer) {

        alert("Please select who paid the expense.");

        expensePaidBy.focus();

        return null;
    }

    //Validate expense date 

    if (!date) {

        alert("Please select an expense date.");

        expenseDate.focus();

        return null;

    }

    //Validate participants

    if (participantIds.length === 0) {

        alert("Please select at least one roommate.");

        return null;
    }

    const validParticipants = participantIds.every(id => roommates.some(roommate => roommate.id === id));

    if (!validParticipants) {

        alert("Invalid roommates selected");

        return null;
    }

    //Validate split method

    if (!["equal", "custom"].includes(splitMethod)) {

        alert("Please select a valid split method");

        return null;
    }

    //validate notes

    if (notes.length > 500) {

        alert("Notes cannot exceed 500 characters.");

        expenseNotes.focus();

        return null;
    }

    //Calculate individual shares

    let participants;

    if (splitMethod === "equal") {

        participants = calculateEqualSplit(amount, participantIds);

    } else {

        participants = calculateCustomSplit(amount);

    }

    if (!participants || participants.length === 0) {

        return null;

    }


    //Return validate expense data

    return {
        title,
        amount,
        category,
        paidBy,
        date,
        splitMethod,
        participants,
        notes
    };
}



/*============== EXPENSE CRUD OPERATIONS ==============*/


/* ======== Update Expense ======== */

function updateExpense(id, expenseData) {

    const index = expenses.findIndex(
        expense => expense.id === id
    );

    if (index === -1) {

        alert("Expense not found.");

        return false;
    }

    // Store the original expense

    const previousExpense = expenses[index];

    // Update expense details

    expenses[index] = { ...previousExpense, ...expenseData, updatedAt: new Date().toISOString() };

    // Save to LocalStorage

    const isSaved = saveExpenses();

    if (!isSaved) {

        expenses[index] = previousExpense;

        alert("Unable to update expense.");

        return false;
    }

    return true;

}



/* ======== Delete Expense Modal ======== */

function deleteExpense(id) {

    // Find the selected expense

    const expense = expenses.find(
        expense => expense.id === id
    );

    if (!expense) {

        alert("Expense not found.");

        return false;
    }

    // Ask for confirmation

    const isConfirmed = confirm(
        `Are you sure you want to delete "${expense.title}"?`
    );

    if (!isConfirmed) {

        return false;
    }

    // Store the previous expenses

    const previousExpenses = expenses;

    // Remove the selected expense

    expenses = expenses.filter(
        expense => expense.id !== id
    );

    // Save updated expenses to LocalStorage

    const isSaved = saveExpenses();

    if (!isSaved) {

        expenses = previousExpenses;

        alert("Unable to delete expense. Please try again.");

        return false;
    }

    return true;
}



/*=============== Expense Card Creation =============*/


/* ======= Format Expense date ======*/

function formatExpenseDate(date) {

    return new Date(date + "T00:00:00").toLocaleDateString(
        "en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    }
    );
}


/* ========= Create Expense Card =======*/

function createExpenseCard(expense) {

    const card = document.createElement("div");

    card.classList.add("expense-card");

    card.dataset.id = expense.id;

    const categoryIcon = expenseCategoryIcons[expense.category] || "receipt-text";

    card.innerHTML = `

        <div class="expense-card-header">

            <div class="expense-card-icon">

                <i data-lucide="${categoryIcon}"></i>

            </div>

            <div class="expense-card-info">

                <h3 class="expense-card-title"></h3>

                <p class="expense-card-category"></p>

            </div>

            <div class="expense-card-body">

                <h3 class="expense-card-amount"></h3>

                <p class="expense-card-date"></p>

            </div>

        </div>

        <div class="expense-card-summary">

            <div class="expense-card-detail">

                <i data-lucide="user"></i>

                <span class="expense-card-payer"></span>

            </div>

            <div class="expense-card-detail">

                <i data-lucide="users"></i>

                <span class="expense-card-participants"></span>

            </div>

            <div class="expense-card-detail">

                <i data-lucide="split"></i>

                <span class="expense-card-split"></span>

            </div>

        </div>

        <div class="expense-card-footer">

            <button type="button"
                class="expense-action-btn edit-expense-btn"
                title="Edit expense">

                <i data-lucide="pencil"></i>

            </button>

            <button type="button"
                class="expense-action-btn delete-expense-btn"
                title="Delete expense">

                <i data-lucide="trash-2"></i>

            </button>

        </div>

    `;

    // Insert expense details

    card.querySelector(".expense-card-title").textContent = expense.title;

    card.querySelector(".expense-card-category").textContent = expense.category;

    card.querySelector(".expense-card-amount").textContent = formatCurrency(expense.amount);

    card.querySelector(".expense-card-payer").textContent = `Paid by ${getRoommateName(expense.paidBy)}`;

    card.querySelector(".expense-card-date").textContent = formatExpenseDate(expense.date);

    card.querySelector(".expense-card-participants").textContent = `Split between ${expense.participants.length} roommates`;

    card.querySelector(".expense-card-split").textContent = expense.splitMethod === "equal" ? "Equal Split" : "Custom Split";

    // Assign expense IDs to buttons

    card.querySelector(".edit-expense-btn").dataset.id = expense.id;

    card.querySelector(".delete-expense-btn").dataset.id = expense.id;

    return card;
}




/*======================== Expense Filtering =====================*/


/*==========  Filter Expense By Date ==========*/

function matchesExpesnseDate(date, filter) {

    if (filter === "all") {
        return true;
    }
    const expenseDay = new Date(date + "T00:00:00");

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const currentYear = today.getFullYear();

    const currentMonth = today.getMonth();


    // Today

    if (filter === "today") {

        return expenseDay.getTime() === today.getTime();

    }

    //This Week

    if (filter === "week") {

        const startOfWeek = new Date(today);

        const day = (today.getDay() + 6) % 7;

        startOfWeek.setDate(today.getDate() - day);

        const endOfWeek = new Date(startOfWeek);

        endOfWeek.setDate(startOfWeek.getDate() + 7);

        return expenseDay >= startOfWeek && expenseDay < endOfWeek;

    }

    //This Month

    if (filter === "month") {

        return expenseDay.getFullYear() === currentYear && expenseDay.getMonth() === currentMonth;
    }

    //Last Month
    if (filter === "last-month") {

        const startOfLastMonth = new Date(currentYear, currentMonth - 1, 1);

        const startOfCurrentMonth = new Date(currentYear, currentMonth, 1);

        return expenseDay >= startOfLastMonth && expenseDay < startOfCurrentMonth;
    }

    return true;
}



/* ============  Filter Expenses =============== */

function filterExpenses() {

    const searchTerm = expenseSearch.value.trim().toLowerCase();

    const selectedCategory = expenseCategoryFilter.value;

    const selectedDate = expenseDateFilter.value;

    return expenses.filter(expense => {

        //Get expense datails

        const title = expense.title.toLowerCase();

        const category = expense.category.toLowerCase();

        const payer = getRoommateName(expense.paidBy).toLowerCase();

        const notes = (expense.notes || "").toLowerCase();

        //Search condition

        const matchSearch = title.includes(searchTerm) || category.includes(searchTerm) || payer.includes(searchTerm) || notes.includes(searchTerm);

        // Category Condition

        const matchCategory = selectedCategory === "all" || expense.category === selectedCategory;

        // Date condition

        const matchesdates = matchesExpesnseDate(expense.date, selectedDate);

        return matchSearch && matchCategory && matchesdates;

    });

}


/*======== Update Expense Summary ======*/

function updateExpenseSummary() {

    //Calculate total expenses in paise

    const totalPaise = expenses.reduce(
        (total, expense) =>
            total + Math.round(expense.amount * 100),
        0
    );


    //Calculate total expense records

    const totalRecords = expenses.length;


    //Get current month and year

    const today = new Date();

    const currentYear = today.getFullYear();

    const currentMonth = today.getMonth();

    //Calculate current month expenses

    const monthlyPaise = expenses.filter(expense => {

        const expenseDate = new Date(expense.date + "T00:00:00");

        return (expenseDate.getFullYear() === currentYear && expenseDate.getMonth() === currentMonth);

    }).reduce((total, expense) => total + Math.round(expense.amount * 100), 0);



    //Calculate average expense

    const averagePaise = totalRecords > 0 ? Math.round(totalPaise / totalRecords) : 0;



    //Update UI

    expensesTotalAmount.textContent = formatCurrency(totalPaise / 100);

    expenseCount.textContent = totalRecords;

    monthlyExpenseAmount.textContent = formatCurrency(monthlyPaise / 100);

    averageExpenseAmount.textContent = formatCurrency(averagePaise / 100);


}



/*======== Render Expenses ===========*/

function renderExpenses() {


    //Clear existing expense cards

    expenseList.innerHTML = "";

    //Get matching expenses

    const filteredExpenses = filterExpenses();

    //Display empty state

    if (expenses.length === 0) {

        expenseList.innerHTML = `
        
            <div class="empty-state">

                <div class="empty-icon">

                    <i data-lucide="receipt-text"></i>
                
                </div>

                <h4>No expenses yet</h4>

                <p> 

                    Add your first expense to start trcking and splitting household expenses.

                </p>

            </div>
        
        `
    }

    // No matching expenses

    else if (filteredExpenses.length === 0) {

        expenseList.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">

                    <i data-lucide="search-x"></i>

                </div>

                <h4>No expenses found</h4>

                <p>
                    Try changing your search or filters.
                </p>

            </div>

        `;
    }


    //Display matching expenses

    else {

        //Sort newest expense dates first

        const sortedExpenses = [...filteredExpenses].sort(
            (a, b) => b.date.localeCompare(a.date)
        );

        //Create expense Cards

        sortedExpenses.forEach(expense => {

            const card = createExpenseCard(expense);

            expenseList.appendChild(card);
        });

    }


    //Update expense Summary

    updateExpenseSummary();


    //Intialize dynamically generated icons

    if (typeof lucide !== "undefined") {

        lucide.createIcons();
    }

}




/*================= Expense Form Submission ===================*/



/* ======== Expense Form Submission ======== */


expenseForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const expenseData = validateExpenseForm();

    if (!expenseData) {

        return;
    }

    // Update existing expense

    if (editingExpenseId !== null) {

        const isUpdated = updateExpense(
            editingExpenseId,
            expenseData
        );

        if (!isUpdated) {

            return;
        }

    } else {

        // Create a new expense

        const newExpense = {

            id: crypto.randomUUID(),

            ...expenseData,

            createdAt: new Date().toISOString()

        };

        expenses.push(newExpense);

        const isSaved = saveExpenses();

        if (!isSaved) {

            expenses.pop();

            alert("Unable to save expense.");

            return;
        }

    }

    hideExpenseModal();

    renderExpenses();

});



/* ===================== Expense Event Listeners ====================*/


/* ========== Expense Modal Events ========*/

addExpenseBtn.addEventListener("click", openExpenseModal);

closeExpenseModal.addEventListener("click", hideExpenseModal);

cancelExpenseBtn.addEventListener("click", hideExpenseModal);



/* ======== Close Expense Modal Outside =========*/

expenseModal.addEventListener("click", function (event) {
    if (event.target === expenseModal) {
        hideExpenseModal();
    }
});


/* ======== Expense Modal Escape Key ==========*/

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape" && expenseModal.classList.contains("active")) {
        hideExpenseModal();

    }
});



/*===== Split Method Events ========*/

splitMethodInputs.forEach(input => {

    input.addEventListener("change", handleSplitMethodChanges);

});

/* ====== Participant Change Event =======*/

expenseParticipants.addEventListener("change", function () {

    if (getSelectedSplitMethod() === "custom") {
        renderCustomSplitInputs();
    }
});

/* ====== Expense Amount Change Event =======*/

expenseAmount.addEventListener("input", updateCustomSplitSummary);


/*======== Custom Split Input Event ========*/

customSplitContainer.addEventListener("input", updateCustomSplitSummary);




/* ======== Expense Card Events ======== */

expenseList.addEventListener("click", function (event) {

    // Identify the edit button

    const editButton = event.target.closest(
        ".edit-expense-btn"
    );

    // Identify the delete button

    const deleteButton = event.target.closest(
        ".delete-expense-btn"
    );

    // Handle Edit Expense

    if (editButton) {

        const id = editButton.dataset.id;

        openEditExpenseModal(id);

        return;
    }

    // Handle Delete Expense

    if (deleteButton) {

        const id = deleteButton.dataset.id;

        const isDeleted = deleteExpense(id);

        if (isDeleted) {

            renderExpenses();
        }

    }

});



/* ====== Expense Search Event ========*/

expenseSearch.addEventListener("input", function () {

    renderExpenses();

});

/*========== Expense Category Filter Event ========*/

expenseCategoryFilter.addEventListener("change", function () {

    renderExpenses();

});


/*=========== Expense Date Filter Event =======*/

expenseDateFilter.addEventListener("change", function () {

    renderExpenses();

});





/* ========================== Settlement Management ======================*/


/* ========== Settlement DOM Element =============*/

const totalOutstandingAmount = document.getElementById("totalOutstandingAmount");

const pendingSettlementCount = document.getElementById("pendingSettlementCount");

const totalSettledAmount = document.getElementById("totalSettledAmount");

const completedPaymentCount = document.getElementById("completedPaymentCount");

const settlementBalanceList = document.getElementById("settlementBalanceList");

const settlementList = document.getElementById("settlementList");

const paymentHistoryList = document.getElementById("paymentHistoryList");



/* ========= Settlement Payment State =============*/

const PAYMENT_STROAGE_KEY = "splitsmart_payments";

let payments = getStoredData(
    PAYMENT_STROAGE_KEY, []
);


/* ============ Save Payments ===========*/

function savePayments() {

    return saveStoredData(
        PAYMENT_STROAGE_KEY, payments
    );
}





/*=========== Calculate Roommate Balances ==========*/


function calculateRoommateBalances() {

    const balances = new Map();

    //Initialize every roommate's balance

    roommates.forEach(roommate => {

        balances.set(roommate.id, {

            roommateId: roommate.id,

            name: roommate.name,

            totalPaid: 0,

            totalShare: 0,

            netBalance: 0

        });

    });




    //Handle Previously deleted roommates

    function getBalance(roommateId) {

        if (!balances.has(roommateId)) {

            balances.set(roommateId, {

                roommateId: roommateId,

                name: "Unknown Roommate",

                totalPaid: 0,

                totalShare: 0,

                netBalance: 0
            });
        }

        return balances.get(roommateId);

    }


    //Process all expenses

    expenses.forEach(expense => {

        //Convert expense amount into paise

        const amountPiase = Math.round(expense.amount * 100);

        //Add amount to the payer's total

        const payer = getBalance(expense.paidBy);

        payer.totalPaid += amountPiase;

        //Calculate individual expense shares

        expense.participants.forEach(participant => {

            const member = getBalance(
                participant.roommateId
            );

            const sharePaise = Math.round(
                participant.amount * 100
            );

            member.totalShare += sharePaise;
        });
    });


    //Calculate net balance

    balances.forEach(balance => {

        balance.netBalance = balance.totalPaid - balance.totalShare;
    });

    //Adjust balances using completed payments

    payments.forEach(payment => {

        const amountPaise = Math.round(payment.amount * 100);

        const sender = getBalance(payment.from);

        const receiver = getBalance(payment.to);

        //Sender's debt decreases

        sender.netBalance += amountPaise;

        //Reciever's outstanding credit decreases

        receiver.netBalance -= amountPaise;

    });


    //Convert Map into an array and paise into rupees

    return Array.from(balances.values()).map(balance => ({

        roommateId: balance.roommateId,

        name: balance.name,

        totalPaid: balance.totalPaid / 100,

        totalShare: balance.totalShare / 100,

        netBalance: balance.netBalance / 100


    }));

}



/*=========== Calculate Settlement =========*/

function calculateSettlements() {

    const balances = calculateRoommateBalances();

    const creditors = [];

    const debtors = [];

    const settlements = [];

    //Verify total net balance(sum of all the expenses must be zero)

    const totalBalancePaise = balances.reduce((total, roommate) =>
        total + Math.round(roommate.netBalance * 100), 0);

    if (totalBalancePaise !== 0) {

        throw new Error(
            "Invalid roommate balances. Check expense data."
        );
    }


    // Separate creditors and debtors

    balances.forEach(roommate => {

        const balancePaise = Math.round(roommate.netBalance * 100);

        //Roommate Should recieve money

        if (balancePaise > 0) {

            creditors.push({
                roommateId: roommate.roommateId,

                name: roommate.name,

                amount: balancePaise
            });
        }

        //Roommate owes money

        else if (balancePaise < 0) {

            debtors.push({

                roommateId: roommate.roommateId,

                name: roommate.name,

                amount: Math.abs(balancePaise)

            });

        }
    });


    //Sort by highest outstanding amount

    creditors.sort((a, b) => b.amount - a.amount);

    debtors.sort((a, b) => b.amount - a.amount);

    let debtorIndex = 0;

    let creditorIndex = 0;

    //Match debtors with creditors

    while (debtorIndex < debtors.length && creditorIndex < creditors.length) {

        const debtor = debtors[debtorIndex];

        const creditor = creditors[creditorIndex];

        //Calculate settlement amount

        const settlementAmount = Math.min(
            debtor.amount, //300()
            creditor.amount //600
        );

        //Create settlement recommendation

        settlements.push({

            from: debtor.roommateId,

            fromName: debtor.name,

            to: creditor.roommateId,

            toName: creditor.name,

            amount: settlementAmount / 100
        });


        // Update remaining amounts

        debtor.amount -= settlementAmount;

        creditor.amount -= settlementAmount;


        //Move to next debtor

        if (debtor.amount === 0) {
            debtorIndex++;
        }

        //Move to next Creditor

        if (creditor.amount === 0) {
            creditorIndex++;
        }

    }

    return settlements;

}



/* ======= Create Roommate Balance card ============*/

function createBalanceCard(balance) {

    const card = document.createElement("div");

    card.className = "settlement-balance-card";

    let status;

    let balanceClass;

    let prefix;

    if (balance.netBalance > 0) {

        status = "Should recieve";

        balanceClass = "balance-positive";

        prefix = "+";

    } else if (balance.netBalance < 0) {

        status = "Needs to Pay";

        balanceClass = "balance-negative";

        prefix = "-";

    } else {

        status = "Settled";

        balanceClass = "balance-neutral";

        prefix = "";

    }


    card.innerHTML = `
    
        <div class="settlement-member">

            <div class="settlement-avatar"></div>

            <div class="settlement-member-info">

                <h4 class="balance-member-name"></h4>

                <p class="balance-member-status"></p>

            </div>
        
        </div>

        <strong class="settlement-balance-amount ${balanceClass}">

        </strong>

    `;

    card.querySelector(".settlement-avatar").textContent = getInitials(balance.name);

    card.querySelector(".balance-member-name").textContent = balance.name;

    card.querySelector(".balance-member-status").textContent = status;

    card.querySelector(".settlement-balance-amount").textContent = prefix + formatCurrency(Math.abs(balance.netBalance));

    return card;
}




/* ====================Settlement Card Creation ====================*/


/*============= Create Settlement Card ==========*/

function createSettlementCard(settlement) {

    const card = document.createElement("div");

    card.className = "settlement-card";


    card.innerHTML = `

        <div class="settlement-card-body">

            <!-- Sender -->

            <div class="settlement-person">

                <div class="settlement-avatar
                    settlement-sender-avatar">

                </div>

                <h4 class="settlement-sender-name"></h4>

                <p>Paying</p>

            </div>


            <!-- Transfer Amount -->

            <div class="settlement-transfer">

                <i data-lucide="arrow-right"></i>

                <h3 class="settlement-amount"></h3>

            </div>


            <!-- Receiver -->

            <div class="settlement-person">

                <div class="settlement-avatar
                    settlement-receiver-avatar">

                </div>

                <h4 class="settlement-receiver-name"></h4>

                <p>Receiving</p>

            </div>

        </div>


        <div class="settlement-card-footer">

            <button type="button"
                class="primary-btn mark-paid-btn">

                <i data-lucide="check"></i>

                <span>Mark as Paid</span>

            </button>

        </div>

    `;


    // Insert sender details

    card.querySelector(".settlement-sender-avatar").textContent = getInitials(settlement.fromName);

    card.querySelector(".settlement-sender-name").textContent = settlement.fromName;


    // Insert receiver details

    card.querySelector(".settlement-receiver-avatar").textContent = getInitials(settlement.toName);

    card.querySelector(".settlement-receiver-name").textContent = settlement.toName;

    // Insert amount

    card.querySelector(".settlement-amount").textContent = formatCurrency(settlement.amount);


    // Assign settlement details to button

    const button = card.querySelector(".mark-paid-btn");

    button.dataset.from = settlement.from;

    button.dataset.to = settlement.to;

    button.dataset.amount = settlement.amount;


    return card;

}




/* ============== Payments History Card Creation ============*/


/* ======== Create Payment History Card ======== */

function createPaymentHistoryCard(payment) {

    const card = document.createElement("div");

    card.className = "payment-history-card";


    card.innerHTML = `

        <div class="settlement-member">

            <div class="settlement-avatar">

                <i data-lucide="check-circle"></i>

            </div>

            <div class="payment-history-info">

                <h4 class="payment-history-title"></h4>

                <p class="payment-history-date"></p>

            </div>

        </div>

        <strong class="payment-history-amount"></strong>

    `;


    card.querySelector(".payment-history-title").textContent = `${getRoommateName(payment.from)} paid ` + `${getRoommateName(payment.to)}`;

    card.querySelector(".payment-history-date").textContent = new Date(payment.createdAt).toLocaleDateString("en-IN", {

        day: "numeric",

        month: "short",

        year: "numeric"

    });

    card.querySelector(".payment-history-amount").textContent = formatCurrency(payment.amount);

    return card;

}



/* =============== Settlement Summary And Rendering ============= */



/* ======== Update Settlement Summary ======== */

function updateSettlementSummary(settlements) {

    // Calculate total outstanding amount

    const outstandingPaise = settlements.reduce((total, settlement) => total + Math.round(settlement.amount * 100), 0);


    // Calculate total completed payment amount

    const settledPaise = payments.reduce((total, payment) => total + Math.round(payment.amount * 100), 0);


    totalOutstandingAmount.textContent = formatCurrency(outstandingPaise / 100);


    pendingSettlementCount.textContent = settlements.length;


    totalSettledAmount.textContent = formatCurrency(settledPaise / 100);


    completedPaymentCount.textContent = payments.length;

}




/* ======== Render Settlements ======== */

function renderSettlements() {

    settlementBalanceList.innerHTML = "";

    settlementList.innerHTML = "";

    paymentHistoryList.innerHTML = "";


    let balances;

    let settlements;

    try {

        balances = calculateRoommateBalances();

        settlements = calculateSettlements();

    } catch (error) {

        console.error("Settlement calculation failed:", error);

        settlementList.textContent = "Unable to calculate settlements. Check expense data.";

        totalOutstandingAmount.textContent = "—";

        pendingSettlementCount.textContent = "—";

        totalSettledAmount.textContent = "—";

        completedPaymentCount.textContent = "—";

        return;

    }


    // Render roommate balances

    if (balances.length === 0) {

        settlementBalanceList.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">

                    <i data-lucide="users"></i>

                </div>

                <h4>No roommates yet</h4>

                <p>Add roommates to calculate balances.</p>

            </div>

        `;

    } else {

        balances.forEach(balance => {
            settlementBalanceList.appendChild(createBalanceCard(balance));
        });

    }


    // Render recommended settlements

    if (settlements.length === 0) {

        settlementList.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">

                    <i data-lucide="circle-check"></i>

                </div>

                <h4>All settled up!</h4>

                <p>No outstanding payments remaining.</p>

            </div>

        `;

    } else {

        settlements.forEach(settlement => {

            settlementList.appendChild(
                createSettlementCard(settlement)
            );

        });

    }


    // Render payment history

    if (payments.length === 0) {

        paymentHistoryList.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">

                    <i data-lucide="receipt-text"></i>

                </div>

                <h4>No payments recorded</h4>

                <p>Completed settlements will appear here.</p>

            </div>

        `;

    } else {

        const sortedPayments = [...payments].sort(

            (a, b) => b.createdAt.localeCompare(a.createdAt)

        );

        sortedPayments.forEach(payment => {
            paymentHistoryList.appendChild(createPaymentHistoryCard(payment));
        });

    }

    // Update summary cards

    updateSettlementSummary(settlements);


    // Initialize icons

    if (typeof lucide !== "undefined") {

        lucide.createIcons();

    }

}



/* ======== Record Settlement Payment ======== */

function recordPayment(from, to, amount) {

    // Validate payment details

    if (!from || !to || from === to || !Number.isFinite(amount) || amount <= 0) {

        alert("Invalid payment details.");

        return false;

    }


    // Verify current settlement recommendation

    const currentSettlements = calculateSettlements();

    const validSettlement = currentSettlements.find(settlement =>

        settlement.from === from &&

        settlement.to === to &&

        Math.round(settlement.amount * 100) === Math.round(amount * 100)

    );


    if (!validSettlement) {

        alert("Settlement details have changed.");

        renderSettlements();

        return false;

    }


    // Confirm payment

    const isConfirmed = confirm(`Confirm that ${getRoommateName(from)} has paid ` + `${formatCurrency(amount)} to ${getRoommateName(to)}?`);


    if (!isConfirmed) {

        return false;

    }


    // Create payment record

    const payment = {

        id: generateId(),

        from: from,

        to: to,

        amount: amount,

        createdAt: new Date().toISOString()

    };


    // Store payment

    payments.push(payment);

    const isSaved = savePayments();


    if (!isSaved) {

        payments.pop();

        alert("Unable to record payment.");

        return false;

    }

    return true;

}



/* ======== Settlement Payment Event ======== */

settlementList.addEventListener("click", function (event) {

    const button = event.target.closest(".mark-paid-btn");

    if (!button) {

        return;

    }


    const from = button.dataset.from;

    const to = button.dataset.to;

    const amount = Number(button.dataset.amount);


    try {

        const isRecorded = recordPayment(from, to, amount);

        if (isRecorded) {

            renderSettlements();

        }

    } catch (error) {

        console.error("Payment error:", error);

        alert("Unable to calculate or record settlement.");

    }

});





/* =================================== Budget Management ========================= */



/* ======== Budget DOM Elements ======== */

// Budget Summary

const totalBudgetAmount = document.getElementById("totalBudgetAmount");

const totalBudgetSpent = document.getElementById("totalBudgetSpent");

const remainingBudgetAmount = document.getElementById("remainingBudgetAmount");

const exceededBudgetCount = document.getElementById("exceededBudgetCount");


// Budget Filters and List

const budgetMonthFilter = document.getElementById("budgetMonthFilter");

const budgetCategoryFilter = document.getElementById("budgetCategoryFilter");

const budgetList = document.getElementById("budgetList");


// Budget Modal

const budgetModal = document.getElementById("budgetModal");

const addBudgetBtn = document.getElementById("addBudgetBtn");

const closeBudgetModal = document.getElementById("closeBudgetModal");

const cancelBudgetBtn = document.getElementById("cancelBudgetBtn");

const budgetModalTitle = document.getElementById("budgetModalTitle");

const budgetModalDescription = document.getElementById("budgetModalDescription");


// Budget Form

const budgetForm = document.getElementById("budgetForm");

const budgetCategory = document.getElementById("budgetCategory");

const budgetAmount = document.getElementById("budgetAmount");

const budgetMonth = document.getElementById("budgetMonth");

const saveBudgetBtn = document.getElementById("saveBudgetBtn");




/* ======== Budget State ======== */

const BUDGET_STORAGE_KEY = "splitsmart_budgets";

let budgets = getStoredData(BUDGET_STORAGE_KEY, []);

let editingBudgetId = null;



/* ============= BUDGET MANAGEMENT ============= */


/* ======== Save Budgets ======== */

function saveBudgets() {

    return saveStoredData(
        BUDGET_STORAGE_KEY,
        budgets
    );

}


/* ================= Budget Category Configuration ==============*/


/* ======== Budget Category Configuration ======== */

const BUDGET_CATEGORY_CONFIG = {

    rent: {
        label: "Rent",
        icon: "house"
    },

    groceries: {
        label: "Groceries",
        icon: "shopping-cart"
    },

    food: {
        label: "Food",
        icon: "utensils"
    },

    utilities: {
        label: "Utilities",
        icon: "zap"
    },

    transport: {
        label: "Transport",
        icon: "car"
    },

    entertainment: {
        label: "Entertainment",
        icon: "gamepad-2"
    },

    household: {
        label: "Household",
        icon: "armchair"
    },

    other: {
        label: "Other",
        icon: "package"
    }

};


/* ======== Budget Categories ======== */

const BUDGET_CATEGORIES = [
    "rent",
    "groceries",
    "food",
    "utilities",
    "transport",
    "entertainment",
    "household",
    "other"
];



/* ================ Budget Modal Functions =================*/


/* ======== Open Budget Modal ======== */

function openBudgetModal() {

    // Reset editing state

    editingBudgetId = null;

    // Reset form

    budgetForm.reset();

    // Set modal title

    budgetModalTitle.textContent = "Add Budget";

    budgetModalDescription.textContent = "Set your monthly spending limit.";

    // Set submit button text

    saveBudgetBtn.querySelector("span").textContent ="Save Budget";

    // Set default budget month

    budgetMonth.value =budgetMonthFilter.value || getCurrentMonth();

    // Display modal

    budgetModal.classList.add("active");

    // Prevent background scrolling

    document.body.classList.add("modal-open");

    // Focus category field

    budgetCategory.focus();

}


/* ======== Hide Budget Modal ======== */

function hideBudgetModal() {

    // Hide modal

    budgetModal.classList.remove("active");


    // Enable background scrolling

    document.body.classList.remove("modal-open");


    // Reset form

    budgetForm.reset();


    // Reset editing state

    editingBudgetId = null;

}



/* ======== Open Edit Budget Modal ======== */

function openEditBudgetModal(id) {

    // Find the selected budget

    const budget = budgets.find(budget =>

        budget.id === id

    );


    // Check whether the budget exists

    if (!budget) {

        alert("Budget not found.");

        return;

    }


    // Open existing budget modal

    openBudgetModal();


    // Set editing budget ID

    editingBudgetId = budget.id;


    // Change modal title

    budgetModalTitle.textContent = "Edit Budget";


    // Change modal description

    budgetModalDescription.textContent = "Update your monthly spending limit.";


    // Change submit button text

    saveBudgetBtn.querySelector("span").textContent = "Update Budget";


    // Populate existing budget details

    budgetCategory.value = budget.category;

    budgetAmount.value = budget.amount;

    budgetMonth.value = budget.month;

}




/*================ Budget Form Validation =======================*/


/* ======== Validate Budget Form ======== */

function validateBudgetForm() {

    // Get form values

    const category = budgetCategory.value;

    const amount = Number(budgetAmount.value);

    const month = budgetMonth.value;


    // Validate category

    if (!BUDGET_CATEGORIES.includes(category)) {

        alert("Please select a valid category.");

        budgetCategory.focus();

        return null;

    }


    // Validate budget amount

    if (!Number.isFinite(amount) || amount <= 0 || !budgetAmount.validity.valid || !Number.isSafeInteger(Math.round(amount * 100))) {

        alert("Please enter a valid budget amount.");

        budgetAmount.focus();

        return null;

    }


    // Validate month

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {

        alert("Please select a valid budget month.");

        budgetMonth.focus();

        return null;

    }


    // Check for duplicate budgets

    const duplicateBudget = budgets.some(budget =>

        budget.category === category &&

        budget.month === month &&

        budget.id !== editingBudgetId

    );


    if (duplicateBudget) {

        alert("A budget already exists for this category and month.");

        return null;

    }


    // Return validated budget data

    return {

        category: category,

        amount: Math.round(amount * 100) / 100,

        month: month

    };

}




/* ==================== Budget CRUD Operations =================== */


/* ======== Add Budget ======== */

function addBudget(budgetData) {

    // Create new budget object

    const newBudget = {

        id: generateId(),

        ...budgetData,

        createdAt: new Date().toISOString()

    };


    // Add budget to array

    budgets.push(newBudget);


    // Save budget to LocalStorage

    const isSaved = saveBudgets();


    // Handle storage failure

    if (!isSaved) {

        budgets.pop();

        alert("Unable to save budget. Please try again.");

        return false;

    }


    return true;

}


/* ======== Update Budget ======== */

function updateBudget(id, budgetData) {

    // Find budget index

    const index = budgets.findIndex(budget =>

        budget.id === id

    );


    // Check whether budget exists

    if (index === -1) {

        alert("Budget not found.");

        return false;

    }


    // Store previous budget for rollback

    const previousBudget = budgets[index];


    // Update budget object

    budgets[index] = {

        ...previousBudget,

        ...budgetData,

        updatedAt: new Date().toISOString()

    };


    // Save updated budgets

    const isSaved = saveBudgets();


    // Handle storage failure

    if (!isSaved) {

        budgets[index] = previousBudget;

        alert("Unable to update budget. Please try again.");

        return false;

    }


    return true;

}



/* ======== Delete Budget ======== */

function deleteBudget(id) {

    // Find budget index

    const index = budgets.findIndex(budget => budget.id === id);


    // Check whether budget exists

    if (index === -1) {

        alert("Budget not found.");

        return false;

    }


    // Get selected budget

    const budget = budgets[index];


    // Get category name

    const categoryName = BUDGET_CATEGORY_CONFIG[budget.category]?.label || budget.category;


    // Confirm deletion

    const isConfirmed = confirm(`Are you sure you want to delete the ${categoryName} budget?`);


    if (!isConfirmed) {

        return false;

    }


    // Remove budget from array

    const deletedBudget = budgets.splice(index, 1)[0];


    // Save updated budgets

    const isSaved = saveBudgets();


    // Rollback if saving fails

    if (!isSaved) {

        budgets.splice(index, 0, deletedBudget);

        alert("Unable to delete budget. Please try again.");

        return false;

    }


    return true;

}




/*======== Budget Spending Calculations ===================*/


/* ======== Calculate Category Spending ======== */

function calculateCategorySpending(category, month) {

    const totalPaise = expenses

        .filter(expense =>

            expense.category === category &&

            expense.date.slice(0, 7) === month

        )

        .reduce((total, expense) => total + Math.round(expense.amount * 100), 0);

    return totalPaise / 100;

}


/* ======== Calculate Budget Details ======== */

function calculateBudgetDetails(budget) {

    // Calculate actual spending

    const spent = calculateCategorySpending(budget.category, budget.month);


    // Convert amounts into paise

    const budgetPaise = Math.round(budget.amount * 100);

    const spentPaise = Math.round(spent * 100);


    // Calculate remaining amount

    const remainingPaise = budgetPaise - spentPaise;


    // Calculate utilization percentage

    const percentage = budgetPaise > 0 ? (spentPaise / budgetPaise) * 100 : 0;


    // Return calculated budget details

    return {

        ...budget,

        spent: spentPaise / 100,

        remaining: remainingPaise / 100,

        percentage: percentage

    };

}



/*=================== Budget Status and Summary ==============*/


/* ======== Get Budget Status ======== */

function getBudgetStatus(percentage) {

    if (percentage > 100) {

        return {

            label: "Over budget",

            statusClass: "budget-exceeded",

            textClass: "budget-text-exceeded",

            icon: "triangle-alert"

        };

    }


    if (percentage === 100) {

        return {

            label: "Limit reached",

            statusClass: "budget-warning",

            textClass: "budget-text-warning",

            icon: "alert-circle"

        };

    }


    if (percentage >= 80) {

        return {

            label: "Approaching limit",

            statusClass: "budget-warning",

            textClass: "budget-text-warning",

            icon: "alert-circle"

        };

    }


    return {

        label: "Within budget",

        statusClass: "budget-safe",

        textClass: "budget-text-safe",

        icon: "check-circle"

    };

}



/* ======== Get Monthly Budgets ======== */

function getMonthlyBudgets(month) {

    return budgets.filter(budget =>

        budget.month === month

    );

}




/* ======== Calculate Budget Summary ======== */

function calculateBudgetSummary(month) {

    // Get budgets for the selected month

    const monthlyBudgets = getMonthlyBudgets(month);


    // Initialize summary values

    let totalBudgetPaise = 0;

    let totalSpentPaise = 0;

    let exceededCount = 0;


    // Process each budget

    monthlyBudgets.forEach(budget => {

        const details = calculateBudgetDetails(budget);


        totalBudgetPaise += Math.round(

            details.amount * 100

        );


        totalSpentPaise += Math.round(

            details.spent * 100

        );


        if (details.remaining < 0) {

            exceededCount++;

        }

    });


    // Calculate total remaining budget

    const remainingPaise =

        totalBudgetPaise - totalSpentPaise;


    // Return summary

    return {

        totalBudget: totalBudgetPaise / 100,

        totalSpent: totalSpentPaise / 100,

        remainingBudget: remainingPaise / 100,

        exceededCount: exceededCount

    };

}




/* ======== Update Budget Summary ======== */

function updateBudgetSummary() {

    // Get selected month

    const selectedMonth = budgetMonthFilter.value || getCurrentMonth();


    // Calculate summary

    const summary = calculateBudgetSummary(selectedMonth);


    // Update summary cards

    totalBudgetAmount.textContent = formatCurrency(summary.totalBudget);


    totalBudgetSpent.textContent = formatCurrency(summary.totalSpent);


    remainingBudgetAmount.textContent = formatCurrency(summary.remainingBudget);


    exceededBudgetCount.textContent = summary.exceededCount;


    // Highlight negative remaining budget

    remainingBudgetAmount.classList.toggle("budget-text-exceeded", summary.remainingBudget < 0);


    // Highlight exceeded budget count

    exceededBudgetCount.classList.toggle("budget-text-exceeded", summary.exceededCount > 0);

}





/*================== Budget card Creation =====================*/


/* ======== Create Budget Card ======== */

function createBudgetCard(budget) {

    // Calculate budget details

    const details = calculateBudgetDetails(budget);


    // Get budget status

    const status = getBudgetStatus(details.percentage);


    // Get category configuration

    const category = BUDGET_CATEGORY_CONFIG[budget.category] || BUDGET_CATEGORY_CONFIG.other;


    // Create budget card

    const card = document.createElement("div");

    card.className = "budget-card";

    card.dataset.id = budget.id;


    // Budget card structure

    card.innerHTML = `

        <div class="budget-card-header">

            <div class="budget-category-info">

                <div class="budget-category-icon">

                    <i data-lucide="${category.icon}"></i>

                </div>

                <div class="budget-category-details">

                    <h4 class="budget-category-name"></h4>

                    <p class="budget-month-label"></p>

                </div>

            </div>


            <div class="budget-actions">

                <button type="button"
                    class="edit-budget-btn"
                    aria-label="Edit budget"
                    title="Edit Budget">

                    <i data-lucide="pencil"></i>

                </button>


                <button type="button"
                    class="delete-budget-btn"
                    aria-label="Delete budget"
                    title="Delete Budget">

                    <i data-lucide="trash-2"></i>

                </button>

            </div>

        </div>


        <div class="budget-progress-section">

            <div class="budget-progress-info">

                <span class="budget-spending-amount"></span>

                <span class="budget-percentage"></span>

            </div>


            <div class="budget-progress-track">

                <div class="budget-progress-fill"></div>

            </div>

        </div>


        <div class="budget-card-footer">

            <span class="budget-remaining"></span>


            <span class="budget-status">

                <i data-lucide="${status.icon}"></i>

                <span class="budget-status-label"></span>

            </span>

        </div>

    `;


    // Set category name

    card.querySelector(".budget-category-name").textContent = category.label;


    // Set budget month

    card.querySelector(".budget-month-label").textContent = budget.month;


    // Set spending amount

    card.querySelector(".budget-spending-amount").textContent = `${formatCurrency(details.spent)} / ${formatCurrency(details.amount)}`;


    // Set utilization percentage

    const percentageElement = card.querySelector(".budget-percentage");


    percentageElement.textContent = `${details.percentage.toFixed(1)}%`;


    percentageElement.classList.add(status.textClass);


    // Set progress bar

    const progressFill = card.querySelector(".budget-progress-fill");


    progressFill.style.width = `${Math.min(100, details.percentage)}%`;


    progressFill.classList.add(status.statusClass);


    // Set remaining budget

    const remainingElement = card.querySelector(".budget-remaining");


    if (details.remaining < 0) {

        remainingElement.textContent = `${formatCurrency(Math.abs(details.remaining))} over budget`;

    } else {

        remainingElement.textContent = `${formatCurrency(details.remaining)} remaining`;

    }


    remainingElement.classList.add(status.textClass);


    // Set budget status

    card.querySelector(".budget-status").classList.add(status.statusClass);


    card.querySelector(".budget-status-label").textContent = status.label;


    // Set budget ID for action buttons

    card.querySelector(".edit-budget-btn").dataset.id = budget.id;


    card.querySelector(".delete-budget-btn").dataset.id = budget.id;


    return card;

}


/*======================== Budget Filtering and Rendering ==========================*/





/* ======== Initialize Budget Filters ======== */

function initializeBudgetFilters() {

    budgetMonthFilter.value = getCurrentMonth();

    budgetCategoryFilter.value = "all";

}


/* ======== Filter Budgets ======== */

function filterBudgets() {

    // Get selected month

    const selectedMonth = budgetMonthFilter.value || getCurrentMonth();


    // Get selected category

    const selectedCategory = budgetCategoryFilter.value;


    // Filter budgets

    return budgets.filter(budget => {

        const matchesMonth = budget.month === selectedMonth;


        const matchesCategory = selectedCategory === "all" || budget.category === selectedCategory;


        return matchesMonth && matchesCategory;

    });

}




/* ======== Render Budgets ======== */

function renderBudgets() {

    // Clear existing budget cards

    budgetList.innerHTML = "";


    // Get selected month

    const selectedMonth = budgetMonthFilter.value || getCurrentMonth();


    // Get monthly budgets

    const monthlyBudgets = getMonthlyBudgets(selectedMonth);


    // Get filtered budgets

    const filteredBudgets = filterBudgets();


    // No budgets for selected month

    if (monthlyBudgets.length === 0) {

        budgetList.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">

                    <i data-lucide="wallet"></i>

                </div>

                <h4>No budgets found</h4>

                <p>
                    Create a budget for the selected month
                    to manage your spending.
                </p>

            </div>

        `;

    }


    // No matching category

    else if (filteredBudgets.length === 0) {

        budgetList.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">

                    <i data-lucide="search-x"></i>

                </div>

                <h4>No matching budgets</h4>

                <p>
                    Try selecting a different category.
                </p>

            </div>

        `;

    }


    // Display filtered budgets

    else {

        const sortedBudgets = [...filteredBudgets].sort(

            (a, b) => a.category.localeCompare(b.category)

        );


        sortedBudgets.forEach(budget => {

            const card = createBudgetCard(budget);

            budgetList.appendChild(card);

        });

    }


    // Update summary cards

    updateBudgetSummary();


    // Initialize Lucide icons

    if (typeof lucide !== "undefined") {

        lucide.createIcons();

    }

}





/* ======================= Budget Form Submission ==============*/


/* ======== Budget Form Submission ======== */

budgetForm.addEventListener("submit", function (event) {

    // Prevent page refresh

    event.preventDefault();


    // Validate budget data

    const budgetData = validateBudgetForm();


    if (!budgetData) {

        return;

    }


    let isSaved;


    // Check whether adding or editing

    if (editingBudgetId !== null) {

        isSaved = updateBudget(

            editingBudgetId,

            budgetData

        );

    } else {

        isSaved = addBudget(budgetData);

    }


    // Stop if saving failed

    if (!isSaved) {

        return;

    }


    // Update filters

    budgetMonthFilter.value = budgetData.month;

    budgetCategoryFilter.value = "all";


    // Close modal

    hideBudgetModal();


    // Refresh budget cards

    renderBudgets();

});






/* ====================== BUdget Event Listeners ====================*/



/* ======== Budget Modal Events ======== */


// Open budget modal

addBudgetBtn.addEventListener(
    "click",
    openBudgetModal
);


// Close using X button

closeBudgetModal.addEventListener(
    "click",
    hideBudgetModal
);


// Close using Cancel button

cancelBudgetBtn.addEventListener(
    "click",
    hideBudgetModal
);


// Close when clicking outside the modal

budgetModal.addEventListener("click", function (event) {

    if (event.target === budgetModal) {

        hideBudgetModal();

    }

});


// Escape Key 

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape" && budgetModal.classList.contains("active")) {

        hideBudgetModal();

    }

});



/* ======== Budget Month Filter Event ======== */

budgetMonthFilter.addEventListener("change", function () {

    renderBudgets();

});


/* ======== Budget Category Filter Event ======== */

budgetCategoryFilter.addEventListener("change", function () {

    renderBudgets();

});



/* ======== Budget Card Events ======== */

budgetList.addEventListener("click", function (event) {

    // Identify edit button

    const editButton = event.target.closest(".edit-budget-btn");

    // Identify delete button

    const deleteButton = event.target.closest(".delete-budget-btn");


    //Handle Edit Budget

    if (editButton) {

        const id = editButton.dataset.id;

        openEditBudgetModal(id);

        return;

    }

    //Handle Dalete Budget

    if (deleteButton) {

        const id = deleteButton.dataset.id;


        const isDeleted = deleteBudget(id);


        if (isDeleted) {

            renderBudgets();

        }

    }

});






/*================================= OverView Management ===========================*/


/* ======== Overview DOM Elements ======== */


const quickAddExpense = document.getElementById("quickAddExpense");

const headerAddExpense = document.getElementById("headerAddExpense");

const overviewTotalExpenses = document.getElementById("totalExpenses");

const overviewPendingSettlement = document.getElementById("pendingsettlement");

const overviewMonthlySpending = document.getElementById("overviewMonthlySpending");


/* ======== Quick Action DOM Elements ======== */

const quickAddRoommate = document.getElementById("quickAddRoommate");

const quickSettlePayments = document.getElementById("quickSettlePayments");

const quickAddBudget = document.getElementById("quickAddBudget");


/* ======== Recent Expenses DOM Elements ======== */

const recentExpensesList = document.getElementById("recentExpensesList");

const viewAllExpensesBtn = document.getElementById("viewAllExpensesBtn");


/* ======== Overview Balance DOM Elements ======== */

const overviewBalanceList = document.getElementById("overviewBalanceList");

const viewAllBalancesBtn = document.getElementById("viewAllBalancesBtn");


/* ======== Category Spending DOM Elements ======== */

const categorySpendingList = document.getElementById("categorySpendingList");


/* ======== Overview Budget DOM Elements ======== */

const overviewBudgetContent = document.getElementById("overviewBudgetContent");

const viewAllBudgetsBtn = document.getElementById("viewAllBudgetsBtn");




/* ======== Calculate Overview Summary ======== */

function calculateOverviewSummary() {

    const currentMonth = getCurrentMonth();

    let totalExpensesPaise = 0;

    let monthlySpendingPaise = 0;


    // Calculate expense totals

    expenses.forEach(expense => {

        const amountPaise =
            Math.round(expense.amount * 100);


        // Calculate total expenses

        totalExpensesPaise += amountPaise;


        // Calculate current month expenses

        if (expense.date.slice(0, 7) === currentMonth) {

            monthlySpendingPaise += amountPaise;

        }

    });


    // Calculate pending settlements

    const settlements = calculateSettlements();


    const pendingSettlementPaise = settlements.reduce((total, settlement) => total + Math.round(settlement.amount * 100), 0);


    // Return overview summary

    return {

        totalExpenses: totalExpensesPaise / 100,

        totalRoommates: roommates.length,

        monthlySpending: monthlySpendingPaise / 100,

        pendingSettlement: pendingSettlementPaise / 100

    };

}

/* ======== Update Overview Summary ======== */

function updateOverviewSummary() {

    const summary = calculateOverviewSummary();


    // Total Expenses

    overviewTotalExpenses.textContent = formatCurrency(summary.totalExpenses);


    // Total Roommates

    totalRoommates.textContent = summary.totalRoommates;


    // Pending Settlement

    overviewPendingSettlement.textContent = formatCurrency(summary.pendingSettlement);


    // Monthly Spending

    overviewMonthlySpending.textContent = formatCurrency(summary.monthlySpending);

}



/* ======== Get Recent Expenses ======== */

function getRecentExpenses() {

    return [...expenses]

        .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || "").localeCompare(a.createdAt || "")

        ).slice(0, 5);

}



/* ======== Create Recent Expense Item ======== */

function createRecentExpenseItem(expense) {

    // Get category configuration

    const category = BUDGET_CATEGORY_CONFIG[expense.category] || BUDGET_CATEGORY_CONFIG.other;


    // Create expense item

    const item = document.createElement("div");

    item.className = "recent-expense-item";


    // Create item structure

    item.innerHTML = `

        <div class="recent-expense-icon">

            <i data-lucide="${category.icon}"></i>

        </div>


        <div class="recent-expense-info">

            <h4 class="recent-expense-title"></h4>

            <p class="recent-expense-payer"></p>

            <p class="recent-expense-date"></p>

        </div>


        <strong class="recent-expense-amount"></strong>

    `;


    // Display expense title

    item.querySelector(".recent-expense-title").textContent = expense.title;


    // Display payer name

    item.querySelector(".recent-expense-payer").textContent = `Paid by ${getRoommateName(expense.paidBy)}`;


    // Display expense date

    item.querySelector(".recent-expense-date").textContent = expense.date;

    // Display expense amount

    item.querySelector(".recent-expense-amount").textContent = formatCurrency(expense.amount);


    return item;

}


/* ======== Render Recent Expenses ======== */

function renderRecentExpenses() {

    // Clear previous content

    recentExpensesList.innerHTML = "";


    // Get latest five expenses

    const recentExpenses = getRecentExpenses();


    // Handle empty state

    if (recentExpenses.length === 0) {

        recentExpensesList.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">

                    <i data-lucide="receipt-text"></i>

                </div>

                <h4>No expenses yet</h4>

                <p>
                    Add an expense to see your recent
                    transactions here.
                </p>

            </div>

        `;

    } else {

        recentExpenses.forEach(expense => {
            const item = createRecentExpenseItem(expense);
            recentExpensesList.appendChild(item);

        });

    }


    // Initialize Lucide icons

    if (typeof lucide !== "undefined") {

        lucide.createIcons();

    }

}




/*========================= OverView Roommate Balances ====================*/


/* ======== Render Overview Balances ======== */

function renderOverviewBalances() {

    // Clear existing balance cards

    overviewBalanceList.innerHTML = "";

    // Calculate roommate balances

    const balances = calculateRoommateBalances();

    // Handle empty state

    if (balances.length === 0) {

        overviewBalanceList.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">

                    <i data-lucide="users"></i>

                </div>

                <h4>No roommates yet</h4>

                <p>
                    Add roommates to track their balances.
                </p>

            </div>

        `;

    } else {

        // Sort balances

        const sortedBalances = [...balances].sort(

            (a, b) => b.netBalance - a.netBalance

        );

        // Display balance cards

        sortedBalances.forEach(balance => {

            const card = createBalanceCard(balance);

            overviewBalanceList.appendChild(card);

        });

    }

    // Initialize Lucide icons

    if (typeof lucide !== "undefined") {

        lucide.createIcons();

    }

}



/* =============== OverView Category Spending =====================*/

/* ======== Calculate Category Wise Spending ======== */

function calculateCategoryWiseSpending() {

    const currentMonth = getCurrentMonth();

    const categoryTotals = {};

    let totalSpendingPaise = 0;


    // Calculate spending for each category

    expenses.forEach(expense => {

        // Consider only current month expenses

        if (expense.date.slice(0, 7) !== currentMonth) {

            return;

        }


        const category = expense.category;

        const amountPaise = Math.round(expense.amount * 100);


        // Initialize category amount

        if (!categoryTotals[category]) {

            categoryTotals[category] = 0;

        }

        // Add expense amount

        categoryTotals[category] += amountPaise;


        // Calculate total monthly spending

        totalSpendingPaise += amountPaise;

    });


    // Convert category totals into an array

    return Object.entries(categoryTotals)

        .map(([category, amountPaise]) => ({

            category: category,

            amount: amountPaise / 100,

            percentage: totalSpendingPaise > 0 ? (amountPaise / totalSpendingPaise) * 100 : 0

        }))

        .sort((a, b) => b.amount - a.amount);

}



/* ======== Create Category Spending Item ======== */

function createCategorySpendingItem(spending) {

    // Get category configuration

    const category = BUDGET_CATEGORY_CONFIG[spending.category] || BUDGET_CATEGORY_CONFIG.other;


    // Create category item

    const item = document.createElement("div");

    item.className = "category-spending-item";


    // Create HTML structure

    item.innerHTML = `

        <div class="category-spending-header">

            <div class="category-spending-info">

                <div class="category-spending-icon">

                    <i data-lucide="${category.icon}"></i>

                </div>

                <span class="category-spending-name"></span>

            </div>


            <div class="category-spending-values">

                <span class="category-spending-amount"></span>

                <span class="category-spending-percentage"></span>

            </div>

        </div>


        <div class="category-spending-track">

            <div class="category-spending-fill"></div>

        </div>

    `;

    // Display category name

    item.querySelector(".category-spending-name").textContent = category.label;

    // Display amount

    item.querySelector(".category-spending-amount").textContent = formatCurrency(spending.amount);

    // Display percentage

    item.querySelector(".category-spending-percentage").textContent = `${spending.percentage.toFixed(1)}%`;

    // Set progress bar width

    item.querySelector(".category-spending-fill").style.width = `${spending.percentage}%`;


    return item;

}





/* ======== Render Category Spending ======== */

function renderCategorySpending() {

    // Clear existing content

    categorySpendingList.innerHTML = "";

    // Get category-wise spending

    const categorySpending = calculateCategoryWiseSpending();

    // Handle empty state

    if (categorySpending.length === 0) {

        categorySpendingList.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">

                    <i data-lucide="chart-pie"></i>

                </div>

                <h4>No spending data</h4>

                <p>
                    Add expenses for this month to view
                    your spending by category.
                </p>

            </div>

        `;

    } else {

        categorySpending.forEach(spending => {

            const item = createCategorySpendingItem(spending);

            categorySpendingList.appendChild(item);

        });

    }


    // Initialize Lucide icons

    if (typeof lucide !== "undefined") {

        lucide.createIcons();

    }

}



/* ================ OVERVIEW MONTHLY BUDGET ======================== */



/* ======== Render Overview Budget ======== */

function renderOverviewBudget() {

    // Clear existing content

    overviewBudgetContent.innerHTML = "";

    // Get current month

    const currentMonth = getCurrentMonth();

    // Get current month budgets

    const monthlyBudgets = getMonthlyBudgets(currentMonth);

    // Handle empty state

    if (monthlyBudgets.length === 0) {

        overviewBudgetContent.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">

                    <i data-lucide="piggy-bank"></i>

                </div>

                <h4>No budgets set</h4>

                <p>
                    Create a monthly budget to track
                    your household spending.
                </p>

            </div>

        `;


        if (typeof lucide !== "undefined") {

            lucide.createIcons();

        }

        return;

    }


    // Calculate budget summary

    const summary = calculateBudgetSummary(currentMonth);


    // Calculate budget utilization percentage

    const percentage = summary.totalBudget > 0 ? (summary.totalSpent / summary.totalBudget) * 100 : 0;

    // Get budget status

    const status = getBudgetStatus(percentage);

    // Create budget overview structure

    overviewBudgetContent.innerHTML = `

        <div class="overview-budget-summary">

            <div class="overview-budget-stat">

                <p>Total Budget</p>

                <h4 class="overview-total-budget"></h4>

            </div>


            <div class="overview-budget-stat">

                <p>Total Spent</p>

                <h4 class="overview-total-spent"></h4>

            </div>

        </div>


        <div class="overview-budget-progress">

            <div class="overview-budget-progress-info">

                <span>Budget Utilization</span>

                <strong class="overview-budget-percentage">
                </strong>

            </div>


            <div class="overview-budget-track">

                <div class="budget-progress-fill"></div>

            </div>

        </div>


        <div class="overview-budget-footer">

            <span class="overview-budget-remaining"></span>


            <span class="budget-status">

                <i data-lucide="${status.icon}"></i>

                <span class="overview-budget-status"></span>

            </span>

        </div>

    `;


    // Display total budget

    overviewBudgetContent.querySelector(".overview-total-budget").textContent = formatCurrency(summary.totalBudget);

    // Display total spent

    overviewBudgetContent.querySelector(".overview-total-spent").textContent = formatCurrency(summary.totalSpent);

    // Display percentage

    const percentageElement = overviewBudgetContent.querySelector(".overview-budget-percentage");

    percentageElement.textContent = `${percentage.toFixed(1)}%`;

    percentageElement.classList.add(status.textClass);


    // Update progress bar

    const progressFill = overviewBudgetContent.querySelector(".budget-progress-fill");

    progressFill.style.width = `${Math.min(100, percentage)}%`;

    progressFill.classList.add(status.statusClass);


    // Display remaining budget

    const remainingElement = overviewBudgetContent.querySelector(".overview-budget-remaining");


    if (summary.remainingBudget < 0) {

        remainingElement.textContent = `${formatCurrency(Math.abs(summary.remainingBudget))} over budget`;

    } else {

        remainingElement.textContent = `${formatCurrency(summary.remainingBudget)} remaining`;

    }


    remainingElement.classList.add(status.textClass);

    // Display budget status

    overviewBudgetContent.querySelector(".budget-status").classList.add(status.statusClass);

    overviewBudgetContent.querySelector(".overview-budget-status").textContent = status.label;


    // Display exceeded budget warning

    if (summary.exceededCount > 0) {

        const warning = document.createElement("div");

        warning.className = "overview-budget-alert";

        warning.innerHTML = `

            <i data-lucide="triangle-alert"></i>

            <span>
                ${summary.exceededCount}
                budget categories exceeded their limits.
            </span>

        `;

        overviewBudgetContent.appendChild(warning);

    }

    // Initialize Lucide icons

    if (typeof lucide !== "undefined") {

        lucide.createIcons();

    }

}



/* =================== Main Overview Rendering ==============*/

/* ======== Render Overview Dashboard ======== */

function renderOverview() {

    updateOverviewSummary();

    renderRecentExpenses();

    renderOverviewBalances();

    renderCategorySpending();

    renderOverviewBudget();

}



/* ============== Overview Event Listeners ================*/


/* ======== Quick Add Expense ======== */

quickAddExpense.addEventListener("click", function () {

    // Navigate to Expenses section

    showSection("expenses");

    // Open Add Expense modal

    openExpenseModal();

});



/* ========   Header Action button ======*/

headerAddExpense.addEventListener("click", function () {

    showSection("expenses");

    openExpenseModal();

});



/* ======== Quick Add Roommate ======== */

quickAddRoommate.addEventListener("click", function () {

    // Navigate to Roommates section

    showSection("roommates");


    // Open Add Roommate modal

    openRoommateModal();

});



/* ======== Quick Settle Payments ======== */

quickSettlePayments.addEventListener("click", function () {

    // Navigate to Settlements section

    showSection("settlements");

});



/* ======== Quick Add Budget ======== */

quickAddBudget.addEventListener("click", function () {

    // Navigate to Budgets section

    showSection("budgets");


    // Open Add Budget modal

    openBudgetModal();

});



/* ======== View All Expenses ======== */

viewAllExpensesBtn.addEventListener("click", function () {

    showSection("expenses");

});



/* ======== View All Roommate Balances ======== */

viewAllBalancesBtn.addEventListener("click", function () {

    showSection("settlements");

});



/* ======== View All Budgets ======== */

viewAllBudgetsBtn.addEventListener("click", function () {

    showSection("budgets");


});


/* ===== Initialize Dashboard ===== */


renderRoommates();

renderExpenses();

initializeBudgetFilters();

renderBudgets();

showSection("overview");


