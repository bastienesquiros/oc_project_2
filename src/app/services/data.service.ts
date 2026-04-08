import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Olympic } from '../models/olympic.model';
import { Participation } from '../models/participation.model';

@Injectable({
  providedIn: 'root',
})
export class DataService {
  private readonly olympicUrl = './assets/mock/olympic.json';
  private http = inject(HttpClient);

  getOlympics(): Observable<Olympic[]> {
    return this.http.get<Olympic[]>(this.olympicUrl).pipe(
      catchError(() =>
        throwError(
          () => new Error('Unable to load Olympic data. Please try again later.')
        )
      )
    );
  }

  getCountryByName(name: string): Observable<Olympic | undefined> {
    return this.getOlympics().pipe(
      map((data) =>
        data.find(
          (olympic) => olympic.country.toLowerCase() === name.toLowerCase()
        )
      )
    );
  }

  getCountryById(id: number): Observable<Olympic | undefined> {
    return this.getOlympics().pipe(
      map((data) => data.find((olympic) => olympic.id === id))
    );
  }

  getTotalMedals(olympic: Olympic): number {
    return olympic.participations.reduce(
      (acc: number, participation: Participation) => acc + participation.medalsCount,
      0
    );
  }

  getTotalAthletes(olympic: Olympic): number {
    return olympic.participations.reduce(
      (acc: number, participation: Participation) => acc + participation.athleteCount,
      0
    );
  }

  getTotalJOs(data: Olympic[]): number {
    const allYears = data.flatMap((olympic: Olympic) =>
      olympic.participations.map((participation: Participation) => participation.year)
    );
    return new Set(allYears).size;
  }
}
