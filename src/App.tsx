import axios from "axios";
import http from "./api/api";

export default function App() {
    async function submit() {
        try {
            const response = await http.post("orders", {
                customer_name: "John Doe",
                customer_email: "john@example.com",
                customer_phone: "08123456789",
                due_date: "2026-08-20",
                reminder_sent: 0,
                items: [
                    { product_id: 1, quantity: 2 },
                    { product_id: 2, quantity: 1 }
                ]
            });

            console.log("Order Created:", response.data);

            const snapToken = response.data.snap_token;

            if (!snapToken) {
                alert("Failed to get payment token");
                return;
            }

            window.snap.pay(snapToken, {
                onSuccess: function (result) {
                    console.log("Success:", result);
                    alert("Payment Success!");
                },
                onPending: function (result) {
                    console.log("Pending payment:", result);
                    alert("Waiting for payment!");
                },
                onError: function (result) {
                    console.error("Payment failed:", result);
                    alert("Payment failed!");
                },
                onClose: function () {
                    alert("You closed the payment popup without finishing!");
                }
            });

        } catch (error) {
            if (axios.isAxiosError(error)) {
                console.log("STATUS:", error.response?.status);
                console.log("RESPONSE:", error.response?.data);
                console.log("REQUEST:", error.config);
            } else {
                console.error(error);
            }
        }
    }

    return (
        <div>
            <button type="button" onClick={submit}>
                Submit & Pay
            </button>
        </div>
    );
}