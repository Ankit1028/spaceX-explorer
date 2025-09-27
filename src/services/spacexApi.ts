import { Launch, Launchpad } from "../types/spacex";

const BASE_URL = "https://api.spacexdata.com";
const LAUNCHES_URL = `${BASE_URL}/v5/launches`;
const LAUNCHPADS_URL = `${BASE_URL}/v4/launchpads`;

export class SpacexApiService {
  static async getLaunches(page = 1, limit = 20): Promise<Launch[]> {
    try {
      const response = await fetch(
        `${LAUNCHES_URL}?page=${page}&limit=${limit}&sort=date_utc&order=desc`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error("Error fetching launches:", error);
      throw error;
    }
  }

  static async getLaunchpad(id: string): Promise<Launchpad> {
    try {
      const response = await fetch(`${LAUNCHPADS_URL}/${id}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error("Error fetching launchpad:", error);
      throw error;
    }
  }

  static async searchLaunches(query: string): Promise<Launch[]> {
    try {
      const response = await fetch(
        `${LAUNCHES_URL}?name=${encodeURIComponent(query)}`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error("Error searching launches:", error);
      throw error;
    }
  }
}