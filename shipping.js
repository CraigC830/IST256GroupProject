        // Create the AngularJS application.
        var app = angular.module("gameZoneApp", []);

        // Create the Shipping Controller.
        app.controller("ShippingController", function($scope) {

            // Shipping form data.
            $scope.shipping = {
                destination: "",
                city: "",
                state: "",
                zip: "",
                carrier: "",
                method: ""
            };

            $scope.submitted = false;
            $scope.shippingDocument = {};

            // Validate the form and generate the JSON document.
            $scope.submitShipping = function(event) {

                event.preventDefault();

                var form = document.getElementById("shippingForm");

                // Check required fields and ZIP format.
                if (!form.checkValidity()) {
                    form.reportValidity();
                    return;
                }

                // Prevent inputs containing only spaces.
                var fields = [
                    $scope.shipping.destination,
                    $scope.shipping.city,
                    $scope.shipping.state,
                    $scope.shipping.zip,
                    $scope.shipping.carrier,
                    $scope.shipping.method
                ];

                var hasEmptyField = fields.some(function(value) {
                    return !value || !value.trim();
                });

                if (hasEmptyField) {
                    alert("Please complete all required fields.");
                    return;
                }

                // Validate the two-letter state abbreviation.
                if (!/^[A-Za-z]{2}$/.test(
                    $scope.shipping.state.trim()
                )) {
                    alert("Please enter a valid two-letter state abbreviation.");
                    return;
                }

                // Create the shipping JSON document.
                $scope.shippingDocument = {
                    shippingDestination: {
                        address: $scope.shipping.destination.trim(),
                        city: $scope.shipping.city.trim(),
                        state: $scope.shipping.state.trim().toUpperCase(),
                        zip: $scope.shipping.zip.trim()
                    },
                    shippingCarrier: $scope.shipping.carrier,
                    shippingMethod: $scope.shipping.method
                };

                // Save shipping details for the Shopping Cart page.
                localStorage.setItem(
                    "gameZoneShipping",
                    JSON.stringify($scope.shippingDocument)
                );

                // Display the JSON document.
                $scope.submitted = true;
                sendJSON("/shipping", $scope.shippingDocument);

                console.log(
                    JSON.stringify($scope.shippingDocument, null, 2)
                );
            };

            // Clear the form and saved shipping information.
            $scope.clearForm = function() {

                $scope.shipping = {
                    destination: "",
                    city: "",
                    state: "",
                    zip: "",
                    carrier: "",
                    method: ""
                };

                $scope.shippingDocument = {};
                $scope.submitted = false;

                localStorage.removeItem("gameZoneShipping");
            };

        });
    
