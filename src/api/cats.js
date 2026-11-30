import inst from './api.config.ts';

// The Cat API — works without a key for random images (breeds need a key).
// Docs: https://developers.thecatapi.com/
const apiGetCats = ({ limit = 12, type = 'photos' } = {}) => {
    return inst.request({
        method: 'get',
        url: 'https://api.thecatapi.com/v1/images/search',
        params: {
            limit,
            mime_types: type === 'gifs' ? 'gif' : 'jpg,png',
        },
    })
}

export default apiGetCats;
