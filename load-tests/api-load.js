import http from 'k6/http';
import { check, sleep, fail } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';

export const options = {
    stages: [
        { duration: '10s', target: 10 },
        { duration: '20s', target: 30 },
        { duration: '30s', target: 50 },
        { duration: '20s', target: 50 },
        { duration: '10s', target: 0 },
    ],

    thresholds: {
        http_req_duration: ['p(95)<500'],
        http_req_failed: ['rate<0.01'],
        checks: ['rate>0.99'],
    },
};

export function setup() {
    const email = `loadtest-${Date.now()}@fintrack.com`;
    const password = 'FinTrackLoadTest123!';

    const registration = http.post(
        `${BASE_URL}/api/auth/register`,
        JSON.stringify({ email, password }),
        {
            headers: {
                'Content-Type': 'application/json',
            },
        }
    );

    if (registration.status !== 201) {
        fail(`Registration failed: ${registration.status}`);
    }

    const login = http.post(
        `${BASE_URL}/api/auth/login`,
        {
            username: email,
            password: password,
        }
    );

    if (login.status !== 200) {
        fail(`Login failed: ${login.status}`);
    }

    return {
        token: login.json('access_token'),
    };
}

export default function (data) {
    const params = {
        headers: {
            Authorization: `Bearer ${data.token}`,
        },
    };

    const responses = http.batch([
        ['GET', `${BASE_URL}/api/auth/me`, null, params],
        ['GET', `${BASE_URL}/api/categories`, null, params],
        ['GET', `${BASE_URL}/api/transactions`, null, params],
        ['GET', `${BASE_URL}/api/analytics/dashboard?month=12&year=2026`, null, params],
        ['GET', `${BASE_URL}/api/budgets?month=12&year=2026`, null, params],
    ]);

    responses.forEach((response) => {
        check(response, {
            'status is 200': (r) => r.status === 200,
        });
    });

    sleep(1);
}