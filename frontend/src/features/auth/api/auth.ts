import { api } from "@/lib/axios";
import { AuthResponse, LoginCredentials, RegisterCredentials, User } from "../types";

export const authApi = {
    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        // OAuth2PasswordRequestForm expects form-data
        const formData = new FormData();
        formData.append("username", credentials.username);
        formData.append("password", credentials.password);

        const { data } = await api.post<AuthResponse>("/auth/login/access-token", formData, {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        });
        return data;
    },

    register: async (credentials: RegisterCredentials): Promise<User> => {
        const { data } = await api.post<User>("/auth/register", credentials);
        return data;
    },

    getMe: async (): Promise<User> => {
        // We need to implement this endpoint in backend!
        // For now, assuming we will have it.
        const { data } = await api.get<User>("/users/me");
        return data;
    },
};
