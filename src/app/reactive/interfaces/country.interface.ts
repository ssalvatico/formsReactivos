export interface ResponseObjects {
    data: Data;
}

export interface Data {
    objects: Country[];
    meta:    Meta;
}

export interface Meta {
    total:      number;
    count:      number;
    limit:      number;
    offset:     number;
    more:       boolean;
    request_id: string;
    duration:   number;
}

export interface SmallCountry {
    name        : string;
    alpha_3     : string;
    borders     : string[];
}

export interface Country {
    borders:         string[];
    calling_codes:   string[];
    capitals:        string[];
    codes:           Codes;
    continents:      string[];
    flag:            Flag;
    government_type: string;
    landlocked:      boolean;
    names:           Names;
    population:      number;
    region:          Region;
    subregion:       string;
    timezones:       string[];
    uuid:            string;
}

export enum Region {
    Africa = 'Africa',
    Europe = 'Europe',
    Americas = 'Americas',
    Asia = 'Asia',
    Oceania = 'Oceania',
}

export interface Codes {
    alpha_2: string;
    alpha_3: string;
}

export interface Flag {
    emoji:       string;
    unicode:     string;
    url_svg:     string;
}

export interface Names {
    alternates:   string[];
    common:       string;
    official:     string;
}

