import { Component, OnDestroy, OnInit, Signal, signal, WritableSignal } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CountriesService } from '../../services/countries.service';
import { SmallCountry } from '../../interfaces/country.interface';
import { filter, Subject, switchMap, takeUntil, tap } from 'rxjs';

@Component({
    selector: 'reactive-selectors',
    templateUrl: './selectors-page.component.html',
    standalone: false,
})

export class SelectorsPageComponent implements OnInit, OnDestroy {
    private ngUnsusbscribe = new Subject<void>();

    private _countriesByRegion: WritableSignal<SmallCountry[]> = signal<SmallCountry[]>([]);
    public countriesByRegion: Signal<SmallCountry[]> = this._countriesByRegion.asReadonly();

    private _countryBorders: WritableSignal<SmallCountry[]> = signal<SmallCountry[]>([]);
    public countryBorders: Signal<SmallCountry[]> = this._countryBorders.asReadonly();


    public myForm:FormGroup;


    constructor(
        private formBuilder:FormBuilder,
        private countriesService:CountriesService,
    ){
        this.myForm = this.formBuilder.group({
            region: ['',[Validators.required],[]],
            country: ['',[Validators.required],[]],
            borders: ['',[Validators.required],[]],
        });
    }
    
    get regions() {
        return this.countriesService.regions();
    }
    
    onRegionChanges(): void{
        this.myForm.get('region')!.valueChanges
            .pipe(
                tap( () => this.myForm.get('country')?.setValue('')),
                switchMap( region => this.countriesService.getCountriesByRegion(region) ),
                takeUntil(this.ngUnsusbscribe),
            )
            .subscribe(countries => {
                this._countriesByRegion.set(countries);
            });
    }

    onCountryChanges(): void{
        this.myForm.get('country')!.valueChanges
            .pipe(
                tap( () => this.myForm.get('borders')?.setValue('')),
                filter( (value:string) => value.length > 0),
                switchMap( alpha_3 => this.countriesService.getCountryByAlpha3(alpha_3) ),
                switchMap( country => this.countriesService.getCountryBordersByAlpha3(country.borders)),
                takeUntil(this.ngUnsusbscribe),
            )
            .subscribe(countries => {
                this._countryBorders.set(countries);
            });
    }
    
    ngOnInit(){
        this.onRegionChanges();
        this.onCountryChanges();
    }
    ngOnDestroy(){
        this.ngUnsusbscribe.next();
        this.ngUnsusbscribe.complete();
    }
}