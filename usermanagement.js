        document.getElementById("signupForm").addEventListener("submit", function (event) {
            event.preventDefault();

            const username = document.getElementById("username").value.trim();
            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;
            const confirmPassword = document.getElementById("confirmPassword").value;
            const status = document.getElementById("signupStatus");

            if (!username || !email) {
                status.textContent = "Please complete all required fields.";
                status.style.color = "#fca5a5";
                return;
            }

            if (password.length < 8) {
                status.textContent = "Your password must contain at least 8 characters.";
                status.style.color = "#fca5a5";
                return;
            }

            if (password !== confirmPassword) {
                status.textContent = "Passwords do not match.";
                status.style.color = "#fca5a5";
                return;
            }

            // Never include passwords in the displayed JSON.
            const submittedData = {
                username: username,
                email: email
            };

            document.getElementById("signupJson").textContent =
                JSON.stringify(submittedData, null, 2);
            sendJSON("/shopper", submittedData);

            status.textContent =
                "Form validated.";
            status.style.color = "#86efac";
        });
    
