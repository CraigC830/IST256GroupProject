// jQuery search of the product collection (Product Management products + storefront items).
if (window.jQuery) {
$(function () {
    var storefront = [
        { productId: "G001", productDescription: "Adventure Game", productPrice: 59.99 },
        { productId: "G002", productDescription: "Action Game", productPrice: 49.99 },
        { productId: "G003", productDescription: "Racing Game", productPrice: 39.99 },
        { productId: "A001", productDescription: "Gaming Controller", productPrice: 39.99 },
        { productId: "A002", productDescription: "Gaming Headset", productPrice: 59.99 },
        { productId: "A003", productDescription: "Gaming Keyboard", productPrice: 69.99 }
    ];

    function catalog() {
        var saved = [];
        try {
            saved = JSON.parse(localStorage.getItem("gameZoneProducts")) || [];
        } catch (error) {
            saved = [];
        }
        var list = Array.isArray(saved) ? saved.slice() : [];
        storefront.forEach(function (item) {
            var duplicate = list.some(function (p) {
                return String(p.productId).toLowerCase() === item.productId.toLowerCase();
            });
            if (!duplicate) list.push(item);
        });
        return list;
    }

    function search() {
        var text = $("#productSearch").val().trim().toLowerCase();
        var results = $("#searchResults").empty();

        if (!text) {
            results.text("Enter a product name or ID to search.");
            return;
        }

        var matches = catalog().filter(function (p) {
            return String(p.productDescription).toLowerCase().includes(text) ||
                   String(p.productId).toLowerCase().includes(text);
        });

        if (matches.length === 0) {
            results.text("No matching products found.");
            return;
        }

        matches.forEach(function (p) {
            var price = Number(p.productPrice) || 0;
            var row = $("<div>").addClass("d-flex justify-content-between align-items-center border-bottom py-2");
            $("<span>").text(p.productDescription + " (" + p.productId + ") - $" + price.toFixed(2)).appendTo(row);
            $("<button>").attr("type", "button").addClass("btn btn-primary btn-sm").text("Add to Cart")
                .on("click", function () {
                    addToCart(String(p.productId), p.productDescription, price);
                }).appendTo(row);
            results.append(row);
        });
    }

    $("#searchButton").on("click", search);
    $("#productSearch").on("keydown", function (event) {
        if (event.key === "Enter") {
            event.preventDefault();
            search();
        }
    });
});
}
