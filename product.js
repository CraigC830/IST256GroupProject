        $(function() {
            function getProducts() {
                try {
                    var saved = JSON.parse(
                        localStorage.getItem("gameZoneProducts") || "[]"
                    );
                    return Array.isArray(saved) ? saved : [];
                } catch (error) {
                    return [];
                }
            }

            function saveProducts(products) {
                localStorage.setItem("gameZoneProducts", JSON.stringify(products));
            }

            function showStatus(message, success) {
                $("#productStatus")
                    .text(message)
                    .css("color", success ? "#86efac" : "#fca5a5");
            }

            function findProduct(id, products) {
                return products.find(function(item) {
                    return String(item.productId).toLowerCase() === id.toLowerCase();
                });
            }

            function displayProducts() {
                var products = getProducts();
                var container = $("#savedProducts").empty();

                if (products.length === 0) {
                    container.text("No products saved yet.");
                    return;
                }

                var table = $("<table>").addClass("table table-dark table-striped");
                var header = $("<tr>");

                ["ID", "Description", "Category", "Price", "Action"].forEach(function(heading) {
                    $("<th>").text(heading).appendTo(header);
                });

                $("<thead>").append(header).appendTo(table);
                var body = $("<tbody>");

                products.forEach(function(product) {
                    var row = $("<tr>");

                    $("<td>").text(product.productId).appendTo(row);
                    $("<td>").text(product.productDescription).appendTo(row);
                    $("<td>").text(product.productCategory).appendTo(row);
                    $("<td>").text("$" + Number(product.productPrice).toFixed(2)).appendTo(row);

                    var editButton = $("<button>")
                        .attr("type", "button")
                        .addClass("btn btn-primary btn-sm")
                        .text("Edit")
                        .on("click", function() {
                            loadProduct(product.productId);
                        });

                    $("<td>").append(editButton).appendTo(row);
                    body.append(row);
                });

                table.append(body);
                container.append(table);
            }

            function loadProduct(id) {
                var product = findProduct(id, getProducts());

                if (!product) {
                    showStatus("Product not found.", false);
                    return;
                }

                $("#productId").val(product.productId);
                $("#productDescription").val(product.productDescription);
                $("#productCategory").val(product.productCategory);
                $("#productUnit").val(
                    product.productUnit || product.productUnitOfMeasure || "Each"
                );
                $("#productPrice").val(
                    Number(String(product.productPrice).replace("$", ""))
                );
                $("#productWeight").val(product.productWeight ?? "");

                $("#jsonOutput").text(JSON.stringify(product, null, 2));
                showStatus("Product loaded. Edit the fields and submit to update.", true);
            }

            $("#productForm").on("submit", function(event) {
                event.preventDefault();

                if (!this.checkValidity()) {
                    this.reportValidity();
                    return;
                }

                var id = $("#productId").val().trim();
                var description = $("#productDescription").val().trim();
                var category = $("#productCategory").val();
                var unit = $("#productUnit").val();
                var priceText = $("#productPrice").val();
                var price = Number(priceText);
                var weightText = $("#productWeight").val();

                if (!id || !description || !category || !unit ||
                    priceText.trim() === "" || !Number.isFinite(price) ||
                    price <= 0 || price > 999999999) {
                    showStatus("Please enter valid values in all required fields.", false);
                    return;
                }

                var weight = null;

                if (weightText.trim() !== "") {
                    weight = Number(weightText);

                    if (!Number.isFinite(weight) || weight < 0 || weight > 999999999) {
                        showStatus("Enter a valid non-negative product weight.", false);
                        return;
                    }
                }

                var product = {
                    productId: id,
                    productDescription: description,
                    productCategory: category,
                    productUnit: unit,
                    productUnitOfMeasure: unit,
                    productPrice: Number(price.toFixed(2)),
                    productWeight: weight
                };

                var products = getProducts();
                var existingIndex = products.findIndex(function(item) {
                    return String(item.productId).toLowerCase() === id.toLowerCase();
                });

                if (existingIndex >= 0) {
                    products[existingIndex] = product;
                    showStatus("Product updated successfully.", true);
                } else {
                    products.push(product);
                    showStatus("Product created successfully.", true);
                }

                saveProducts(products);
                sendJSON("/product", product);
                $("#jsonOutput").text(JSON.stringify(product, null, 2));
                displayProducts();
            });

            $("#searchProduct").on("click", function() {
                var id = $("#productId").val().trim();

                if (!id) {
                    showStatus("Enter a product ID to search.", false);
                    $("#productId").trigger("focus");
                    return;
                }

                loadProduct(id);
            });

            $("#clearForm").on("click", function() {
                $("#productForm")[0].reset();
                $("#jsonOutput").text("No product submitted yet.");
                $("#productStatus").text("");
            });

            displayProducts();
        });
    
