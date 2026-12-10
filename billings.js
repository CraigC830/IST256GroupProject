        var app = angular.module("billingApp", []);

        app.controller("BillingController", function($scope) {
            function emptyBilling() {
                return {
                    customerName: "",
                    email: "",
                    address: "",
                    city: "",
                    state: "",
                    zip: "",
                    paymentMethod: "",
                    cardholder: "",
                    lastFour: ""
                };
            }

            $scope.billing = emptyBilling();
            $scope.submitted = false;
            $scope.billingDocument = {};
            $scope.apiMessage = "";

            $scope.submitBilling = function() {
                var form = document.getElementById("billingForm");

                if (!form.checkValidity()) {
                    form.reportValidity();
                    return;
                }

                var b = $scope.billing;

                if (!/^[A-Za-z]{2}$/.test(b.state.trim())) {
                    alert("Enter a valid two-letter state abbreviation.");
                    return;
                }

                if (b.lastFour && !/^[0-9]{4}$/.test(b.lastFour)) {
                    alert("Enter exactly four digits or leave the field blank.");
                    return;
                }

                $scope.billingDocument = {
                    shopper: {
                        customerName: b.customerName.trim(),
                        email: b.email.trim()
                    },
                    billing: {
                        address: b.address.trim(),
                        city: b.city.trim(),
                        state: b.state.trim().toUpperCase(),
                        zip: b.zip.trim()
                    },
                    payment: {
                        paymentMethod: b.paymentMethod,
                        cardholder: b.cardholder.trim(),
                        lastFour: b.lastFour || ""
                    }
                };

                localStorage.setItem(
                    "gameZoneBilling",
                    JSON.stringify($scope.billingDocument)
                );

                $scope.submitted = true;
                sendJSON("/billing", $scope.billingDocument);
                $scope.apiMessage = "";
            };

            $scope.clearBilling = function() {
                $scope.billing = emptyBilling();
                $scope.billingDocument = {};
                $scope.submitted = false;
                $scope.apiMessage = "";
                localStorage.removeItem("gameZoneBilling");
            };
        });
    
