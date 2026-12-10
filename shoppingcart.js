        var cart = [];
        try {
            var saved = JSON.parse(localStorage.getItem("gameZoneCart"));
            if (Array.isArray(saved)) cart = saved;
        } catch (error) {
            cart = [];
        }

        function byId(id) { return document.getElementById(id); }

        function addCell(row, content) {
            var cell = row.insertCell();
            cell.append(content);
        }

        function displayCart() {
            byId("cartItems").textContent = "";
            byId("cartTableWrapper").hidden = cart.length === 0;
            var cartTotal = 0;

            cart.forEach(function (product, index) {
                product.total = product.price * product.quantity;
                cartTotal += product.total;
                var row = byId("cartItems").insertRow();

                addCell(row, product.productId);
                addCell(row, product.productName);
                addCell(row, "$" + product.price.toFixed(2));

                var input = document.createElement("input");
                input.type = "number";
                input.min = "1";
                input.step = "1";
                input.className = "form-control quantity";
                input.value = product.quantity;
                input.addEventListener("change", function () {
                    var quantity = Number(input.value);
                    product.quantity = Number.isInteger(quantity) && quantity > 0 ? quantity : 1;
                    displayCart();
                });
                addCell(row, input);
                addCell(row, "$" + product.total.toFixed(2));

                var remove = document.createElement("button");
                remove.type = "button";
                remove.className = "btn btn-danger btn-sm";
                remove.textContent = "Remove";
                remove.addEventListener("click", function () {
                    cart.splice(index, 1);
                    displayCart();
                });
                addCell(row, remove);
            });

            byId("cartTotal").textContent = cartTotal.toFixed(2);
            localStorage.setItem("gameZoneCart", JSON.stringify(cart));
        }

        // Add a product to the cart (used by the dropdown and by the search).
        function addToCart(productId, productName, price) {
            var existing = cart.find(function (item) {
                return item.productId === productId;
            });

            if (existing) {
                existing.quantity++;
            } else {
                cart.push({
                    productId: productId,
                    productName: productName,
                    price: Number(price),
                    quantity: 1
                });
            }
            displayCart();
        }

        byId("addButton").addEventListener("click", function () {
            var selected = byId("productSelect").selectedOptions[0];
            addToCart(selected.value, selected.dataset.name, selected.dataset.price);
        });

        byId("checkoutButton").addEventListener("click", function () {
            var output = byId("jsonOutput");

            if (cart.length === 0) {
                output.textContent = "Your shopping cart is empty.";
                return;
            }

            var order = { items: cart, total: Number(byId("cartTotal").textContent) };
            output.textContent = JSON.stringify(order, null, 2);
            sendJSON("/cart", order);
        });

        displayCart();
    
