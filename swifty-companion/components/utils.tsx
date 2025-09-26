import { API_URL, SECRET, UID } from '@/config';

type TokenData = {
    access_token: string;
    token_type: string;
    expires_in: number;
    expires_at: number;
    scope: string;
    created_at: number;
};

let token: TokenData | null = null;

const isTokenValid = (tokenToCheck: TokenData | null): boolean => {
    if (!tokenToCheck) return false;

    const currentTime = Math.floor(Date.now() / 1000);

    return currentTime < tokenToCheck.expires_at;
};

const fetchNewToken = async (): Promise<TokenData> => {
    const url = `${API_URL}/oauth/token`;

    if (!API_URL || !UID || !SECRET) {
        throw new Error('Missing API_URL, UID, or SECRET in environment variables: \n' +
            `API_URL: ${API_URL}\n` +
            `UID: ${UID}\n` +
            `SECRET: ${SECRET}`);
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
    if (!isTokenValid(token)) {
        console.log("Fetching a new token...");

        token = await fetchNewToken();

        const nowTimestamp = Math.floor(Date.now() / 1000);
        const tokElapsed = 7200 - token.expires_in;
        const tokCreatedAt = nowTimestamp - tokElapsed;
        const tokExpiry = tokCreatedAt + 7200;
        const buffer = 60;

        token.created_at = tokCreatedAt;
        token.expires_at = tokExpiry - buffer;
    }
    // DEBUG - Log token info to verify timing calculations
    // if (token) {
    //     console.log(`--- Token Info ---`);
    //     console.log(`Created At\t: ${new Date(token.created_at * 1000).toISOString()} (${token.created_at})`);
    //     console.log(`Expires At\t: ${new Date(token.expires_at * 1000).toISOString()} (${token.expires_at})`);
    //     console.log(`Current Time\t: ${new Date().toISOString()} (${Math.floor(Date.now() / 1000)})`);
    //     console.log(`Expires In\t: ${token.expires_at - Math.floor(Date.now() / 1000)} seconds`);
    //     console.log(`Is Token Valid?\t: ${isTokenValid(token)}`);
    //     console.log(`------------------`);
    // }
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