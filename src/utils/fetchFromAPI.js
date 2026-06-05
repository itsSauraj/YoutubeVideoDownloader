import axios from 'axios';

const BASE_URL = 'https://ytstream-download-youtube-videos.p.rapidapi.com';

const headers = {
    'X-RapidAPI-Key': process.env.REACT_APP_RAPID_API_KEY,
    'X-RapidAPI-Host': 'ytstream-download-youtube-videos.p.rapidapi.com',
};

// Returns full response: { status, id, title, formats, thumbnails, ... }
export const fetchFromAPI = async (videoId) => {
    const { data } = await axios.get(`${BASE_URL}/dl`, {
        params: { id: videoId },
        headers,
    });
    return data;
};
