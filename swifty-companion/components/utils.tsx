import { API_URL, UID, SECRET } from '@/config';

type TokenData = {
    access_token: string;
    token_type: string;
    expires_in: number;
    scope: string;
    created_at: number;
};

let token: TokenData | null = null;

const isTokenValid = (tokenToCheck: TokenData): boolean => {
    if (!tokenToCheck) return false;
    const currentTime = Math.floor(Date.now() / 1000);
    const expiresIn = tokenToCheck.expires_in;
    const bufferTime = 60; // 60 seconds buffer

    // Debugging logs - proof that the token is not unnecessarily refreshed every time
    // console.log("Checking token validity...");
    // console.log("Current time:\t\t", currentTime);
    // console.log("Token created at:\t\t", tokenToCheck.created_at);
    // console.log("Token expires in:\t\t", expiresIn.toString().padStart(10, '0'));
    // console.log("Token expiration time:\t", tokenToCheck.created_at + expiresIn);
    // console.log("Is token valid?\t\t", currentTime < tokenToCheck.created_at + expiresIn - bufferTime);
    // console.log("Time left (s):\t\t", (tokenToCheck.created_at + expiresIn - bufferTime) - currentTime);

    return currentTime < tokenToCheck.created_at + expiresIn - bufferTime;
};

const fetchNewToken = async (): Promise<TokenData> => {
    const url = `${API_URL}/oauth/token`;

    if (!API_URL || !UID || !SECRET) {
        throw new Error('Missing API_URL, UID, or SECRET in environment variables');
    }

    const body = new URLSearchParams();
    body.append('grant_type', 'client_credentials');
    body.append('client_id', UID);
    body.append('client_secret', SECRET);
    
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
    });

    if (!response.ok) {
        throw new Error('Failed to fetch token');
    }
    
    const data = await response.json();
    if (!data.access_token) {
        throw new Error('No access token in response');
    }
    return data;
};

const ensureToken = async () => {
    if (!token || !isTokenValid(token)) {
        console.log("Fetching a new token...");

        token = await fetchNewToken();
    }
};

export const fetchUserData = async (login: string) => {
    await ensureToken();

    const url = `${API_URL}/v2/users/${login}`;
    
    const response = await fetch(url, {
        headers: {
            Authorization: `Bearer ${token?.access_token}`,
        },
    });

    if (!response.ok) {
        if (response.status === 404) {
            throw new Error(`User '${login}' not found`);
        }
        throw new Error('Failed to fetch user data');
    }

    return response.json();
};