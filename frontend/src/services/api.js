
import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8000/api",
    headers: {
        "Content-Type": "application/json"
    }
});

// Automatically attach JWT to every request
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("intelli_token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Handle expired authentication
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            console.error("Authentication failed. Token may be invalid or expired.");

            // Don't automatically delete the token.
            // Check your login flow before clearing it.
        }

        return Promise.reject(error);
    }
);

export default api;
