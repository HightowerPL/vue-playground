import inst from './api.config.ts';

// DummyJSON — free, no key, CORS enabled. Docs: https://dummyjson.com/docs/users
const BASE_URL = 'https://dummyjson.com/users';

export interface ApiUser {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    age: number;
    gender: string;
    image: string;
    company: { name: string; title: string; department: string };
    address: { city: string; country: string };
}

export interface ApiUsersResponse {
    users: ApiUser[];
    total: number;
    skip: number;
    limit: number;
}

// `limit=0` returns the whole collection (~200 rows), which is enough to
// exercise the table's virtual scrolling.
export const apiGetUsers = (limit = 0) => {
    return inst.request<ApiUsersResponse>({
        method: 'get',
        url: BASE_URL,
        params: {
            limit,
            select: 'firstName,lastName,email,age,gender,image,company,address',
        },
    });
};
