import http from "./api/api"

export default function App() {
    async function submit(){
        try{
            const response = await http.post("orders",  {
            "customer_name": "John Doe",
            "customer_email": "john@example.com",
            "customer_phone": "08123456789",
            "due_date": "2026-08-20",
            "reminder_sent": 0,
            "items": [
                {
                    "product_id": 1,
                    "quantity": 2,
                },
                {
                    "product_id": 2,
                    "quantity": 1,
                }
            ]
            })
            console.log(response.data)
        }catch(error){
            console.error(error)
        }
    }

    return (
    <div>
        <button type="button" onClick={submit}>
            Submit
        </button>
    </div>
  )
}
