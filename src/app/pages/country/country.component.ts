import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import Chart from 'chart.js/auto';
import { Subject } from 'rxjs';
import { switchMap, takeUntil } from 'rxjs/operators';
import { DataService } from '../../services/data.service';
import { Olympic } from '../../models/olympic.model';
import { Stat } from '../../models/stat.model';

@Component({
  selector: 'app-country',
  templateUrl: './country.component.html',
  styleUrls: ['./country.component.scss'],
})
export class CountryComponent implements OnInit, OnDestroy {
  public lineChart!: Chart<'line', number[], number>;
  public titlePage: string = '';
  public stats: Stat[] = [];

  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dataService: DataService
  ) {}

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const countryName = params.get('countryName');
          if (!countryName) {
            this.router.navigate(['not-found']);
            return [];
          }
          return this.dataService.getCountryByName(decodeURIComponent(countryName));
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: (olympic: Olympic | undefined) => {
          if (!olympic) {
            this.router.navigate(['not-found']);
            return;
          }
          this.titlePage = olympic.country;
          this.stats = [
            { label: 'Number of entries', value: olympic.participations.length },
            { label: 'Total number of medals', value: this.dataService.getTotalMedals(olympic) },
            { label: 'Total number of athletes', value: this.dataService.getTotalAthletes(olympic) },
          ];
          const years = olympic.participations.map(
            (participation) => participation.year
          );
          const medals = olympic.participations.map(
            (participation) => participation.medalsCount
          );
          this.buildChart(years, medals);
        },
        error: () => {
          this.router.navigate(['not-found']);
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  goBack(): void {
    this.router.navigate(['home']);
  }

  private buildChart(years: number[], medals: number[]): void {
    this.lineChart = new Chart('countryChart', {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Medals',
            data: medals,
            borderColor: '#0b868f',
            backgroundColor: 'rgba(11, 134, 143, 0.15)',
            pointBackgroundColor: '#0b868f',
            fill: true,
            tension: 0.3,
          },
        ],
      },
      options: {
        aspectRatio: 2.5,
        scales: {
          y: { beginAtZero: true },
        },
        plugins: {
          legend: {
            labels: { color: '#333' },
            onClick: () => { /* disable toggle — only one dataset, no point hiding it */ },
          },
        },
      },
    });
  }
}
