import axios from 'axios';

const RAWG_API_KEY = 'YOUR_RAWG_API_KEY';
const BASE_URL = 'https://api.rawg.io/api';

class GameService {
  static async getPopularGames() {
    try {
      const response = await axios.get(`${BASE_URL}/games`, {
        params: {
          key: RAWG_API_KEY,
          ordering: '-rating',
          page_size: 10
        }
      });
      return response.data.results;
    } catch (error) {
      console.error('Error fetching popular games:', error);
      return [];
    }
  }

  static async searchGames(query) {
    try {
      const response = await axios.get(`${BASE_URL}/games`, {
        params: {
          key: RAWG_API_KEY,
          search: query,
          page_size: 20
        }
      });
      return response.data.results;
    } catch (error) {
      console.error('Error searching games:', error);
      return [];
    }
  }

  static async getGameDetails(id) {
    try {
      const response = await axios.get(`${BASE_URL}/games/${id}`, {
        params: {
          key: RAWG_API_KEY
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching game details:', error);
      return null;
    }
  }
}