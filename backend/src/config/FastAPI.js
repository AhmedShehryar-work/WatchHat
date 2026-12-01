import axios from "axios";
import dotenv from "dotenv";

// This module can be imported before the app calls dotenv.config(), so load it
// here as well to make AI_SERVICE_URL available.
dotenv.config();

const fastApi = axios.create({
    baseURL: process.env.AI_SERVICE_URL || "http://localhost:5500",
    timeout: 30000,
});

export default fastApi;
