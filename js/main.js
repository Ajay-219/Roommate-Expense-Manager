const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

//Open and Close mobile navigation :

menuToggle.addEventListener("click", () => {

    const isOpen = navLinks.classList.toggle("active");

    menuToggle.textContent = isOpen ? "✕" : "☰";

    menuToggle.setAttribute("aria-expanded", isOpen);
});



//Close navigation When a link is Clicked :

const links = navLinks.querySelectorAll("a");

links.forEach((link) => {

    link.addEventListener("click", () => {

        navLinks.classList.remove("active");

        menuToggle.textContent = "☰";

        menuToggle.setAttribute("aria-expanded", "false");
    });

});






// Interactive Expense Splitter //

const demoAmount = document.getElementById("demoAmount");

const demoPeople = document.getElementById("demoPeople");

const calculateSplit = document.getElementById("calculateSplit");

const splitResult = document.getElementById("splitResult");

const splitDescription = document.getElementById("splitDescription");

const demoBreakdown = document.getElementById("demoBreakdown");

const demoError = document.getElementById("demoError");





// Format amount into Indian currency

function formatCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}



//Display Validate errors

function showDemoError(message) {
    demoError.textContent = message;

    splitResult.textContent = "—";

    splitDescription.textContent = "Enter valid details to calculate the split.";
}



//Calculate Expense Split

function calculateExpenseSplit() {

    const amount = Number(demoAmount.value);
    const people = Number(demoPeople.value);


    //Clear previous errors and results

    demoError.textContent = "";
    demoBreakdown.innerHTML = "";


    //validate expense amount

    if (!Number.isFinite(amount) || amount <= 0 || amount > 10000000 || Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001) {
        showDemoError("Please Enter a valid expense amount :");
        return;
    }

    //validate number of roomates

    if (!Number.isInteger(people) || people < 2 || people > 50) {
        showDemoError("Enter a whole number between 2 and 50.");
        return;
    }


    //conver ruppee into paise

    const totalPaise = Math.round(amount * 100);

    //Calculate individual base share

    const baseShare = Math.floor(totalPaise / people);

    //calculate remaining paise

    const remainder = totalPaise % people;

    //Display the calculated result

    if (remainder == 0) {

        splitResult.textContent = formatCurrency(baseShare / 100);
    } else {

        splitResult.textContent = `${formatCurrency(baseShare/100)}-${formatCurrency((baseShare+1)/100)}`;
    }
    splitDescription.textContent = `Split between ${people} roomates`;



    //Generate Individual roomate shares

    for (let i = 0; i < people; i++) {

        const share = baseShare + (i < remainder ? 1 : 0);

        const person = document.createElement("div");

        person.className = "demo-person";

        person.innerHTML = `
        <span>Roomates ${i+1}</span>
        <strong>${formatCurrency(share/100)}</strong>
        `;
        demoBreakdown.appendChild(person)
    }

}



//Whenever the user clicks the Calculate button, the calculateExpenseSplit() function will execute.//

calculateSplit.addEventListener("click",
    calculateExpenseSplit
);