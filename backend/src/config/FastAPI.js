import axios from "axios";

const fastApi = axios.create({
    baseURL: "http://localhost:5500",
    timeout: 30000,
});

export default fastApi;