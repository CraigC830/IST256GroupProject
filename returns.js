        function readStorage(key) {
            try {
                return JSON.parse(localStorage.getItem(key));
            } catch (error) {
                return null;
            }
        }

        var storefrontProducts = [
            { productId: "G001", productDescription: "Adventure Game", productPrice: 59.99 },
            { productId: "G002", productDescription: "Action Game", productPrice: 49.99 },
            { productId: "G003", productDescription: "Racing Game", productPrice: 39.99 },
            { productId: "A001", productDescription: "Gaming Controller", productPrice: 39.99 },
            { productId: "A002", productDescription: "Gaming Headset", productPrice: 59.99 },
            { productId: "A003", productDescription: "Gaming Keyboard", productPrice: 69.99 }
        ];

        // Products saved in Product Management.
        function getProducts() {
            var products = readStorage("gameZoneProducts");
            return Array.isArray(products) ? products : [];
        }

        // Saved products plus the storefront items, used by the search.
        function getSearchableProducts() {
            var list = getProducts().slice();
            storefrontProducts.forEach(function (item) {
                var duplicate = list.some(function (p) {
                    return String(p.productId).toLowerCase() === item.productId.toLowerCase();
                });
                if (!duplicate) list.push(item);
            });
            return list;
        }

        function getProductId(product) {
            return String(product.productId || product.id || "");
        }

        function getProductName(product) {
            return product.productDescription ||
                   product.productName ||
                   product.name ||
                   "GameZone Product";
        }

        function getProductPrice(product) {
            var raw = product.productPrice !== undefined
                ? product.productPrice
                : (product.price !== undefined ? product.price : 0);

            var price = Number(String(raw).replace("$", ""));
            return Number.isFinite(price) && price >= 0 ? price : 0;
        }

        $(function() {
            var returnItems = readStorage("gameZoneReturns");
            if (!Array.isArray(returnItems)) returnItems = [];

            function saveReturns() {
                localStorage.setItem("gameZoneReturns", JSON.stringify(returnItems));
            }

            function displayReturns() {
                $("#returnItems").empty();

                var total = 0;

                if (returnItems.length === 0) {
                    $("#returnMessage").text("No products selected for return.");
                } else {
                    $("#returnMessage").text(
                        returnItems.length + " product type(s) selected."
                    );
                }

                returnItems.forEach(function(item, index) {
                    var price = Number(item.price) || 0;
                    var quantity = Number(item.quantity) || 1;
                    var subtotal = price * quantity;
                    total += subtotal;

                    var row = $("<tr>");
                    $("<td>").text(item.productId).appendTo(row);
                    $("<td>").text(item.productName).appendTo(row);
                    $("<td>").text("$" + price.toFixed(2)).appendTo(row);

                    var quantityInput = $("<input>")
                        .attr({ type: "number", min: "1", step: "1" })
                        .addClass("form-control quantity-input")
                        .val(quantity);

                    quantityInput.on("change", function() {
                        var newQuantity = Number($(this).val());

                        if (!Number.isInteger(newQuantity) || newQuantity < 1) {
                            newQuantity = 1;
                        }

                        item.quantity = newQuantity;
                        saveReturns();
                        displayReturns();
                    });

                    $("<td>").append(quantityInput).appendTo(row);
                    $("<td>").text("$" + subtotal.toFixed(2)).appendTo(row);

                    var removeButton = $("<button>")
                        .attr("type", "button")
                        .addClass("btn btn-danger btn-sm")
                        .text("Remove")
                        .on("click", function() {
                            returnItems.splice(index, 1);
                            saveReturns();
                            displayReturns();
                        });

                    $("<td>").append(removeButton).appendTo(row);
                    $("#returnItems").append(row);
                });

                $("#returnTotal").text("Return Total: $" + total.toFixed(2));
            }

            // Search the product collection using jQuery.
            function searchProducts() {
                var searchText = $("#productSearch").val().trim().toLowerCase();
                var products = getSearchableProducts();
                var resultsContainer = $("#searchResults").empty();

                if (!searchText) {
                    resultsContainer.text("Enter a product name or ID to search.");
                    return;
                }

                if (products.length === 0) {
                    resultsContainer.text(
                        "No saved products found. Add products in Product Management first."
                    );
                    return;
                }

                var results = products.filter(function(product) {
                    return getProductName(product).toLowerCase().includes(searchText) ||
                           getProductId(product).toLowerCase().includes(searchText);
                });

                if (results.length === 0) {
                    resultsContainer.text("No matching products found.");
                    return;
                }

                results.forEach(function(product) {
                    var id = getProductId(product);
                    var name = getProductName(product);
                    var price = getProductPrice(product);

                    var card = $("<div>").addClass("border rounded p-3 mb-2");
                    $("<strong>").text(name).appendTo(card);

                    $("<p>").text(
                        "Product ID: " + id + " | Price: $" + price.toFixed(2)
                    ).appendTo(card);

                    var addButton = $("<button>")
                        .attr("type", "button")
                        .addClass("btn btn-primary btn-sm")
                        .text("Add to Return")
                        .on("click", function() {
                            if (!id) {
                                alert("This product does not have a product ID.");
                                return;
                            }

                            var existing = returnItems.find(function(item) {
                                return String(item.productId) === id;
                            });

                            if (existing) {
                                existing.quantity++;
                            } else {
                                returnItems.push({
                                    productId: id,
                                    productName: name,
                                    price: price,
                                    quantity: 1
                                });
                            }

                            saveReturns();
                            displayReturns();
                        });

                    card.append(addButton);
                    resultsContainer.append(card);
                });
            }

            $("#searchButton").on("click", searchProducts);

            $("#productSearch").on("keydown", function(event) {
                if (event.key === "Enter") {
                    event.preventDefault();
                    searchProducts();
                }
            });

            $("#returnForm").on("submit", function(event) {
                event.preventDefault();

                if (!this.checkValidity()) {
                    this.reportValidity();
                    return;
                }

                if (returnItems.length === 0) {
                    alert("Please add at least one product to return.");
                    return;
                }

                var email = $("#customerEmail").val().trim();
                var reason = $("#returnReason").val();
                var comments = $("#returnComments").val().trim();

                var returnTotal = returnItems.reduce(function(total, item) {
                    return total + Number(item.price) * Number(item.quantity);
                }, 0);

                var returnDocument = {
                    shopper: readStorage("gameZoneShopper"),
                    products: getProducts(),
                    shoppingCart: readStorage("gameZoneCart") || [],
                    shipping: readStorage("gameZoneShipping"),
                    billing: readStorage("gameZoneBilling"),
                    returns: {
                        customerEmail: email,
                        reason: reason,
                        comments: comments,
                        products: returnItems,
                        returnTotal: Number(returnTotal.toFixed(2)),
                        requestDate: new Date().toISOString()
                    }
                };

                $("#returnJSON").text(JSON.stringify(returnDocument, null, 2));
                sendJSON("/returns", returnDocument);

                localStorage.setItem(
                    "gameZoneReturnDocument",
                    JSON.stringify(returnDocument)
                );

                $("#apiMessage").text("");
            });

            $("#clearReturns").on("click", function() {
                returnItems = [];
                saveReturns();
                displayReturns();

                $("#returnForm")[0].reset();
                $("#returnJSON").text(
                    "Your return JSON will appear here after submission."
                );
                $("#apiMessage").text("");

                localStorage.removeItem("gameZoneReturnDocument");
            });

            displayReturns();
        });
    
