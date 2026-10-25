import axios from "axios";

const http = axios.create({
    baseURL : "https://katalog-dapur-neka-zzs1.vercel.app/apis",
    headers : {
        Accept : "application/json"
    }
})

http.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem("token")

        if(token){
            config.headers.Authorization = `Bearer ${token}`
        }

        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

export default http