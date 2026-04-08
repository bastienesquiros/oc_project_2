import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import Chart from 'chart.js/auto';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { OlympicService } from '../../core/services/olympic.service';
import { Olympic } from '../../models/olympic.model';
import { Stat } from '../../models/stat.model';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit, OnDestroy {
  public pieChart!: Chart<'pie', number[], string>;
  public stats: Stat[] = [];
  public isLoading: boolean = true;
  public hasError: boolean = false;
  public isEmpty: boolean = false;
  public titlePage: string = 'Medals per Country';

  private olympicsData: Olympic[] = [];
  private destroy$ = new Subject<void>();

  constructor(private router: Router, private olympicService: OlympicService) {}

  ngOnInit(): void {
    this.olympicService
      .getOlympics()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: Olympic[]) => {
          this.isLoading = false;
          if (data.length === 0) {
            this.isEmpty = true;
            return;
          }
          this.olympicsData = data;
          this.stats = [
            { label: 'Number of JOs', value: this.olympicService.getTotalJOs(data) },
            { label: 'Number of countries', value: data.length },
          ];
          const countries = data.map((olympic) => olympic.country);
          const medals = data.map((olympic) =>
            this.olympicService.getTotalMedals(olympic)
          );
          this.buildPieChart(countries, medals);
        },
        error: () => {
          this.isLoading = false;
          this.hasError = true;
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private onCountryClick(countryId: number): void {
    this.router.navigate(['country', countryId]);
  }

  private buildPieChart(countries: string[], medals: number[]): void {
    const pieChart = new Chart('DashboardPieChart', {
      type: 'pie',
      data: {
        labels: countries,
        datasets: [
          {
            label: 'Medals',
            data: medals,
            backgroundColor: [
              '#0b868f',
              '#adc3de',
              '#7a3c53',
              '#8f6263',
              'orange',
              '#94819d',
            ],
            hoverOffset: 4,
          },
        ],
      },
      options: {
        aspectRatio: 2.5,
        onClick: (e) => {
          if (e.native) {
            const points = pieChart.getElementsAtEventForMode(
              e.native,
              'point',
              { intersect: true },
              true
            );
            if (points.length) {
              const index = points[0].index;
              const country = this.olympicsData[index];
              if (country) {
                this.onCountryClick(country.id);
              }
            }
          }
        },
      },
    });
    this.pieChart = pieChart;
  }
}
