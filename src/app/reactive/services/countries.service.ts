import { Injectable, Signal, signal, WritableSignal } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Region, ResponseObjects, SmallCountry } from '../interfaces/country.interface';
import { combineLatest, map, Observable, of, tap } from 'rxjs';
import { env } from '../../../environment/environment';

@Injectable({providedIn: 'root'})
export class CountriesService {
    
    private _regions:WritableSignal<Region[]> = signal(Object.values(Region));
    public regions: Signal<Region[]> = this._regions.asReadonly();
    
    private readonly baseUrl:string = env.baseUrl;
    private readonly headers = new HttpHeaders()
        .set('Authorization', env.apiKey);
    private readonly response_fields = 'names.common,codes.alpha_3,borders';

    
    constructor(private httpClient: HttpClient) { }

    getCountriesByRegion(region:Region): Observable<SmallCountry[]>{
        if(!region) return of([]);
        let params = new HttpParams()
            .set('response_fields',this.response_fields)
            .set('limit',100);

        return this.httpClient.get<ResponseObjects>(`${this.baseUrl}/region/${region}`,{headers:this.headers, params})
            .pipe(
                map( response => response.data.objects.map(country =>  ({
                    name: country.names.common,
                    alpha_3: country.codes.alpha_3,
                    borders: country.borders ?? [],
                }))),
            );
    }

    getCountryByAlpha3(alpha_3:string): Observable<SmallCountry> {
        // if(!alpha_3) return of();
        return this.httpClient.get<ResponseObjects>(`${this.baseUrl}/codes.alpha_3/${alpha_3}`,{headers:this.headers})
            .pipe(
                map( response => ({
                    name: response.data.objects[0].names.common,
                    alpha_3: response.data.objects[0].codes.alpha_3,
                    borders: response.data.objects[0].borders ?? [],
                })),
            )
    }

    getCountryBordersByAlpha3(borders:string[]): Observable<SmallCountry[]>{
        if(!borders || !borders.length) return of([]);

        const countryRequest:Observable<SmallCountry>[] = [];
        borders.forEach( code => {
            countryRequest.push(this.getCountryByAlpha3(code));
        });
        
        return combineLatest( countryRequest );
    }
}