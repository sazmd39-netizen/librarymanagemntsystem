let books = JSON.parse(localStorage.getItem("libraryBooks")) || [];

function saveData() {
    localStorage.setItem("libraryBooks", JSON.stringify(books));
}

function addBook() {
    let title = document.getElementById("title").value.trim();
    let author = document.getElementById("author").value.trim();
    let quantity = Number(document.getElementById("quantity").value);

    if (!title || !author || !Number.isInteger(quantity) || quantity < 1) {
        alert("Enter valid book details!");
        return;
    }

    books.push({
        id: Date.now(),
        title,
        author,
        quantity,
        issued: 0
    });

    saveData();
    displayBooks();

    document.getElementById("title").value = "";
    document.getElementById("author").value = "";
    document.getElementById("quantity").value = "";
}

function displayBooks() {
    let list = document.getElementById("bookList");
    let search = document.getElementById("search").value.toLowerCase();

    list.innerHTML = "";

    books.forEach((book, index) => {
        if (
            book.title.toLowerCase().includes(search) ||
            book.author.toLowerCase().includes(search)
        ) {
            list.innerHTML += `
            <tr>
                <td>${escapeHTML(book.title)}</td>
                <td>${escapeHTML(book.author)}</td>
                <td>${book.quantity - book.issued}</td>
                <td>
                    <button onclick="issueBook(${index})">Issue</button>
                    <button class="return" onclick="returnBook(${index})">Return</button>
                    <button class="delete" onclick="deleteBook(${index})">Delete</button>
                </td>
            </tr>`;
        }
    });

    updateDashboard();
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, c => ({
        "&":"&amp;", "<":"&lt;", ">":"&gt;",
        '"':"&quot;", "'":"&#39;"
    })[c]);
}

function issueBook(index) {
    if (books[index].quantity - books[index].issued <= 0) {
        alert("No copies available!");
        return;
    }

    books[index].issued++;
    saveData();
    displayBooks();
    alert("Book issued!");
}

function returnBook(index) {
    if (books[index].issued <= 0) {
        alert("No issued copies to return!");
        return;
    }

    books[index].issued--;
    saveData();
    displayBooks();
    alert("Book returned!");
}

function deleteBook(index) {
    if (books[index].issued > 0) {
        alert("Return issued copies before deleting!");
        return;
    }

    if (confirm("Delete this book?")) {
        books.splice(index, 1);
        saveData();
        displayBooks();
    }
}

function updateDashboard() {
    let total = books.reduce((sum, b) => sum + b.quantity, 0);
    let issued = books.reduce((sum, b) => sum + b.issued, 0);

    document.getElementById("totalBooks").innerText = total;
    document.getElementById("availableBooks").innerText = total - issued;
    document.getElementById("issuedBooks").innerText = issued;
}

displayBooks();
let issueRecords = JSON.parse(
    localStorage.getItem("issueRecords")
) || [];

function saveRecords() {
    localStorage.setItem(
        "issueRecords",
        JSON.stringify(issueRecords)
    );
}

function issueBook(index) {

    if (books[index].quantity - books[index].issued <= 0) {
        alert("Book not available!");
        return;
    }

    let student = prompt("Enter Student Name:");
    if (!student || !student.trim()) return;

    let roll = prompt("Enter Student Roll Number:");
    if (!roll || !roll.trim()) return;

    let today = new Date().toISOString().split("T")[0];

    let returnDate = prompt(
        "Enter Expected Return Date (YYYY-MM-DD):"
    );

    if (!returnDate || !/^\d{4}-\d{2}-\d{2}$/.test(returnDate)) {
        alert("Enter a valid return date!");
        return;
    }

    if (returnDate < today) {
        alert("Return date cannot be before issue date!");
        return;
    }

    books[index].issued++;

    issueRecords.push({
        student: student.trim(),
        roll: roll.trim(),
        book: books[index].title,
        issueDate: today,
        returnDate: returnDate,
        status: "Issued"
    });

    saveData();
    saveRecords();
    displayBooks();
    displayRecords();

    alert("Book issued and student record saved!");
}

function displayRecords() {

    let table = document.getElementById("issueRecords");

    table.innerHTML = "";

    issueRecords.forEach((record, index) => {

        table.innerHTML += `
        <tr>
            <td>${escapeHTML(record.student)}</td>
            <td>${escapeHTML(record.roll)}</td>
            <td>${escapeHTML(record.book)}</td>
            <td>${escapeHTML(record.issueDate)}</td>
            <td>${escapeHTML(record.returnDate)}</td>
            <td>
                ${record.status === "Issued"
                    ? `<button class="return" onclick="returnStudentBook(${index})">Mark Returned</button>`
                    : "Returned"}
            </td>
        </tr>`;
    });
}

function returnStudentBook(index) {

    let record = issueRecords[index];

    if (record.status === "Returned") return;

    let book = books.find(b => b.title === record.book);

    if (book && book.issued > 0) {
        book.issued--;
    }

    record.status = "Returned";

    saveData();
    saveRecords();

    displayBooks();
    displayRecords();

    alert("Book returned successfully!");
}

displayRecords();