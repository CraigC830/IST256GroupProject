// Send a JSON document to the NodeJS server using AJAX.
var SERVER = "http://130.203.136.203:3007";

function sendJSON(path, data) {
    var status = document.getElementById("dbStatus");
    if (!status) {
        status = document.createElement("p");
        status.id = "dbStatus";
        status.className = "alert alert-info mt-3";
        status.setAttribute("role", "status");
        (document.querySelector("main") || document.body).appendChild(status);
    }
    status.textContent = "Saving...";

    function ok() { status.textContent = "Saved to the database."; }
    function fail(message) { status.textContent = "Not saved: " + message; }

    if (window.jQuery) {
        // jQuery AJAX
        $.ajax({
            url: SERVER + path,
            method: "POST",
            contentType: "application/json",
            data: JSON.stringify(data)
        }).done(ok).fail(function (xhr) {
            fail(xhr.status ? "Server returned " + xhr.status : "could not reach the server");
        });
        return;
    }

    fetch(SERVER + path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    }).then(function (response) {
        if (!response.ok) throw new Error("Server returned " + response.status);
        ok();
    }).catch(function (error) {
        fail(error.message);
    });
}
