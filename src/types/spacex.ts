export interface Launchpad {
  id: string;
  name: string;
  full_name: string;
  status: string;
  locality: string;
  region: string;
  timezone: string;
  latitude: number;
  longitude: number;
  launch_attempts: number;
  launch_successes: number;
  rockets: string[];
  launches: string[];
  details: string;
}

export interface Launch {
  id: string;
  flight_number: number;
  name: string;
  date_utc: string;
  date_unix: number;
  date_local: string;
  date_precision: string;
  static_fire_date_utc?: string;
  static_fire_date_unix?: number;
  tbd: boolean;
  net: boolean;
  window?: number;
  rocket: string;
  success?: boolean;
  failures: Array<{
    time: number;
    altitude?: number;
    reason: string;
  }>;
  upcoming: boolean;
  details?: string;
  fairings?: {
    reused?: boolean;
    recovery_attempt?: boolean;
    recovered?: boolean;
    ships: string[];
  };
  crew: string[];
  ships: string[];
  capsules: string[];
  payloads: string[];
  launchpad: string;
  cores: Array<{
    core: string;
    flight: number;
    gridfins: boolean;
    legs: boolean;
    reused: boolean;
    landing_attempt: boolean;
    landing_success?: boolean;
    landing_type?: string;
    landpad?: string;
  }>;
  links: {
    patch: {
      small?: string;
      large?: string;
    };
    reddit: {
      campaign?: string;
      launch?: string;
      media?: string;
      recovery?: string;
    };
    flickr: {
      small: string[];
      original: string[];
    };
    presskit?: string;
    webcast?: string;
    youtube_id?: string;
    article?: string;
    wikipedia?: string;
  };
  auto_update: boolean;
}

export interface ApiResponse<T> {
  data: T;
}

export interface LocationCoords {
  latitude: number;
  longitude: number;
}