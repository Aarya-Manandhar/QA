import { expect } from '@playwright/test';

export async function getApiBaseUrl() {
    return process.env.API_BASE_URL || 'https://thinking-tester-contact-list.herokuapp.com';
}

/**
 * Authenticates a user and returns the access token.
 */
export async function authenticateUser(username, password, { request }) {
    const apiUrl = await getApiBaseUrl();
    const response = await request.post(`${apiUrl}/users/login`, {
        data: {
            email: username,
            password: password,
        },
        headers: { 'Content-Type': 'application/json' }
    });

    if (response.status() !== 200) {
        const body = await response.json().catch(() => ({}));
        console.error('Authentication Failed:', body);
    }
    expect(response.status()).toBe(200);

    const responseBody = await response.json();
    return responseBody.token;
}

/**
 * Registers a user. Ignores 400 if already exists.
 */
export async function registerUser(firstName, lastName, email, password, { request }) {
    const apiUrl = await getApiBaseUrl();
    const response = await request.post(apiUrl + '/users', {
        data: { firstName, lastName, email, password }
    });
    
    // 201 = Created, 400 = Already exists (usually)
    if (response.status() !== 201 && response.status() !== 400) {
        const body = await response.json().catch(() => ({}));
        console.warn(`Registration status unexpected: ${response.status()}`, body);
    }
}

/**
 * Creates a contact entity via API.
 */
export async function createEntity(userData, accessToken, module, { request }) {
    const apiUrl = await getApiBaseUrl();
    const response = await request.post(apiUrl + module, {
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'authorization': `Bearer ${accessToken}`,
        },
        data: userData,
    });

    const responseBody = await response.json();
    if (response.status() !== 201) {
        console.error('API Create Error:', responseBody);
    }
    expect(response.status()).toBe(201);
    
    return responseBody._id || responseBody.id || null;
}

/**
 * Deletes an entity via API.
 */
export async function deleteEntity(entityId, accessToken, module, { request }) {
    const apiUrl = await getApiBaseUrl();
    const response = await request.delete(apiUrl + module, {
        headers: {
            'Accept': 'application/json',
            'authorization': `Bearer ${accessToken}`,
        },
    });
    expect(response.status()).toBe(200);
}

/**
 * Validates entity existence/absence via API.
 */
export async function validateEntity(accessToken, module, status, { request }) {
    const apiUrl = await getApiBaseUrl();
    const response = await request.get(apiUrl + module, {
        headers: {
            'Accept': 'application/json',
            'authorization': `Bearer ${accessToken}`,
        },
    });
    expect(response.status()).toBe(parseInt(status));
}

/**
 * Fetches an entity and extracts its ID.
 */
export async function getEntity(accessToken, module, status, { request }) {
    const apiUrl = await getApiBaseUrl();
    const response = await request.get(apiUrl + module, {
        headers: {
            'Accept': 'application/json',
            'authorization': `Bearer ${accessToken}`,
        },
    });
    
    const responseBody = await response.json();
    expect(response.status()).toBe(parseInt(status));
    
    let id;
    if (Array.isArray(responseBody) && responseBody.length > 0) {
        id = responseBody[0]._id || responseBody[0].id;
    } else if (responseBody && !Array.isArray(responseBody)) {
        id = responseBody._id || responseBody.id;
    }
    return id || null;
}