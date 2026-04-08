import { Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import Chart from 'chart.js/auto';
import { catchError, map, of } from 'rxjs';
import { DataService } from '../../services/data.service';
import { Olympic } from '../../models/olympic.model';
import { HeaderComponent } from '../../components/header/header.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  standalone: true,
  imports: [HeaderComponent],
})
export class HomeComponent {
  public pieChart!: Chart<'pie', number[], string>;
  public readonly titlePage = 'Medals per Country';

  private router = inject(Router);
  private dataService = inject(DataService);

  private olympicsResult = toSignal(
    this.dataService.getOlympics().pipe(
      map((data) => ({ data, hasError: false })),
      catchError(() => of({ data: [] as Olympic[], hasError: true }))
    )
  );

  public hasError  = computed(() => this.olympicsResult()?.hasError ?? false);
  public isLoading = computed(() => this.olympicsResult() === undefined);
  public isEmpty   = computed(() => {
    const result = this.olympicsResult();
    return result !== undefined && !result.hasError && result.data.length === 0;
  });
  protected stats = computed(() => {
    const data = this.olympicsResult()?.data;
    if (!data?.length) return [];
    return [
      { label: 'Number of JOs', value: this.dataService.getTotalJOs(data) },
      { label: 'Number of countries', value: data.length },
    ];
  });

  constructor() {
    effect(() => {
      const data = this.olympicsResult()?.data;
      if (!data?.length || this.hasError()) return;
      const countries = data.map((o) => o.country);
      const medals = data.map((o) => this.dataService.getTotalMedals(o));
      setTimeout(() => this.buildPieChart(countries, medals, data));
    });
  }

  private onCountryClick(countryName: string): void {
    this.router.navigate(['country', countryName.toLowerCase()]);
  }

  private buildPieChart(countries: string[], medals: number[], data: Olympic[]): void {
    const pieChart = new Chart('DashboardPieChart', {
      type: 'pie',
      data: {
        labels: countries,
        datasets: [
          {
            label: 'Medals',
            data: medals,
            backgroundColor: ['#0b868f', '#adc3de', '#7a3c53', '#8f6263', 'orange', '#94819d'],
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#333' } } },
        onClick: (e) => {
          if (!e.native) return;
          const points = pieChart.getElementsAtEventForMode(e.native, 'point', { intersect: true }, true);
          if (points.length) {
            const country = data[points[0].index];
            if (country) this.onCountryClick(country.country);
          }
        },
      },
    });
    this.pieChart = pieChart;
  }
}
